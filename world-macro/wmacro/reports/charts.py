"""Charts for the world report (matplotlib -> embedded PNG).

Light charts follow the same style as the BC report; the status board and
health cards use the dark game-style look. Tier colours are status colours and
always come with a text label and icon.
"""
import base64
import io

import matplotlib

matplotlib.use("Agg")
import matplotlib.colors as mcolors  # noqa: E402
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
import pandas as pd  # noqa: E402

from ..data.registry import BY_CODE, COUNTRY_VARS, LABELS  # noqa: E402

BLUE, ORANGE, AQUA = "#2a78d6", "#eb6834", "#1baf7a"
INK, INK2, GRID, SURFACE = "#0b0b0b", "#52514e", "#e4e3df", "#fcfcfb"
DARK, PANEL, DINK, DINK2, DBLUE = "#1a1a19", "#242423", "#f0efec", "#c3c2b7", "#3987e5"
TIER_COLORS = {"STRONG": "#0ca30c", "OK": "#fab219", "WEAK": "#ec835a", "CRITICAL": "#d03b3b",
               "N/A": "#3a3a38"}
TIER_ICONS = {"STRONG": "▲", "OK": "●", "WEAK": "▼", "CRITICAL": "✖", "N/A": "–"}

plt.rcParams.update({
    "figure.facecolor": SURFACE, "axes.facecolor": SURFACE, "axes.edgecolor": GRID,
    "axes.labelcolor": INK2, "xtick.color": INK2, "ytick.color": INK2, "axes.grid": True,
    "grid.color": GRID, "grid.linewidth": 0.8, "axes.spines.top": False, "axes.spines.right": False,
    "font.size": 9, "axes.titlesize": 10, "axes.titlecolor": INK, "axes.titleweight": "bold",
    "lines.linewidth": 2, "legend.frameon": False,
})


def b64(fig) -> str:
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=140, bbox_inches="tight", facecolor=fig.get_facecolor())
    plt.close(fig)
    return base64.b64encode(buf.getvalue()).decode()


def _band(ax, x, df, color, label=True):
    ax.fill_between(x, df.p5, df.p95, color=color, alpha=0.15, lw=0, label="90% band" if label else None)
    ax.fill_between(x, df.p16, df.p84, color=color, alpha=0.35, lw=0, label="68% band" if label else None)
    ax.plot(x, df.p50, color=color, label="Median" if label else None)


# ----------------------------------------------------------------------------- world status board
def status_board(health: dict) -> str:
    """Dark game-style board: HP leaderboard + stat grid for all economies."""
    order = sorted(health, key=lambda c: -health[c]["hp"])
    stats = list(health[order[0]]["table"]["stat"])
    n = len(order)
    with plt.rc_context({"font.family": "DejaVu Sans Mono", "axes.grid": False}):
        fig = plt.figure(figsize=(12, 0.55 * n + 1.6), facecolor=DARK)
        fig.text(0.02, 0.97, "WORLD STATUS BOARD", color=DINK, fontsize=16, weight="bold", va="top")
        fig.text(0.02, 0.97 - 0.5 / (0.55 * n + 1.6), "each score = rank vs that economy's own "
                 "history since 2000 (100 = best quarter)", color=DINK2, fontsize=8.5, va="top")
        top = 1 - 1.2 / (0.55 * n + 1.6)
        ax = fig.add_axes([0.17, 0.02, 0.3, top - 0.04], facecolor=DARK)
        ax2 = fig.add_axes([0.53, 0.02, 0.45, top - 0.04], facecolor=DARK)
        for i, c in enumerate(order):
            y = n - 1 - i
            h = health[c]
            ax.barh(y, 100, color=PANEL, height=0.6)
            ax.barh(y, h["hp"], color=TIER_COLORS[h["tier"]], height=0.6)
            for x in range(10, 100, 10):
                ax.plot([x, x], [y - 0.3, y + 0.3], color=DARK, lw=1.5)
            ax.text(-2, y, BY_CODE[c].name.upper(), color=DINK, ha="right", va="center", fontsize=9.5,
                    weight="bold")
            ax.text(102, y, f"{h['hp']:3.0f} {TIER_ICONS[h['tier']]}", color=DINK, va="center", fontsize=9)
            for j, s in enumerate(stats):
                r = h["table"].set_index("stat").loc[s]
                ax2.add_patch(plt.Rectangle((j + 0.05, y - 0.38), 0.9, 0.76,
                                            color=TIER_COLORS[r["tier"]], alpha=0.9 if r["tier"] != "N/A" else 1))
                txt = "n/a" if r["tier"] == "N/A" else f"{r['score']:.0f}"
                ax2.text(j + 0.5, y, txt, ha="center", va="center", fontsize=9, weight="bold",
                         color=DARK if r["tier"] in ("OK", "STRONG", "WEAK") else DINK)
        ax.set_xlim(0, 100); ax.set_ylim(-0.6, n - 0.4); ax.axis("off")
        ax.text(0, n - 0.1, "HP", color=DINK2, fontsize=9, weight="bold")
        ax2.set_xlim(0, len(stats)); ax2.set_ylim(-0.6, n - 0.4); ax2.axis("off")
        for j, s in enumerate(stats):
            ax2.text(j + 0.5, n - 0.1, s.upper(), ha="center", color=DINK2, fontsize=9, weight="bold")
        return b64(fig)


def health_card(name: str, h: dict) -> str:
    """Compact per-economy card: radar of available stats + stat bars."""
    t = h["table"]
    with plt.rc_context({"font.family": "DejaVu Sans Mono", "axes.grid": False}):
        fig = plt.figure(figsize=(10, 3.4), facecolor=DARK)
        fig.text(0.02, 0.9, name.upper(), color=DINK, fontsize=14, weight="bold")
        fig.text(0.98, 0.9, f"HP {h['hp']:.0f}/100 {TIER_ICONS[h['tier']]} {h['tier']}", color=DINK,
                 fontsize=12, weight="bold", ha="right")
        avail = t.dropna(subset=["score"])
        ang = np.linspace(0, 2 * np.pi, len(avail), endpoint=False)
        ax = fig.add_axes([0.0, 0.02, 0.3, 0.78], polar=True, facecolor=DARK)
        ax.set_theta_offset(np.pi / 2); ax.set_theta_direction(-1)
        for r in (25, 50, 75, 100):
            ax.plot(np.append(ang, ang[0]), [r] * (len(ang) + 1), color="#3a3a38", lw=1)
        v = np.append(avail["score"].values, avail["score"].values[0])
        ax.fill(np.append(ang, ang[0]), v, color=DBLUE, alpha=0.35)
        ax.plot(np.append(ang, ang[0]), v, color=DBLUE, lw=2)
        ax.set_ylim(0, 100); ax.set_yticks([]); ax.spines["polar"].set_visible(False)
        ax.set_xticks(ang, [s.upper() for s in avail["stat"]], color=DINK, fontsize=8, weight="bold")
        ax = fig.add_axes([0.42, 0.06, 0.45, 0.72], facecolor=DARK)
        n = len(t)
        for i, r in enumerate(t.itertuples()):
            y = n - 1 - i
            ax.barh(y, 100, color=PANEL, height=0.5)
            if r.tier != "N/A":
                ax.barh(y, r.score, color=TIER_COLORS[r.tier], height=0.5)
            ax.text(-3, y, r.stat.upper(), color=DINK, ha="right", va="center", fontsize=9, weight="bold")
            lab = "no data" if r.tier == "N/A" else f"{r.score:3.0f} {TIER_ICONS[r.tier]} {r.tier}"
            ax.text(103, y, lab, color=DINK, va="center", fontsize=8.5)
        ax.set_xlim(0, 100); ax.set_ylim(-0.6, n - 0.4); ax.axis("off")
        return b64(fig)


# ----------------------------------------------------------------------------- global layer
def spillover_heatmap(scen: dict, h: int = 8) -> str:
    names = list(scen)
    codes = [c for c in BY_CODE]
    vals = np.array([[scen[s][f"{c}_gdp"].p50[h] for s in names] for c in codes])
    sig = np.array([[(scen[s][f"{c}_gdp"].p5[h] > 0) or (scen[s][f"{c}_gdp"].p95[h] < 0)
                     for s in names] for c in codes])
    lim = np.nanmax(np.abs(vals))
    cmap = mcolors.LinearSegmentedColormap.from_list("div", ["#d95926", "#e9e8e4", "#2a78d6"])
    fig, ax = plt.subplots(figsize=(8.5, 6.4))
    ax.imshow(vals, cmap=cmap, vmin=-lim, vmax=lim, aspect="auto")
    for i in range(len(codes)):
        for j in range(len(names)):
            ax.text(j, i, f"{vals[i, j]:+.2f}{'*' if sig[i, j] else ''}", ha="center", va="center",
                    fontsize=9.5, color=INK, weight="bold" if sig[i, j] else "normal")
    ax.set_xticks(range(len(names)), names)
    ax.set_yticks(range(len(codes)), [BY_CODE[c].name for c in codes])
    ax.grid(False)
    ax.set_title(f"GDP level effect after {h} quarters (%) · * = 90% band excludes zero", loc="left")
    fig.tight_layout()
    return b64(fig)


def scenario_lines(scen_res: dict, title: str) -> str:
    codes = list(BY_CODE)
    fig, axes = plt.subplots(3, 4, figsize=(12, 7.2), sharex=True)
    for ax, c in zip(axes.flat, codes):
        d = scen_res[f"{c}_gdpg"]
        _band(ax, d.index, d, BLUE, label=(c == codes[0]))
        ax.axhline(0, color=INK2, lw=0.8)
        ax.set_title(BY_CODE[c].name, loc="left")
    for ax in axes[-1]:
        ax.set_xlabel("Quarters after shock")
    h, l = axes.flat[0].get_legend_handles_labels()
    fig.legend(h, l, loc="lower center", ncol=3, bbox_to_anchor=(0.5, -0.02))
    fig.suptitle(title, x=0.01, ha="left", fontweight="bold", color=INK)
    fig.tight_layout(rect=(0, 0.03, 1, 0.97))
    return b64(fig)


# ----------------------------------------------------------------------------- country layer
def country_fan(r: dict, gl: dict | None, start="2016-01-01") -> str:
    fig, axes = plt.subplots(1, 4, figsize=(13, 3.1))
    Y = r["data"]
    for ax, v in zip(axes, COUNTRY_VARS):
        h = Y[v].loc[start:]
        ax.plot(h.index, h.values, color=INK2, lw=1.4, label="History")
        _band(ax, r["fan"][v].index, r["fan"][v], BLUE)
        if gl is not None:
            ax.plot(gl[v].index, gl[v].p50, color=ORANGE, lw=1.8, ls="--", label="Global layer median")
        ax.set_title(LABELS[v], loc="left", fontsize=9)
        ax.tick_params(axis="x", rotation=0)
        ax.xaxis.set_major_locator(matplotlib.dates.YearLocator(4))
        ax.xaxis.set_major_formatter(matplotlib.dates.DateFormatter("%Y"))
    h, l = axes[0].get_legend_handles_labels()
    fig.legend(h, l, loc="lower center", ncol=5, bbox_to_anchor=(0.5, -0.06))
    fig.tight_layout(rect=(0, 0.05, 1, 1))
    return b64(fig)


def country_irf(r: dict) -> str:
    fig, axes = plt.subplots(1, 4, figsize=(13, 2.8))
    titles = {"gdp": "GDP growth (pp, y/y)", "infl": "Inflation (pp)", "rate": "Policy rate (pp)",
              "fx": "Currency (% level)"}
    for ax, v in zip(axes, COUNTRY_VARS):
        d = r["irf"]["gdpg" if v == "gdp" else v]
        _band(ax, d.index, d, BLUE, label=(v == "gdp"))
        ax.axhline(0, color=INK2, lw=0.8)
        ax.set_title(titles[v], loc="left", fontsize=9)
        ax.set_xlabel("Quarters")
    fig.tight_layout()
    return b64(fig)


def backtest_chart(s: pd.DataFrame) -> str:
    fig, axes = plt.subplots(1, 2, figsize=(12, 4.4), sharey=True)
    codes = list(BY_CODE)
    for ax, v, ttl in [(axes[0], "gdp", "GDP growth, 4 quarters ahead"),
                       (axes[1], "infl", "Inflation, 4 quarters ahead")]:
        d = s[(s["var"] == v) & (s["h"] == 4)].set_index("economy").reindex(codes)
        y = np.arange(len(codes))[::-1]
        ax.scatter(d["Country/RW"], y + 0.12, s=60, color=BLUE, label="Country BVAR", zorder=3)
        ax.scatter(d["Global/RW"], y - 0.12, s=60, color=ORANGE, label="Global BVAR-X", zorder=3)
        ax.axvline(1, color=INK2, ls="--", lw=1, label="Random walk = 1")
        ax.set_yticks(y, [BY_CODE[c].name for c in codes])
        ax.set_title(ttl, loc="left")
        ax.set_xlabel("RMSE relative to random walk (lower is better)")
    axes[0].legend(loc="lower center", bbox_to_anchor=(1.05, -0.32), ncol=3)
    fig.tight_layout()
    return b64(fig)
