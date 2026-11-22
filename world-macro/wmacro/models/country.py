"""Layer 1: one independent BVAR per economy (GDP growth, inflation, policy rate, FX).

Each economy is modelled on its own data only, over its own sample. This shows
the domestic dynamics in isolation: how growth, prices, the central bank and
the currency move together inside one country.

GDP growth enters as a gap from its trailing 5-year average (backward-looking,
so no look-ahead). Without this, the model pulls growth back toward its
full-sample mean: for China that is ~8%, a 1990s-2000s number. Forecasts add
the latest trailing average back.
"""
import warnings

import numpy as np
import pandas as pd
from statsmodels.tsa.stattools import adfuller, kpss

from ..data.registry import COUNTRY_VARS
from .bvar import BVAR, select_lags_bic

LAMBDA = 0.2
PCTS = [5, 16, 50, 84, 95]
TREND_Q = 20          # trailing window (quarters) for trend GDP growth


def stationarity(x: pd.Series) -> dict:
    x = x.dropna()
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        a = adfuller(x, autolag="AIC")[1]
        k = kpss(x, regression="c", nlags="auto")[1]
    return {"adf_p": float(a), "kpss_p": float(k), "stationary": bool(a < 0.05 and k >= 0.05)}


def transform(Y: pd.DataFrame):
    """Difference variables that fail ADF+KPSS (growth rates are usually left in levels)."""
    forms, rows, out = {}, [], {}
    for c in Y.columns:
        t = stationarity(Y[c])
        rows.append({"variable": c, "form": "level", **t})
        if t["stationary"] or c.endswith(("gdp", "fx")):   # growth rates: keep as is
            forms[c], out[c] = "level", Y[c]
        else:
            forms[c], out[c] = "difference", Y[c].diff()
            rows.append({"variable": c, "form": "difference", **stationarity(Y[c].diff())})
    return pd.DataFrame(out).dropna(), forms, pd.DataFrame(rows)


def to_levels(paths: np.ndarray, last: np.ndarray, forms: dict, names: list) -> np.ndarray:
    """Undo differencing along the time axis (axis=1) of simulated paths."""
    out = paths.copy()
    for j, c in enumerate(names):
        if forms[c] == "difference":
            out[:, :, j] = last[j] + np.cumsum(paths[:, :, j], axis=1)
    return out


def yoy_to_level(g: np.ndarray) -> np.ndarray:
    """Level deviation implied by a y/y growth response: L_t = g_t + L_{t-4} (last axis)."""
    L = np.zeros_like(g)
    for t in range(g.shape[-1]):
        L[..., t] = g[..., t] + (L[..., t - 4] if t >= 4 else 0)
    return L


def bands(arr: np.ndarray, index=None) -> pd.DataFrame:
    return pd.DataFrame(np.percentile(arr, PCTS, axis=0).T, index=index,
                        columns=[f"p{q}" for q in PCTS])


def gdp_trend(panel: pd.DataFrame, code: str) -> pd.Series:
    """Trailing 5-year mean of GDP growth (uses data up to and including each quarter)."""
    return panel[f"{code}_gdp"].rolling(TREND_Q, min_periods=12).mean()


def country_data(panel: pd.DataFrame, code: str, gap: bool = True) -> pd.DataFrame:
    """The economy's four variables; with gap=True GDP growth is minus its trailing trend."""
    Y = panel[[f"{code}_{v}" for v in COUNTRY_VARS]].copy()
    Y.columns = COUNTRY_VARS
    if gap:
        Y["gdp"] = Y["gdp"] - gdp_trend(panel, code)
    return Y.dropna()


def fit_country(Y: pd.DataFrame, lam: float = LAMBDA):
    Z, forms, rep = transform(Y)
    p = select_lags_bic(Z)
    delta = [0.0 if forms[c] == "difference" else 0.8 for c in Z.columns]
    return BVAR(p, lam, delta).fit(Z), Z, forms, rep


def run_country(panel: pd.DataFrame, code: str, horizon: int) -> dict:
    Y = country_data(panel, code)
    m, Z, forms, rep = fit_country(Y)
    names = list(Z.columns)
    sims = m.simulate(horizon, ndraws=1500)
    lv = to_levels(sims, Y.iloc[-1].values, forms, names)
    trend = gdp_trend(panel, code).loc[Y.index[-1]]
    lv[:, :, names.index("gdp")] += trend          # gap -> growth
    fidx = pd.date_range(Y.index[-1] + pd.offsets.QuarterBegin(1, startingMonth=1), periods=horizon, freq="QS")
    fan = {c: bands(lv[:, :, j], fidx) for j, c in enumerate(names)}
    # Own policy-rate shock: +100bp on impact (Cholesky order gdp, infl, rate, fx).
    k = names.index("rate")
    ir = m.irf(k, h=12, ndraws=600, scale=1.0)
    irf = {}
    for j, c in enumerate(names):
        r = np.cumsum(ir[:, :, j], axis=1) if forms[c] == "difference" else ir[:, :, j]
        if c == "gdp":               # y/y growth response -> GDP level effect (%)
            irf["gdpg"] = bands(ir[:, :, j])        # growth effect, pp (smooth; for charts)
            r = yoy_to_level(ir[:, :, j])
        irf[c] = bands(r)
    return {"code": code, "data": country_data(panel, code, gap=False).loc[:Y.index[-1]],
            "trend": float(trend), "Z": Z, "forms": forms, "stationarity": rep, "model": m,
            "p": m.p, "fan": fan, "irf": irf, "irf_kept": len(ir), "sample": (Y.index[0], Y.index[-1])}
