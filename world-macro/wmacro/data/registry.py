"""Economies and the series used for each.

Every series was located in its source's metadata during setup and is
re-checked on every run (see sources.verify_*). Sources:
- FRED (fredgraph CSV, no key): real GDP and harmonised unemployment.
- BIS (SDMX REST, no key): CPI inflation (y/y), policy rates, USD exchange rates,
  US nominal effective exchange rate.
- OECD (SDMX REST, no key, rate-limited): China's real GDP growth (q/q, SA).
- DGBAS (Taiwan statistics office, open-data XML): Taiwan GDP, CPI, unemployment.
- CBC (Taiwan central bank JSON API): Taiwan discount (policy) rate.
"""
from dataclasses import dataclass


@dataclass(frozen=True)
class Economy:
    code: str            # short code used in the code base
    name: str
    group: str           # "Your list" or "Added"
    bis: str             # BIS reference-area code ("" = not in BIS for that series)
    gdp: tuple           # (source, id) for real GDP
    unemp: tuple = ()    # (source, id) or () if no current quarterly series
    gdp_needs_sa: bool = False
    infl_target: float = 2.0  # reference inflation rate for the health card


E = Economy
ECONOMIES = [
    E("US", "United States", "Your list", "US", ("fred", "GDPC1"), ("fred", "UNRATE")),
    E("CA", "Canada", "Your list", "CA", ("fred", "NGDPRSAXDCCAQ"), ("fred", "LRHUTTTTCAM156S")),
    E("CN", "China", "Your list", "CN", ("oecd", "CHN_GDP_YOY")),
    E("TW", "Taiwan", "Your list", "", ("dgbas", "gdp"), ("dgbas", "unemp")),
    E("KR", "Korea", "Your list", "KR", ("fred", "NGDPRSAXDCKRQ"), ("fred", "LRHUTTTTKRM156S")),
    E("JP", "Japan", "Added", "JP", ("fred", "JPNRGDPEXP"), ("fred", "LRHUTTTTJPM156S")),
    E("EA", "Euro area", "Added", "XM", ("fred", "CLVMNACSCAB1GQEA19")),
    E("UK", "United Kingdom", "Added", "GB", ("fred", "NGDPRSAXDCGBQ"), ("fred", "LRHUTTTTGBM156S")),
    E("IN", "India", "Added", "IN", ("fred", "NGDPRNSAXDCINQ"), gdp_needs_sa=True, infl_target=4.0),
    E("BR", "Brazil", "Added", "BR", ("fred", "NGDPRSAXDCBRQ"), infl_target=3.0),
    E("MX", "Mexico", "Added", "MX", ("fred", "NGDPRSAXDCMXQ"), ("fred", "LRHUTTTTMXM156S"),
      infl_target=3.0),
    E("ID", "Indonesia", "Added", "ID", ("fred", "NGDPRSAXDCIDQ"), infl_target=2.5),
]
BY_CODE = {e.code: e for e in ECONOMIES}

# Words that must appear in the FRED series title (verification).
FRED_TITLE = {"GDPC1": "Real Gross Domestic Product", "NGDPRSAXDCCAQ": "Canada",
              "NGDPRSAXDCKRQ": "Korea", "JPNRGDPEXP": "Japan", "CLVMNACSCAB1GQEA19": "Euro",
              "NGDPRSAXDCGBQ": "United Kingdom", "NGDPRNSAXDCINQ": "India",
              "NGDPRSAXDCBRQ": "Brazil", "NGDPRSAXDCMXQ": "Mexico", "NGDPRSAXDCIDQ": "Indonesia",
              "UNRATE": "Unemployment Rate", "LRHUTTTTCAM156S": "Canada",
              "LRHUTTTTKRM156S": "Korea", "LRHUTTTTJPM156S": "Japan",
              "LRHUTTTTGBM156S": "United Kingdom", "LRHUTTTTMXM156S": "Mexico"}

# DGBAS open-data files (found via the data.gov.tw catalogue; dataset IDs in comments).
DGBAS = {
    # 6689: GDP by expenditure, seasonally adjusted, quarterly
    "gdp": ("https://ws.dgbas.gov.tw/001/Upload/461/relfile/11525/230514/na8102a3q.xml",
            "金額(新臺幣百萬元)、連鎖實質值(2021為參考年)_1.國內生產毛額:2--3合計", "原始值"),
    # 6019: CPI basic groups, monthly; general index y/y change
    "cpi": ("https://ws.dgbas.gov.tw/001/Upload/461/relfile/11525/230555/pr0101a1m.xml",
            "總指數(指數基期：民國110年=100)", "年增率(%)"),
    # 6637: Manpower survey unemployment rate, monthly (not seasonally adjusted)
    "unemp": ("https://ws.dgbas.gov.tw/001/Upload/461/relfile/11525/230038/mp0101a07.xml", "", ""),
}
CBC_RATE = ("EG2AM01en", "Discount rate")   # Taiwan central bank discount rate, monthly
OECD_CHINA = ("OECD.SDD.NAD,DSD_NAMAIN1@DF_QNA,", "Q.Y.CHN.S1.S1.B1GQ._Z._Z._Z.PC.L.GY.")

# Variables in every country model, in Cholesky order.
COUNTRY_VARS = ["gdp", "infl", "rate", "fx"]
LABELS = {"gdp": "Real GDP growth (% y/y)", "infl": "CPI inflation (% y/y)",
          "rate": "Policy rate (%)", "fx": "Currency vs USD (% q/q, + = stronger)",
          "unemp": "Unemployment rate (%)"}
# Global block (US leads, then China): US growth, US inflation, US policy rate, China growth.
GLOBAL_VARS = ["US_gdp", "US_infl", "US_rate", "CN_gdp"]
