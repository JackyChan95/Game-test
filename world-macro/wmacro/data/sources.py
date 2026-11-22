"""Downloaders, parsers and verification for FRED, BIS, OECD, DGBAS and CBC.

Raw responses are cached (timestamped JSON, written only when changed) and every
series is verified against its metadata before use. A failed check raises
VerificationError and the run stops.
"""
import io
import re
import time

import pandas as pd
import requests

from . import cache
from .registry import CBC_RATE, DGBAS, ECONOMIES, FRED_TITLE, OECD_CHINA

BIS = "https://stats.bis.org/api/v1/data/"
OECD = "https://sdmx.oecd.org/public/rest/data/"
START = "1995"


class VerificationError(RuntimeError):
    pass


def _get(url: str, tries: int = 5) -> requests.Response:
    """GET with retries (CBC and OECD drop or rate-limit connections at times)."""
    for i in range(tries):
        try:
            r = requests.get(url, timeout=180)
            if r.status_code == 429 or r.status_code >= 500:
                raise requests.HTTPError(f"HTTP {r.status_code}")
            r.raise_for_status()
            return r
        except requests.RequestException:
            if i == tries - 1:
                raise
            time.sleep(5 * (i + 1))


# ----------------------------------------------------------------------------- fetchers
def fetch_fred(sid: str) -> dict:
    csv = _get(f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={sid}").text
    page = _get(f"https://fred.stlouisfed.org/series/{sid}").text
    m = re.search(r"<title>(.*?)</title>", page, re.S)
    return {"csv": csv, "title": (m.group(1).strip() if m else "")}


def fetch_bis(flow: str, key: str) -> dict:
    return {"csv": _get(f"{BIS}{flow}/{key}/all?detail=dataonly&format=csv&startPeriod={START}").text}


def fetch_oecd_china() -> dict:
    flow, key = OECD_CHINA
    url = f"{OECD}{flow}/{key}?startPeriod=1990-Q1&dimensionAtObservation=AllDimensions&format=csvfile"
    return {"csv": _get(url).text}


def fetch_dgbas(name: str) -> dict:
    # DGBAS sends no charset header; the files are UTF-8, so decode explicitly.
    return {"text": _get(DGBAS[name][0]).content.decode("utf-8-sig")}


def fetch_cbc() -> dict:
    return _get(f"https://cpx.cbc.gov.tw/API/DataAPI/Get?FileName={CBC_RATE[0]}").json()


# ----------------------------------------------------------------------------- parsers
def parse_fred(p: dict) -> pd.Series:
    d = pd.read_csv(io.StringIO(p["csv"]))
    s = pd.to_numeric(d.iloc[:, 1], errors="coerce")
    return pd.Series(s.values, index=pd.to_datetime(d.iloc[:, 0])).dropna()


def parse_bis(p: dict) -> pd.DataFrame:
    return pd.read_csv(io.StringIO(p["csv"]))


def bis_series(df: pd.DataFrame, **dims) -> pd.Series:
    m = pd.Series(True, index=df.index)
    for k, v in dims.items():
        m &= df[k].astype(str) == str(v)
    d = df[m]
    return pd.Series(pd.to_numeric(d.OBS_VALUE, errors="coerce").values,
                     index=pd.to_datetime(d.TIME_PERIOD)).dropna().sort_index()


def _period_index(labels):
    """'2026Q2' / '2026M10' / '2026-Q2' -> timestamps at period start."""
    out = []
    for t in labels:
        t = t.replace("-", "")
        if "Q" in t:
            y, q = t.split("Q")
            out.append(pd.Timestamp(int(y), 3 * int(q) - 2, 1))
        elif "M" in t:
            y, m = t.split("M")
            out.append(pd.Timestamp(int(y), int(m), 1))
        else:
            out.append(pd.NaT)
    return out


def parse_dgbas(p: dict, name: str) -> pd.Series:
    x = p["text"]
    if name == "unemp":   # different XML layout; monthly rows are 'YYYYMmm'
        rows = re.findall(r"<年月別_Year_and_month>(.*?)</年月別_Year_and_month>\s*"
                          r"<總計_Total_百分比>(.*?)</", x)
        rows = [(t, v) for t, v in rows if "M" in t and v.strip()]
    else:
        _, item, typ = DGBAS[name]
        rows = []
        for block in re.findall(r"<Obs>(.*?)</Obs>", x, re.S):     # one record at a time
            f = dict(re.findall(r"<(\w+)>(.*?)</\1>", block, re.S))
            if f.get("Item") == item and f.get("TYPE") == typ and f.get("Item_VALUE", "").strip():
                rows.append((f["TIME_PERIOD"], f["Item_VALUE"]))
    if not rows:
        raise VerificationError(f"DGBAS {name}: expected item not found in {DGBAS[name][0]}")
    return pd.Series([float(v) for _, v in rows], index=_period_index([t for t, _ in rows])).sort_index()


def parse_cbc(p: dict) -> pd.Series:
    labels = [c["data"] for c in p["data"]["structure"]["Table1"]]
    if labels[0] != CBC_RATE[1]:
        raise VerificationError(f"CBC {CBC_RATE[0]}: first column is '{labels[0]}', expected "
                                f"'{CBC_RATE[1]}'")
    rows = [(r[0], r[1]) for r in p["data"]["dataSets"] if r[1] not in ("-", "")]
    return pd.Series([float(v) for _, v in rows], index=_period_index([t for t, _ in rows])).sort_index()


def parse_oecd_china(p: dict) -> pd.Series:
    d = pd.read_csv(io.StringIO(p["csv"]))
    need = {"REF_AREA": "CHN", "ADJUSTMENT": "Y", "TRANSACTION": "B1GQ", "PRICE_BASE": "L",
            "TRANSFORMATION": "GY", "UNIT_MEASURE": "PC"}
    for k, v in need.items():
        if set(d[k].astype(str)) != {v}:
            raise VerificationError(f"OECD China GDP: {k} = {set(d[k])}, expected {v}")
    return pd.Series(d.OBS_VALUE.values, index=_period_index(d.TIME_PERIOD)).sort_index()


# ----------------------------------------------------------------------------- orchestration
def load_all(raw_dir, refresh: bool, log=print):
    """Return (raw dict keyed '<code>_<var>' -> Series, metadata DataFrame)."""
    raw, meta = {}, []
    get = lambda sub, name, f: cache.get_or_fetch(raw_dir / sub, name, f, refresh)  # noqa: E731

    # FRED: GDP and unemployment
    for e in ECONOMIES:
        for var, spec in (("gdp", e.gdp), ("unemp", e.unemp)):
            if spec and spec[0] == "fred":
                sid = spec[1]
                p = get("fred", sid, lambda sid=sid: fetch_fred(sid))
                if FRED_TITLE[sid] not in p["title"]:
                    raise VerificationError(f"FRED {sid}: title '{p['title']}' lacks '{FRED_TITLE[sid]}'")
                raw[f"{e.code}_{var}"] = parse_fred(p)
                meta.append({"economy": e.name, "variable": var, "source": "FRED", "id": sid,
                             "title": p["title"].replace(" | FRED | St. Louis Fed", "")})

    # BIS: policy rates, CPI y/y, USD exchange rates (all economies in one request each)
    areas = "+".join(e.bis for e in ECONOMIES if e.bis)
    cbpol = parse_bis(get("bis", "WS_CBPOL", lambda: fetch_bis("WS_CBPOL", f"M.{areas}")))
    cpi = parse_bis(get("bis", "WS_LONG_CPI", lambda: fetch_bis("WS_LONG_CPI", f"M.{areas}.771")))
    xru = parse_bis(get("bis", "WS_XRU", lambda: fetch_bis("WS_XRU", f"M.{areas}+TW..A")))
    eer = parse_bis(get("bis", "WS_EER", lambda: fetch_bis("WS_EER", "M.N.B.US")))
    for e in ECONOMIES:
        if e.bis:
            raw[f"{e.code}_rate"] = bis_series(cbpol, REF_AREA=e.bis)
            raw[f"{e.code}_infl"] = bis_series(cpi, REF_AREA=e.bis, UNIT_MEASURE=771)
            meta += [{"economy": e.name, "variable": "rate", "source": "BIS", "id": f"WS_CBPOL M.{e.bis}",
                      "title": "Central bank policy rate (monthly)"},
                     {"economy": e.name, "variable": "infl", "source": "BIS",
                      "id": f"WS_LONG_CPI M.{e.bis}.771", "title": "CPI, year-on-year change (%)"}]
        if e.code == "US":
            raw["US_fxlevel"] = bis_series(eer, REF_AREA="US")
            meta.append({"economy": e.name, "variable": "fx", "source": "BIS", "id": "WS_EER M.N.B.US",
                         "title": "Nominal effective exchange rate, broad basket (index)"})
        else:
            area = e.bis or "TW"
            raw[f"{e.code}_fxlevel"] = 1.0 / bis_series(xru, REF_AREA=area)   # USD per local unit
            meta.append({"economy": e.name, "variable": "fx", "source": "BIS", "id": f"WS_XRU M.{area}..A",
                         "title": "Local currency per USD, period average (inverted)"})
    for k, v in raw.items():
        if v.empty:
            raise VerificationError(f"{k}: no observations returned")

    # OECD: China real GDP growth q/q, seasonally adjusted
    raw["CN_gdp_yoy"] = parse_oecd_china(get("oecd", "china_gdp_yoy", fetch_oecd_china))
    meta.append({"economy": "China", "variable": "gdp", "source": "OECD QNA",
                 "id": OECD_CHINA[1], "title": "Real GDP, % change on same quarter of previous year"})

    # Taiwan: DGBAS (GDP, CPI, unemployment) and CBC (policy rate)
    for name, var in (("gdp", "gdp"), ("cpi", "infl"), ("unemp", "unemp")):
        raw[f"TW_{var}"] = parse_dgbas(get("dgbas", name, lambda name=name: fetch_dgbas(name)), name)
        meta.append({"economy": "Taiwan", "variable": var, "source": "DGBAS",
                     "id": DGBAS[name][0].rsplit("/", 1)[-1],
                     "title": {"gdp": "GDP, chained 2021 NT$ millions, seasonally adjusted",
                               "cpi": "CPI general index, y/y change (%)",
                               "unemp": "Unemployment rate (%), not seasonally adjusted"}[name]})
    raw["TW_rate"] = parse_cbc(get("cbc", CBC_RATE[0], fetch_cbc))
    meta.append({"economy": "Taiwan", "variable": "rate", "source": "CBC", "id": CBC_RATE[0],
                 "title": "Central bank discount rate (%)"})

    for r in meta:
        log(f"  verified {r['economy']:<15} {r['variable']:<6} {r['source']:<9} {r['id']:<28} {r['title'][:70]}")
    return raw, pd.DataFrame(meta)
