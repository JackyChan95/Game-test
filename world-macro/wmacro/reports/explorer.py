"""Export model results for the interactive explorer page.

Writes output/explorer/data.json (all numbers the page draws) next to
explorer_page.html (the page body, as published) and index.html (the same page
wrapped in a full HTML document so it also works when served locally, e.g.
`python -m http.server` inside output/explorer).
"""
import json
import shutil
from pathlib import Path

import numpy as np

from ..data.registry import COUNTRY_VARS, ECONOMIES
from ..models.global_ import SCENARIOS
from .html import briefing

PAGE = Path(__file__).parent / "explorer_page.html"


def _r(x, nd=2):
    return None if x is None or not np.isfinite(x) else round(float(x), nd)


def _bands(df):
    return {c: [_r(v) for v in df[c].values] for c in df.columns}


def _q(ts):
    return f"{ts.year}Q{(ts.month - 1) // 3 + 1}"


def build(r: dict, n_hist: int = 40) -> dict:
    g = r["global"]
    econs = []
    for e in ECONOMIES:
        c = r["country"][e.code]
        hist = c["data"].iloc[-n_hist:]
        b = briefing(e.code, r)
        h = r["health"][e.code]
        gl = g["forecasts"].get(e.code)
        econs.append({
            "code": e.code, "name": e.name, "group": e.group, "target": e.infl_target,
            "hp": _r(h["hp"], 0), "tier": h["tier"],
            "stats": [{"stat": s.stat, "score": _r(s.score, 0), "tier": s.tier,
                       "indicator": s.indicator, "latest": _r(s.latest), "as_of": s.as_of}
                      for s in h["table"].itertuples()],
            "hist": {"dates": [_q(t) for t in hist.index],
                     **{v: [_r(x) for x in hist[v].values] for v in COUNTRY_VARS}},
            "fan": {"dates": [_q(t) for t in c["fan"]["gdp"].index],
                    **{v: _bands(c["fan"][v]) for v in COUNTRY_VARS}},
            "gfan": None if gl is None else {v: [_r(x) for x in gl[v].p50.values] for v in COUNTRY_VARS},
            "irf": {k: _bands(c["irf"][k]) for k in ("gdpg", "gdp", "infl", "rate", "fx")},
            "exposure": _r(g["exposure"].get(e.code)),
            "sample": b["sample"], "lags": c["p"], "forms": c["forms"],
            "brief": {k: b[k] for k in ("strengths", "weaknesses", "outlook", "lever", "risks")},
        })
    scen = {}
    for s, (driver, size) in SCENARIOS.items():
        res = g["scenarios"][s]
        out = {}
        for e in ECONOMIES:
            d = {}
            for k in ("gdpg", "gdp", "infl", "rate"):
                key = f"{e.code}_{k}"
                if key in res:
                    d[k] = _bands(res[key])
            out[e.code] = d
        scen[s] = {"driver": driver, "size": size, "econ": out}
    bt = []
    if "backtest" in r:
        for _, row in r["backtest"].iterrows():
            bt.append({"economy": row["economy"], "var": row["var"], "h": int(row["h"]), "n": int(row["n"]),
                       "country": _r(row["Country/RW"]), "global": _r(row["Global/RW"]),
                       "hit_c": _r(row["Hit Country"]), "hit_g": _r(row["Hit Global"])})
    return {"run_date": f"{r['today']:%Y-%m-%d}", "horizon": r["horizon"],
            "global_sample": f"{_q(g['sample'][0])}–{_q(g['sample'][1])}",
            "notes": r["notes"], "economies": econs, "scenarios": scen, "backtest": bt}


def export(r: dict, outdir: Path) -> Path:
    outdir.mkdir(parents=True, exist_ok=True)
    data = build(r)
    (outdir / "data.json").write_text(json.dumps(data, separators=(",", ":"), ensure_ascii=False))
    shutil.copy(PAGE, outdir / "explorer_page.html")
    body = PAGE.read_text(encoding="utf-8")
    (outdir / "index.html").write_text(
        '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
        '</head><body style="margin:0">\n' + body + "\n</body></html>\n", encoding="utf-8")
    return outdir
