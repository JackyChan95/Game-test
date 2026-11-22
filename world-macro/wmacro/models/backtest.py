"""Expanding-window out-of-sample comparison of the two layers.

For each origin (2010Q1 onward) every model is re-estimated on data up to the
origin and forecasts GDP growth and inflation (% y/y) 1 and 4 quarters ahead:
- Country BVAR (layer 1, domestic data only)
- Global BVAR-X (layer 2; the global block is itself forecast by the global BVAR)
- Random walk (no change) and AR(1) baselines

Simplifications, stated in the report: the stationarity forms and lag orders are
fixed at their full-sample choices, and final-vintage (revised) data are used.
"""
import numpy as np
import pandas as pd

from ..data.registry import COUNTRY_VARS, ECONOMIES
from .bvar import BVAR
from .country import LAMBDA, country_data, gdp_trend
from .global_ import SATELLITES, global_data

TARGETS = ["gdp", "infl"]


def rmse(e) -> float:
    e = np.asarray(e, float)
    return float(np.sqrt(np.nanmean(e ** 2)))


def hit_rate(f, a, last) -> float:
    f, a, last = (np.asarray(v, float) for v in (f, a, last))
    sf, sa = np.sign(f - last), np.sign(a - last)
    ok = (sf != 0) & (sa != 0)
    return float(np.mean(sf[ok] == sa[ok])) if ok.any() else np.nan


def _transform(Y, forms):
    return pd.DataFrame({c: (Y[c].diff() if forms[c] == "difference" else Y[c]) for c in Y.columns}).dropna()


def _undo(path, last_level, form):
    return last_level + np.cumsum(path) if form == "difference" else path


def _ar1(z: np.ndarray, h: int):
    b, a = np.polyfit(z[:-1], z[1:], 1)
    out, cur = [], z[-1]
    for _ in range(h):
        cur = a + b * cur
        out.append(cur)
    return np.array(out)


def run(panel: pd.DataFrame, country: dict, glob: dict, start: str = "2010-01-01",
        horizons=(1, 4)) -> pd.DataFrame:
    H = max(horizons)
    gforms, gp = glob["forms"], glob["model"].p
    G = global_data(panel)
    Zg_all = _transform(G, gforms)
    recs = []
    for e in ECONOMIES:
        c = e.code
        forms, p = country[c]["forms"], country[c]["p"]
        Y = country_data(panel, c)                  # model input (GDP as gap)
        Yraw = country_data(panel, c, gap=False)    # what we score against
        trend = gdp_trend(panel, c)
        Z = _transform(Y, forms)
        sat = glob["satellites"].get(c)
        delta = [0.0 if forms[v] == "difference" else 0.8 for v in COUNTRY_VARS]
        origins = [t for t in Z.index if t >= pd.Timestamp(start)]
        for t in origins:
            i = Z.index.get_loc(t)
            if i + 1 >= len(Z):
                continue
            Zt = Z.loc[:t]
            fz = BVAR(p, LAMBDA, delta).fit(Zt).forecast_mean(H)
            fg = None
            if sat is not None:
                Zgt = Zg_all.loc[:t]
                gdelta = [0.0 if gforms[v] == "difference" else 0.8 for v in Zgt.columns]
                gfc = BVAR(gp, LAMBDA, gdelta).fit(Zgt).forecast_mean(H)
                d = Zt.join(Zgt, how="inner").dropna()
                sm = BVAR(sat[0].p, LAMBDA, delta, q=1).fit(d[COUNTRY_VARS], d[list(Zgt.columns)])
                fg = sm.forecast_mean(H, x_future=gfc)
            for v in TARGETS:
                j = COUNTRY_VARS.index(v)
                last_m = Y[v].loc[t]
                add = trend.loc[t] if v == "gdp" else 0.0   # gap -> growth, trend known at t
                cf = _undo(fz[:, j], last_m, forms[v]) + add
                af = _undo(_ar1(Zt[v].values, H), last_m, forms[v]) + add
                gf = _undo(fg[:, j], last_m, forms[v]) + add if fg is not None else None
                last = Yraw[v].loc[t]
                for h in horizons:
                    if i + h >= len(Z):
                        continue
                    recs.append({"economy": c, "var": v, "h": h, "origin": t, "last": last,
                                 "actual": Yraw[v].iloc[Yraw.index.get_loc(t) + h],
                                 "Country BVAR": cf[h - 1], "AR(1)": af[h - 1], "Random walk": last,
                                 "Global BVAR-X": np.nan if gf is None else gf[h - 1]})
    return pd.DataFrame(recs)


def summarize(fc: pd.DataFrame) -> pd.DataFrame:
    rows = []
    models = ["Country BVAR", "Global BVAR-X", "AR(1)", "Random walk"]
    for (c, v, h), g in fc.groupby(["economy", "var", "h"]):
        row = {"economy": c, "var": v, "h": h, "n": len(g)}
        rw = rmse(g["Random walk"] - g["actual"])
        for m in models:
            row[f"RMSE {m}"] = rmse(g[m] - g["actual"]) if g[m].notna().any() else np.nan
        row["Country/RW"] = row["RMSE Country BVAR"] / rw
        row["Global/RW"] = row["RMSE Global BVAR-X"] / rw if g["Global BVAR-X"].notna().any() else np.nan
        row["Hit Country"] = hit_rate(g["Country BVAR"], g["actual"], g["last"])
        row["Hit Global"] = (hit_rate(g["Global BVAR-X"], g["actual"], g["last"])
                             if g["Global BVAR-X"].notna().any() else np.nan)
        rows.append(row)
    return pd.DataFrame(rows)
