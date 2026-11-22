"""Build the self-contained HTML report."""
from pathlib import Path

import numpy as np
import pandas as pd
from jinja2 import Environment, FileSystemLoader, select_autoescape

from ..data.registry import BY_CODE, ECONOMIES
from ..models.global_ import SCENARIOS
from . import charts


def _tbl(df, fmt="{:,.2f}", index=False):
    return df.to_html(index=index, classes="tbl", border=0, na_rep="–",
                      float_format=lambda x: fmt.format(x))


def _q(ts) -> str:
    return f"{ts.year}Q{(ts.month - 1) // 3 + 1}"


def _clear(b, h) -> bool:
    """True if the 90% band at horizon h excludes zero."""
    return bool(b.p5[h] > 0 or b.p95[h] < 0)


def briefing(code: str, r: dict) -> dict:
    """Plain-language strengths / weaknesses / levers / risks for one economy."""
    e, c = BY_CODE[code], r["country"][code]
    hl = r["health"][code]["table"].dropna(subset=["score"])
    strengths = [f"{s.stat} ({s.score:.0f})" for s in hl.itertuples() if s.score >= 70]
    weaknesses = [f"{s.stat} ({s.score:.0f})" for s in hl.itertuples() if s.score < 40]
    g, i = c["fan"]["gdp"], c["fan"]["infl"]
    k = min(3, len(g) - 1)
    outlook = (f"GDP growth {g.p50.iloc[k]:.1f}% y/y by {_q(g.index[k])} (68% band {g.p16.iloc[k]:.1f} "
               f"to {g.p84.iloc[k]:.1f}); inflation {i.p50.iloc[k]:.1f}% vs a {e.infl_target:g}% reference.")
    ig, ii = c["irf"]["gdp"], c["irf"]["infl"]
    lever = (f"A +100bp domestic rate rise is followed by inflation {ii.p50[8]:+.2f}pp and GDP "
             f"{ig.p50[8]:+.2f}% after 2 years "
             f"({'clear' if _clear(ii, 8) else 'not clearly different from zero'} for inflation, "
             f"{'clear' if _clear(ig, 8) else 'not clear'} for GDP).")
    if ig.p50[8] > 0 and ii.p50[8] > 0:
        lever += (" Both rising is the usual sign the model is picking up rate rises made in "
                  "response to booms, not their effect.")
    elif ii.p50[8] > 0:
        lever += (" Inflation rising after a hike is the well-known 'price puzzle': hikes tend to "
                  "come when inflation pressure is already building.")
    risks = []
    for s in SCENARIOS:
        if s == "US rate +100bp":
            continue
        b = r["global"]["scenarios"][s][f"{code}_gdp"]
        risks.append((b.p50[8], f"{s}: GDP {b.p50[8]:+.2f}% after 2 years"
                      f"{'' if _clear(b, 8) else ' (uncertain)'}"))
    risks.sort()
    exp = r["global"]["exposure"].get(code)
    return {"name": e.name, "group": e.group, "strengths": strengths or ["none above 70"],
            "weaknesses": weaknesses or ["none below 40"], "outlook": outlook, "lever": lever,
            "risks": [t for _, t in risks],
            "exposure": None if exp is None else f"{100 * min(exp, 1):.0f}%",
            "sample": f"{_q(c['sample'][0])}–{_q(c['sample'][1])}", "p": c["p"],
            "forms": ", ".join(f"{k2}: {v}" for k2, v in c["forms"].items())}


def _forecast_table(r) -> str:
    rows = []
    for e in ECONOMIES:
        c = r["country"][e.code]
        k = min(3, len(c["fan"]["gdp"]) - 1)
        gl = r["global"]["forecasts"].get(e.code)
        rows.append({"Economy": e.name, "Quarter": _q(c["fan"]["gdp"].index[k]),
                     "GDP growth (country)": c["fan"]["gdp"].p50.iloc[k],
                     "GDP growth (global)": np.nan if gl is None else gl["gdp"].p50.iloc[k],
                     "Inflation (country)": c["fan"]["infl"].p50.iloc[k],
                     "Inflation (global)": np.nan if gl is None else gl["infl"].p50.iloc[k],
                     "Policy rate (country)": c["fan"]["rate"].p50.iloc[k],
                     "HP": r["health"][e.code]["hp"]})
    return _tbl(pd.DataFrame(rows), "{:.1f}")


def _scen_table(r, h=8) -> str:
    rows = []
    for e in ECONOMIES:
        row = {"Economy": e.name}
        for s in SCENARIOS:
            b = r["global"]["scenarios"][s][f"{e.code}_gdp"]
            row[s] = f"{b.p50[h]:+.2f} [{b.p5[h]:+.2f}, {b.p95[h]:+.2f}]"
        rows.append(row)
    return _tbl(pd.DataFrame(rows))


def _bt_table(s: pd.DataFrame) -> str:
    d = s.copy()
    d["economy"] = d["economy"].map(lambda c: BY_CODE[c].name)
    d["var"] = d["var"].map({"gdp": "GDP growth", "infl": "Inflation"})
    cols = ["economy", "var", "h", "n", "RMSE Country BVAR", "RMSE Global BVAR-X", "RMSE AR(1)",
            "RMSE Random walk", "Country/RW", "Global/RW", "Hit Country", "Hit Global"]
    return _tbl(d[cols].rename(columns={"economy": "Economy", "var": "Variable", "h": "Horizon (q)"}), "{:.2f}")


def _bt_summary(s: pd.DataFrame) -> dict:
    sat = s.dropna(subset=["Global/RW"])
    return {"country_beats_rw": int((s["Country/RW"] < 1).sum()), "cells": len(s),
            "global_beats_country": int((sat["Global/RW"] < sat["Country/RW"]).sum()),
            "sat_cells": len(sat)}


def render(r: dict, path: Path) -> Path:
    g = r["global"]
    ctx = {
        "today": f"{r['today']:%Y-%m-%d}", "horizon": r["horizon"],
        "board_png": charts.status_board(r["health"]),
        "forecast_table": _forecast_table(r),
        "spill_png": charts.spillover_heatmap(g["scenarios"]),
        "scen_pngs": {s: charts.scenario_lines(g["scenarios"][s], f"Scenario: {s} — effect on GDP growth (pp, y/y)")
                      for s in SCENARIOS},
        "scen_table": _scen_table(r), "global_sample": f"{_q(g['sample'][0])}–{_q(g['sample'][1])}",
        "rate_peak": float(g["scenarios"]["US rate +100bp"]["US_rate"].p50.max()),
        "rate_up": [BY_CODE[c].name for c in BY_CODE if g["scenarios"]["US rate +100bp"][f"{c}_gdp"].p50[8] > 0],
        "rate_down": [BY_CODE[c].name for c in BY_CODE if g["scenarios"]["US rate +100bp"][f"{c}_gdp"].p50[8] <= 0],
        "briefings": [], "notes": r["notes"],
        "meta_table": _tbl(r["meta"].rename(columns=str.capitalize)),
        "has_bt": "backtest" in r,
    }
    for e in ECONOMIES:
        b = briefing(e.code, r)
        b["card"] = charts.health_card(e.name, r["health"][e.code])
        b["fan"] = charts.country_fan(r["country"][e.code], g["forecasts"].get(e.code))
        b["irf"] = charts.country_irf(r["country"][e.code])
        ctx["briefings"].append(b)
    if ctx["has_bt"]:
        ctx.update({"bt_png": charts.backtest_chart(r["backtest"]), "bt_table": _bt_table(r["backtest"]),
                    "bt": _bt_summary(r["backtest"])})
    env = Environment(loader=FileSystemLoader(Path(__file__).parent), autoescape=select_autoescape(["html"]))
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(env.get_template("template.html").render(**ctx), encoding="utf-8")
    import base64
    (path.parent / "world_status.png").write_bytes(base64.b64decode(ctx["board_png"]))
    return path
