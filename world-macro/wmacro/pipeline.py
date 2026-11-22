"""End-to-end: data -> quarterly panel -> country layer -> global layer -> validation."""
from pathlib import Path

import pandas as pd

from .data.build import build_panel
from .data.registry import ECONOMIES
from .data.sources import load_all
from .models import backtest as bt
from .models import health
from .models.country import run_country
from .models.global_ import run_global

ROOT = Path(__file__).resolve().parent.parent


def run(refresh: bool, horizon: int, do_backtest: bool = True, log=print, today=None) -> dict:
    today = today or pd.Timestamp.today().normalize()
    log("[1/5] Data (FRED, BIS, OECD, DGBAS, CBC)")
    raw, meta = load_all(ROOT / "data" / "raw", refresh, log=log)
    panel, notes = build_panel(raw, today, log=log)
    out = ROOT / "data" / "processed"
    out.mkdir(parents=True, exist_ok=True)
    panel.to_csv(out / "panel_quarterly.csv")
    meta.to_csv(out / "series_metadata.csv", index=False)

    log("[2/5] Layer 1: country models")
    country = {}
    for e in ECONOMIES:
        country[e.code] = run_country(panel, e.code, horizon)
        r = country[e.code]
        log(f"  {e.name:<15} {r['sample'][0].year}-{r['sample'][1].year}  p={r['p']}  "
            f"GDP growth in 4q: {r['fan']['gdp'].p50.iloc[min(3, horizon - 1)]:.1f}% y/y")

    log("[3/5] Layer 2: global drivers + satellites")
    glob = run_global(panel, {c: country[c]["forms"] for c in country}, horizon)
    log(f"  global block {glob['sample'][0].year}-{glob['sample'][1].year}, "
        f"{len(glob['satellites'])} satellite economies, {len(glob['scenarios'])} scenarios")

    res = {"today": today, "horizon": horizon, "panel": panel, "meta": meta, "notes": notes,
           "country": country, "global": glob, "health": health.compute(panel, country)}
    if do_backtest:
        log("[4/5] Backtests (expanding window, 2010 onward)")
        fc = bt.run(panel, country, glob)
        res["backtest_fc"], res["backtest"] = fc, bt.summarize(fc)
    return res
