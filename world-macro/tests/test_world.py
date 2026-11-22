"""Offline tests for the world model (synthetic data, no network)."""
import numpy as np
import pandas as pd
import pytest

from wmacro.data import cache
from wmacro.data.build import to_quarterly
from wmacro.data.registry import DGBAS
from wmacro.data.sources import VerificationError, parse_cbc, parse_dgbas, parse_oecd_china
from wmacro.models import backtest as bt
from wmacro.models.bvar import BVAR, covid_mask
from wmacro.models.country import gdp_trend, yoy_to_level
from wmacro.models.health import rank, tier


def test_cache_idempotent(tmp_path):
    cache.save(tmp_path, "a", {"x": 1})
    cache.save(tmp_path, "a", {"x": 1})
    assert len(list(tmp_path.glob("a__*.json"))) == 1


def test_to_quarterly_allows_one_missing_month():
    idx = pd.to_datetime(["2025-07-01", "2025-08-01", "2025-09-01", "2025-11-01", "2025-12-01",
                          "2026-01-01"])
    q = to_quarterly(pd.Series([1, 2, 3, 5, 7, 9.0], idx))
    assert q.loc["2025-10-01"] == 6.0          # Oct missing: mean of Nov and Dec
    assert "2026-01-01" not in q.index.strftime("%Y-%m-%d")   # one month only: dropped


def test_parse_dgbas_reads_one_record_at_time():
    url, item, typ = DGBAS["gdp"]
    other = "金額(新臺幣百萬元)、當期價格_1.國內生產毛額:2--3合計"
    xml = ("<DataSet>"
           f"<Obs><Item>{item}</Item><TIME_PERIOD>2026Q1</TIME_PERIOD><FREQ>Q</FREQ><TYPE>年增率(%)</TYPE>"
           "<Item_VALUE>9.9</Item_VALUE></Obs>"
           f"<Obs><Item>{other}</Item><TIME_PERIOD>2026Q1</TIME_PERIOD><FREQ>Q</FREQ><TYPE>{typ}</TYPE>"
           "<Item_VALUE>111</Item_VALUE></Obs>"
           f"<Obs><Item>{item}</Item><TIME_PERIOD>2026Q1</TIME_PERIOD><FREQ>Q</FREQ><TYPE>{typ}</TYPE>"
           "<Item_VALUE>7065175</Item_VALUE></Obs></DataSet>")
    s = parse_dgbas({"text": xml}, "gdp")
    assert len(s) == 1 and s.iloc[0] == 7065175 and s.index[0] == pd.Timestamp("2026-01-01")


def test_parse_cbc_checks_label():
    good = {"data": {"structure": {"Table1": [{"data": "Discount rate"}]},
                     "dataSets": [["2026M09", "2.00"], ["2026M10", "-"]]}}
    s = parse_cbc(good)
    assert len(s) == 1 and s.iloc[0] == 2.0
    bad = {"data": {"structure": {"Table1": [{"data": "Something else"}]}, "dataSets": []}}
    with pytest.raises(VerificationError):
        parse_cbc(bad)


def test_parse_oecd_china_rejects_wrong_transformation():
    csv = ("REF_AREA,ADJUSTMENT,TRANSACTION,PRICE_BASE,TRANSFORMATION,UNIT_MEASURE,TIME_PERIOD,OBS_VALUE\n"
           "CHN,Y,B1GQ,L,G1,PC,2026-Q1,1.2\n")
    with pytest.raises(VerificationError):
        parse_oecd_china({"csv": csv})
    ok = parse_oecd_china({"csv": csv.replace("G1", "GY")})
    assert ok.iloc[0] == 1.2


def test_bvarx_recovers_exogenous_effect():
    rng = np.random.default_rng(0)
    T = 400
    x = rng.normal(0, 1, T)
    y = np.zeros(T)
    for t in range(1, T):
        y[t] = 0.5 * y[t - 1] + 0.8 * x[t] + rng.normal(0, 0.3)
    idx = pd.date_range("1900-01-01", periods=T, freq="QS")
    m = BVAR(1, lam=5.0, q=1, lam_x=10.0).fit(pd.DataFrame({"y": y}, idx), pd.DataFrame({"x": x}, idx))
    assert abs(m.exog_mats(m.B)[0][0, 0] - 0.8) < 0.05
    assert abs(m.lag_mats(m.B)[0][0, 0] - 0.5) < 0.05
    # The response to a one-off x deviation follows y_t = 0.5 y_{t-1} + 0.8 x_t.
    resp = m.response(m.B, [0.0], 3, x_dev=np.array([[1.0], [0.0], [0.0], [0.0]]))
    assert np.allclose(resp[:, 0], 0.8 * 0.5 ** np.arange(4), atol=0.06)


def test_exogenous_shrinkage_pulls_towards_zero():
    rng = np.random.default_rng(1)
    T = 60
    idx = pd.date_range("2000-01-01", periods=T, freq="QS")
    X = pd.DataFrame({"x": rng.normal(0, 1, T)}, idx)
    Y = pd.DataFrame({"y": rng.normal(0, 1, T)}, idx)       # y unrelated to x
    loose = BVAR(1, q=0, lam_x=100).fit(Y, X)
    tight = BVAR(1, q=0, lam_x=0.01).fit(Y, X)
    assert abs(tight.exog_mats(tight.B)[0][0, 0]) < 0.01
    assert abs(tight.exog_mats(tight.B)[0][0, 0]) < abs(loose.exog_mats(loose.B)[0][0, 0])


def test_covid_window_is_2020():
    idx = pd.date_range("2019-01-01", periods=12, freq="QS")
    assert covid_mask(idx).sum() == 4


def test_yoy_to_level():
    g = np.array([1.0, 0, 0, 0, 1.0, 0, 0, 0])
    assert np.allclose(yoy_to_level(g), [1, 0, 0, 0, 2, 0, 0, 0])


def test_gdp_trend_is_backward_looking():
    idx = pd.date_range("2000-01-01", periods=40, freq="QS")
    p1 = pd.DataFrame({"XX_gdp": np.arange(40.0)}, idx)
    p2 = p1.copy()
    p2.iloc[30:] = 999.0                           # change the future only
    assert np.allclose(gdp_trend(p1, "XX").iloc[:30].dropna(), gdp_trend(p2, "XX").iloc[:30].dropna())


def test_health_rank_and_tiers():
    idx = pd.date_range("2000-01-01", periods=50, freq="QS")
    up = pd.Series(np.arange(50.0), idx)
    assert rank(up, +1)[0] > 98 and rank(up, -1)[0] < 2
    assert rank(up.iloc[:5], +1) is None           # too little history
    assert [tier(s) for s in (75, 45, 25, 5)] == ["STRONG", "OK", "WEAK", "CRITICAL"]


def test_backtest_metrics():
    assert bt.rmse([3, -4]) == np.sqrt(12.5)
    assert bt.hit_rate([1, -1], [2, 1], [0, 0]) == 0.5
