"""Layer 2: how the economies come together.

Structure ("global drivers + satellites", a simplified global VAR):
1. A global BVAR in US growth, US inflation, the US policy rate and China growth.
   Cholesky order puts the US first: the US can move China within a quarter,
   China moves the US only with a lag.
2. For every other economy, a BVAR-X of its own four variables in which the
   global block enters as exogenous regressors (current and one lag). The
   economy cannot feed back into the US or China ("small open economy").

Scenarios are shocks in the global BVAR, passed through each satellite. The
sample starts in the 1990s (China's y/y growth series starts in 1993).
"""
import numpy as np
import pandas as pd

from ..data.registry import COUNTRY_VARS, ECONOMIES, GLOBAL_VARS
from .bvar import BVAR, select_lags_bic
from .country import LAMBDA, PCTS, bands, country_data, gdp_trend, transform, yoy_to_level

SCENARIOS = {
    "US rate +100bp": ("US_rate", +1.0),
    "China growth -1pp": ("CN_gdp", -1.0),
    "US growth -1pp": ("US_gdp", -1.0),
}
SATELLITES = [e.code for e in ECONOMIES if e.code not in ("US", "CN")]


def global_data(panel: pd.DataFrame) -> pd.DataFrame:
    """Global block; US and China GDP growth as gaps from their trailing trends."""
    G = panel[GLOBAL_VARS].copy()
    for c in ("US", "CN"):
        G[f"{c}_gdp"] = G[f"{c}_gdp"] - gdp_trend(panel, c)
    return G.dropna()


def fit_global(panel: pd.DataFrame, end=None):
    G = global_data(panel)
    if end is not None:
        G = G.loc[:end]
    Zg, gforms, grep = transform(G.rename(columns=lambda c: c))
    p = select_lags_bic(Zg, maxlags=2)
    delta = [0.0 if gforms[c] == "difference" else 0.8 for c in Zg.columns]
    return BVAR(p, LAMBDA, delta).fit(Zg), Zg, gforms, grep


def fit_satellite(panel, code, Zg, forms_c, end=None):
    """BVAR-X for one economy with the transformed global block as exogenous inputs."""
    Y = country_data(panel, code)
    Z = pd.DataFrame({c: (Y[c].diff() if forms_c[c] == "difference" else Y[c]) for c in COUNTRY_VARS})
    df = Z.join(Zg, how="inner").dropna()
    if end is not None:
        df = df.loc[:end]
    Zc, X = df[COUNTRY_VARS], df[list(Zg.columns)]
    p = min(select_lags_bic(Zc, maxlags=2), 2)
    delta = [0.0 if forms_c[c] == "difference" else 0.8 for c in COUNTRY_VARS]
    return BVAR(p, LAMBDA, delta, q=1).fit(Zc, X), Zc, X


def _level_effect(path: np.ndarray, var: str, form: str) -> np.ndarray:
    """Convert a response in model units into an interpretable cumulative effect."""
    if var.endswith("gdp"):
        return yoy_to_level(path)               # y/y growth -> GDP level, %
    if var.endswith("fx"):
        return np.cumsum(path, axis=-1)         # q/q % -> currency level, %
    return np.cumsum(path, axis=-1) if form == "difference" else path


def run_global(panel: pd.DataFrame, country_forms: dict, horizon: int, h_irf: int = 12,
               ndraws: int = 400, seed: int = 7) -> dict:
    gm, Zg, gforms, grep = fit_global(panel)
    sats = {c: fit_satellite(panel, c, Zg, country_forms[c]) for c in SATELLITES}
    rng = np.random.default_rng(seed)

    # ---- scenarios: global IRF draws pushed through satellite draws
    results = {}
    for name, (var, size) in SCENARIOS.items():
        k = list(Zg.columns).index(var)
        resp = {}                                   # key -> (draws, h+1)
        g_irfs = gm.irf(k, h=h_irf, ndraws=ndraws, scale=1.0, seed=seed)
        if var == "US_rate":
            # The rate is modelled in changes, so a 1pp impact builds up over time.
            # Rescale so the median US rate path peaks at +100bp (a "100bp tightening").
            peak = np.median(_level_effect(g_irfs[:, :, k], var, gforms[var]), axis=0).max()
            g_irfs = g_irfs * (size / peak)
        else:
            g_irfs = g_irfs * size
        for j, gv in enumerate(Zg.columns):
            resp[gv] = _level_effect(g_irfs[:, :, j], gv, gforms[gv])
            if gv.endswith("gdp"):
                resp[gv + "g"] = g_irfs[:, :, j]            # y/y growth effect, pp
        for c, (sm, Zc, X) in sats.items():
            draws = []
            for d in range(len(g_irfs)):
                B, _ = sm.draw(rng)
                draws.append(sm.response(B, np.zeros(sm.n), h_irf, x_dev=g_irfs[d]))
            draws = np.array(draws)
            for j, v in enumerate(COUNTRY_VARS):
                resp[f"{c}_{v}"] = _level_effect(draws[:, :, j], v, country_forms[c][v])
            resp[f"{c}_gdpg"] = draws[:, :, COUNTRY_VARS.index("gdp")]
        results[name] = {k2: bands(v) for k2, v in resp.items()}

    # ---- forecasts: global paths feed the satellites
    gsims = gm.simulate(horizon, ndraws=800, seed=seed)
    fcast = {}
    for c, (sm, Zc, X) in sats.items():
        sims = sm.simulate(horizon, ndraws=800, x_paths=gsims, seed=seed + 1)
        Y = country_data(panel, c).loc[:Zc.index[-1]]
        lv = sims.copy()
        for j, v in enumerate(COUNTRY_VARS):
            if country_forms[c][v] == "difference":
                lv[:, :, j] = Y[v].iloc[-1] + np.cumsum(sims[:, :, j], axis=1)
        lv[:, :, COUNTRY_VARS.index("gdp")] += gdp_trend(panel, c).loc[Zc.index[-1]]
        fidx = pd.date_range(Zc.index[-1] + pd.offsets.QuarterBegin(1, startingMonth=1),
                             periods=horizon, freq="QS")
        fcast[c] = {v: bands(lv[:, :, j], fidx) for j, v in enumerate(COUNTRY_VARS)}

    # ---- how much each economy loads on the global block (share of fitted variance)
    exposure = {}
    for c, (sm, Zc, X) in sats.items():
        Bx = sm.exog_mats(sm.B)
        j = COUNTRY_VARS.index("gdp")
        contrib = sum(X.shift(l).fillna(0).values @ Bx[l][j] for l in range(sm.q + 1))
        exposure[c] = float(np.var(contrib) / np.var(Zc["gdp"].values))
    return {"model": gm, "Zg": Zg, "forms": gforms, "stationarity": grep, "satellites": sats,
            "scenarios": results, "forecasts": fcast, "exposure": exposure,
            "sample": (Zg.index[0], Zg.index[-1])}
