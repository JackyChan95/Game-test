# Maple Creek: a town-building game that teaches economics

A single-file browser game. Open `index.html` in any browser (no install or build step).

You are the government of a small settlement. Over 10 years (40 quarters) you:

- **Zone** homes (residents and workers), shops and factories (jobs and business tax).
- **Build utilities**: coal or solar power, water pumps (next to the river), sewage treatment, landfills or recycling.
- **Fund services**: fire stations, police, clinics with ambulance service, schools and parks. Each covers nearby tiles.
- **Set the budget**: income tax, business tax, funding for each department, and borrowing.
- **End the quarter** to see residents move in or out, revenue and spending, fires, breakdowns, disease, crime and decision events.

**Good outcomes:** a thriving town (2,500+ residents, stability 60+ at the end), a steady town, re-election.
**Bad outcomes:** bankruptcy (debt over the lenders' limit), a recall after riots, losing an election (every 4 years), or a ghost town.

Economics lessons unlock as the town runs into them: opportunity cost, public goods, supply and demand,
the labour market, the Laffer curve, debt and interest, externalities, human capital, deferred maintenance,
finite resources, the business cycle, inflation, subsidies, price floors, matching grants and the social contract.

The game logic sits between `/*ENGINE*/` and `/*END ENGINE*/` in `index.html` and has no DOM dependencies,
so it can be run headless for balance testing. Progress is saved in the browser's localStorage.
