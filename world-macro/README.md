# World macro model: 12 economies, two layers

A quarterly model of **the US, Canada, China, Taiwan and Korea**, plus **Japan, the euro area, the
UK, India, Brazil, Mexico and Indonesia**. It is built on live public data, with no API keys.

```bash
pip install -r requirements.txt
python run.py --refresh --horizon 8      # fresh data, 8-quarter forecasts, full report (~1 min)
python run.py --no-backtest              # faster
python -m pytest -q                      # offline tests
```

Outputs:
- `output/report.html`: the full static report (self-contained).
- `output/world_status.png`: the game-style status board.
- `output/explorer/`: an **interactive explorer** (shock lab, per-economy models with a rate dial,
  a clickable map of the model's components, accuracy view). It reads `data.json`, so serve the folder:
  `cd output/explorer && python -m http.server 8000`, then open http://localhost:8000.

## Two layers

| | Layer 1: country models | Layer 2: global drivers + satellites |
|---|---|---|
| What | One Minnesota-prior BVAR per economy: GDP growth, inflation, policy rate, currency | Global BVAR (US growth, US inflation, US policy rate, China growth) feeding a BVAR-X for each of the other 10 economies |
| Answers | How does this economy behave on its own? What does its central bank's lever do? | What happens to everyone if the US or China changes course? |
| Outputs | Forecasts with 68/90% bands, response to a +100bp domestic rate rise, health card | Spillover scenarios (US rate +100bp, China growth −1pp, US growth −1pp), global-layer forecasts, exposure share |

The report's "Decisions, repercussions and trade-offs" section explains each modelling choice:
why it was made, what follows from it, and its strengths and weaknesses. Per-economy briefings
summarise strengths and weaknesses, the outlook, the policy lever and outside risks.

## Data sources (all verified on every run; the run stops on a mismatch)

| Variable | Source | Coverage |
|---|---|---|
| Real GDP | FRED: GDPC1 (US), NGDPRSAXDCCAQ (CA), NGDPRSAXDCKRQ (KR), JPNRGDPEXP (JP), CLVMNACSCAB1GQEA19 (euro area), NGDPRSAXDCGBQ (UK), NGDPRNSAXDCINQ (IN, unadjusted → STL), NGDPRSAXDCBRQ (BR), NGDPRSAXDCMXQ (MX), NGDPRSAXDCIDQ (ID) | Seasonally adjusted, quarterly |
| China real GDP growth | OECD QNA `Q.Y.CHN.S1.S1.B1GQ._Z._Z._Z.PC.L.GY` | % y/y, 1993Q1 → |
| Taiwan real GDP | DGBAS open data `na8102a3q.xml` (data.gov.tw dataset 6689) | Chained 2021 NT$, SA, 1982Q1 → |
| CPI inflation | BIS `WS_LONG_CPI` (unit 771, % y/y); Taiwan: DGBAS `pr0101a1m.xml` (dataset 6019) | Monthly → quarterly mean |
| Policy rate | BIS `WS_CBPOL`; Taiwan: CBC API `EG2AM01en` (discount rate) | Monthly → quarterly mean |
| Currency | BIS `WS_XRU` (inverted to USD per local unit); US: BIS `WS_EER` broad NEER | Monthly → quarterly mean, % q/q |
| Unemployment (health card only) | FRED harmonised: UNRATE, LRHUTTTT{CA,KR,JP,GB,MX}M156S; Taiwan: DGBAS `mp0101a07.xml` (dataset 6637, STL-adjusted) | n/a for the euro area (FRED series ended 2023), Brazil (ended 2015), China, India and Indonesia |

Raw responses are cached under `data/raw/<source>/` as timestamped JSON. A new file is written
only when the content changes. The processed panel goes to `data/processed/panel_quarterly.csv`.

### Data handling worth knowing
- **GDP is % y/y** for every economy, because China's quarterly series only goes back to 1993 in
  that form. That lets the global layer start in the 1990s and include the 2008 crisis.
  On a 2011+ sample the US–Canada growth correlation was 0.16, against 0.78 on 1996–2019.
- **GDP growth is modelled as a gap from its trailing 5-year average.** Otherwise forecasts revert to
  full-sample means (e.g. China rebounding to ~8%).
- **Japan**: the BIS has no policy rate for 1999–2006 and 2013–2016 (money-supply targeting), so the
  last announced rate is held.
- **US CPI for October 2025** was never published (government shutdown), so 2025Q4 uses two months.
- **2020** is dropped as dependent observations in all models; China's collapse came in Q1,
  everyone else's in Q2.

## Caveats
Revised (final-vintage) data in backtests; policy rates are not the main tool in China, and Japan
spent long periods at zero; structural breaks (2008, 2020, 2022–23, China's slowdown); scenario
results are historical associations, not causal estimates. Recursive identification produces
"puzzles" (e.g. GDP higher after a US rate rise in several economies), and the report flags these
explicitly. Health scores rank each economy against its own history, not against each other.

## Layout
```
run.py                 CLI
wmacro/data/           registry, sources (FRED/BIS/OECD/DGBAS/CBC + verification), cache, build
wmacro/models/         bvar (Minnesota BVAR-X), country (layer 1), global_ (layer 2), backtest, health
wmacro/reports/        charts, html, template.html
tests/                 offline tests
```
