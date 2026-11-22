"""Turn raw series into one quarterly panel with columns '<code>_<var>'.

- gdp:   real GDP growth, % y/y (100 x log change on the same quarter a year earlier).
         Year-on-year growth is used for every economy because China's quarterly
         series is only published that far back as y/y growth (from 1993); it also
         matches inflation, which is y/y. India's unadjusted series is STL-adjusted
         first (y/y growth largely removes seasonality anyway).
- infl:  quarterly mean of monthly CPI inflation, % y/y (no seasonal adjustment needed).
- rate:  quarterly mean of the monthly policy rate.
- fx:    100 x log change of the currency's value (USD per local unit; for the US the
         broad nominal effective exchange rate). Positive = currency strengthened.
- unemp: quarterly mean (Taiwan's unadjusted series is STL-adjusted). Health card only.
"""
import numpy as np
import pandas as pd
from statsmodels.tsa.seasonal import STL

from .registry import ECONOMIES


def to_quarterly(x: pd.Series, how: str = "mean", min_months: int = 2) -> pd.Series:
    """Monthly -> quarterly mean, needing at least `min_months` of 3 months.

    Two months are enough so a single missing release (e.g. US CPI for October 2025,
    never published because of the federal government shutdown) doesn't delete the
    quarter. Quarterly input passes through.
    """
    x = x.dropna()
    if len(x) > 1 and (x.index[1] - x.index[0]).days > 40:   # already quarterly
        return x.resample("QS").mean()
    g = x.resample("QS")
    q = g.mean() if how == "mean" else g.last()
    return q[g.count() >= min_months]


def stl_adjust(x: pd.Series, period: int, log: bool = True) -> pd.Series:
    x = x.dropna()
    y = np.log(x) if log else x
    seas = STL(y, period=period, robust=True).fit().seasonal
    return np.exp(y - seas) if log else y - seas


def build_panel(raw: dict, today: pd.Timestamp, log=print):
    cols, notes = {}, []
    this_q = pd.Timestamp(today.year, 3 * ((today.month - 1) // 3) + 1, 1)
    for e in ECONOMIES:
        c = e.code
        # GDP growth
        if c == "CN":
            cols["CN_gdp"] = 100 * np.log1p(raw["CN_gdp_yoy"] / 100)
            notes.append("China GDP growth is the OECD-published y/y rate (from 1993Q1).")
        else:
            lvl = to_quarterly(raw[f"{c}_gdp"])
            if e.gdp_needs_sa:
                lvl = stl_adjust(lvl, period=4)
                notes.append(f"{e.name} real GDP seasonally adjusted with STL in this pipeline.")
            cols[f"{c}_gdp"] = 100 * np.log(lvl).diff(4)
        cols[f"{c}_infl"] = to_quarterly(raw[f"{c}_infl"])
        rate = to_quarterly(raw[f"{c}_rate"]).resample("QS").mean()
        gaps = rate.isna().sum()
        if gaps:
            # E.g. Japan 1999-2006 and 2013-2016: the BoJ targeted the money supply and
            # BIS has no policy rate. Hold the last announced rate (near zero) instead of
            # silently skipping quarters, which would break the time series.
            rate = rate.ffill()
            notes.append(f"{e.name}: {gaps} quarters without a published policy rate were filled "
                         "with the last announced rate.")
        cols[f"{c}_rate"] = rate
        cols[f"{c}_fx"] = 100 * np.log(to_quarterly(raw[f"{c}_fxlevel"])).diff()
        if f"{c}_unemp" in raw:
            u = raw[f"{c}_unemp"]
            if c == "TW":
                u = stl_adjust(u, period=12, log=False)
            cols[f"{c}_unemp"] = to_quarterly(u)
    if raw["US_infl"].loc["2025-10-01":"2025-10-31"].empty:
        notes.append("US CPI for October 2025 was never published (federal shutdown); 2025Q4 "
                     "inflation averages November and December.")
    panel = pd.DataFrame(cols).sort_index()
    panel = panel[(panel.index >= "1996-01-01") & (panel.index < this_q)]
    log(f"  quarterly panel {panel.index.min():%Y}Q1..{panel.index.max().year}"
        f"Q{(panel.index.max().month - 1) // 3 + 1}, {panel.shape[1]} series")
    return panel, notes
