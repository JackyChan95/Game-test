"""Game-style health stats per economy (same idea as the BC card).

Each stat ranks the latest quarter against that economy's own history since
2000 (100 = best quarter on record). Stats with no data are skipped, and HP is
the average of the stats that exist. Ranks are within-country: a 70 for Japan
and a 70 for India both mean "good by its own standards", not equal outcomes.
"""
import numpy as np
import pandas as pd

from ..data.registry import ECONOMIES

START = "2000-01-01"


def tier(s: float) -> str:
    return "STRONG" if s >= 70 else "OK" if s >= 40 else "WEAK" if s >= 20 else "CRITICAL"


def rank(x: pd.Series, direction: int):
    h = x.loc[START:].dropna()
    if len(h) < 12:
        return None
    last = h.iloc[-1]
    pct = 100 * ((h < last).sum() + 0.5 * (h == last).sum()) / len(h)
    return (pct if direction > 0 else 100 - pct), float(last), h.index[-1]


def compute(panel: pd.DataFrame, country: dict) -> dict:
    out = {}
    for e in ECONOMIES:
        c = e.code
        g = panel[f"{c}_gdp"]
        outlook = pd.concat([g, pd.Series([country[c]["fan"]["gdp"].p50.iloc[3]],
                                          index=[country[c]["fan"]["gdp"].index[3]])])
        stats = {
            "Growth": ("Real GDP growth, % y/y", g, +1),
            "Prices": (f"Distance of inflation from {e.infl_target:g}%, pp",
                       (panel[f"{c}_infl"] - e.infl_target).abs(), -1),
            "Jobs": ("Unemployment rate, %", panel.get(f"{c}_unemp"), -1),
            "Currency": ("Size of 1-year currency move vs USD, %",
                         panel[f"{c}_fx"].rolling(4).sum().abs(), -1),
            "Outlook": ("Model's GDP growth 4 quarters ahead vs history, % y/y", outlook, +1),
        }
        rows = []
        for name, (desc, x, d) in stats.items():
            r = None if x is None else rank(x, d)
            if r is None:
                rows.append({"stat": name, "score": np.nan, "tier": "N/A", "indicator": desc,
                             "latest": np.nan, "as_of": ""})
            else:
                s, v, t = r
                rows.append({"stat": name, "score": round(float(s), 1), "tier": tier(s), "indicator": desc,
                             "latest": v, "as_of": f"{t.year}Q{(t.month - 1) // 3 + 1}"})
        tab = pd.DataFrame(rows)
        hp = float(tab["score"].mean())
        out[c] = {"table": tab, "hp": hp, "tier": tier(hp)}
    return out
