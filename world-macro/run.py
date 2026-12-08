"""CLI for the 12-economy model.

    python run.py --refresh --horizon 8     # fresh data, 8-quarter forecasts, full report
    python run.py --no-backtest             # faster run without backtests
"""
import argparse
import sys
import time
import warnings
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

from wmacro import pipeline  # noqa: E402
from wmacro.data.sources import VerificationError  # noqa: E402
from wmacro.reports.html import render  # noqa: E402
from wmacro.reports import explorer  # noqa: E402


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="World macro model: country and global layers")
    ap.add_argument("--refresh", action="store_true", help="re-download all series")
    ap.add_argument("--horizon", type=int, default=8, choices=range(4, 13), metavar="QUARTERS",
                    help="forecast horizon in quarters (4-12, default 8)")
    ap.add_argument("--no-backtest", action="store_true", help="skip backtests")
    ap.add_argument("--out", default=str(ROOT / "output" / "report.html"))
    a = ap.parse_args(argv)
    warnings.filterwarnings("ignore")
    t0 = time.time()
    try:
        res = pipeline.run(a.refresh, a.horizon, do_backtest=not a.no_backtest)
    except VerificationError as e:
        print(f"\nSTOPPED: {e}\nA series no longer matches its expected metadata; review "
              "wmacro/data/registry.py before substituting anything.")
        return 2
    print("[5/5] Report")
    print(f"  wrote {render(res, Path(a.out))}")
    exp = explorer.export(res, Path(a.out).parent / "explorer")
    print(f"  wrote {exp}/ (interactive explorer: serve with `python -m http.server` there)"
          f"  ({time.time() - t0:.0f}s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
