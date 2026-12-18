About 21 million barrels of oil a day, a fifth of world supply, passed through the Strait of Hormuz in the first half of 2025, and 23 million through the Strait of Malacca. Oil and LNG flows through major maritime chokepoints, oil in million barrels per day and LNG in billion cubic feet per day, from EIA’s March 2026 analysis. Main maritime series cover 2020–June 2025; Panama Canal and pipeline series have different end dates. Frozen snapshot.

## Coverage and sources

How much oil and liquefied natural gas (LNG) passes through the world's maritime chokepoints, from the US Energy Information Administration's (EIA) analysis [World Oil Transit Chokepoints](https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints) (edition last updated 3 March 2026). It gives average daily flows for 2020–2024 and the first half of 2025, with Panama Canal data for FY2020–FY2025 and Trans-Panama Pipeline data for calendar years 2020–2025, through the Strait of Malacca, the Strait of Hormuz, the Suez Canal and SUMED Pipeline, the Bab el-Mandeb Strait, the Danish Straits, the Turkish Straits and the Panama Canal, and around the Cape of Good Hope; crude oil split by country of origin and destination for six of these routes; and world oil supply and consumption from the EIA outlook the report uses. Oil is in million barrels per day (b/d), LNG in billion cubic feet per day (Bcf/d).

This is a frozen snapshot, taken on 2026-11-29, of EIA's March 2026 edition. The main maritime-route and country-breakdown series end in June 2025, before the 2026 disruption, and do not describe that disruption. Panama Canal data instead cover fiscal years through September 2025, and the Trans-Panama Pipeline row covers calendar years through 2025.

## What stands out

In the first half of 2025, 20.9 million b/d of oil went through the Strait of Hormuz. Our calculation puts this at 20.3% of world petroleum and other liquids consumption, using a day-weighted average of 102.8 million b/d calculated from EIA's February 2026 STEO monthly data; EIA describes the share as "about 20%". The flow was also 26% of world maritime oil trade (79.8 million b/d). Of the 14.7 million b/d of crude oil and condensate, 89% went to Asia and Oceania, combining EIA's named Asian destinations and "other Asia & Oceania"; China alone took 5.4 million b/d, more than a third. The strait also carried 11.4 Bcf/d of LNG, mainly from Qatar.

Of the routes EIA covers, only the Strait of Malacca carried more oil (23.2 million b/d in the same period), and much of that is Gulf crude on its way to East Asia: Saudi Arabia, the UAE, Iraq and Kuwait supplied 58% of the crude through Malacca. EIA notes that Saudi and UAE pipelines could move about 4.7 million b/d around Hormuz in a disruption.

## Data

### data/chokepoint-flows.csv

Tables 1 to 8 of EIA's report: one row per route, period and product (264 rows).

- `route`: as EIA names it. Strait of Malacca, Strait of Hormuz, Suez Canal and SUMED Pipeline (oil; LNG is given for the Suez Canal), Bab el-Mandeb Strait, Danish Straits, Kiel Canal, Bosporus Strait, Dardanelles Strait, Panama Canal (with `Panama Canal southbound` and `Panama Canal northbound`), Trans-Panama Pipeline, and Cape of Good Hope. Two more rows come from Table 1: `World maritime oil trade` and `World total oil supply`.
- `period`: `2020` to `2024`, `2025-H1` (January to June 2025) or, for the Panama Canal only, `FY2020` to `FY2025` (fiscal years from 1 October to 30 September). `period_basis`, `period_start` and `period_end` spell this out. The Trans-Panama Pipeline instead uses calendar years `2020` to `2025`. FY2020 begins on 1 October 2019.
- `product`: `total_oil`, `crude_oil_and_condensate`, `petroleum_products` or `lng`. The Panama Canal table uses EIA's terms `crude_oil` and `refined_products`.
- `value`: average daily flow over the period, as EIA prints it (one decimal), in `unit` (`million_barrels_per_day` or `billion_cubic_feet_per_day`). Where EIA prints `<0.1` the value is empty and `value_note` says "less than 0.1".
- `eia_table`: the table the row was read from.

### data/crude-by-origin-destination.csv

The figure data EIA publishes as spreadsheets for Figures 3, 5, 7, 9, 11 and 14: crude oil and condensate through each of six routes, by country of origin and by destination (636 rows).

- `route`: Strait of Malacca, Strait of Hormuz, Suez Canal and SUMED Pipeline, Danish Straits, Dardanelles Strait, Cape of Good Hope.
- `breakdown`: `origin` or `destination`. Both split the same total, so do not add them together.
- `country_or_region`: as EIA labels it, including groups such as "other Asia & Oceania" and "other". The groups differ from route to route.
- `period`: `2020` to `2024` or `2025-H1`.
- `crude_mbd`: million b/d, rounded to four decimals from EIA's spreadsheet values. EIA dates flows by loading date.

### data/world-liquids-steo-feb2026.csv

World supply and consumption of petroleum and other liquids from Table 3a of EIA's Short-Term Energy Outlook (STEO), February 2026, for 2022, 2023, 2024 and the first half of 2025 (4 rows). EIA publishes these as monthly values; `world_supply_mbd` and `world_consumption_mbd` are their averages weighted by the number of days in each month, calculated for this dataset. The unrounded day-weighted supply averages, rounded directly to one decimal, reproduce Table 1's "World total oil supply" (EIA sources it to the same STEO). Values in this CSV are rounded to three decimals; rounding these again can differ from Table 1 by 0.1 million b/d, as in 2023. This edition's monthly table starts in January 2022, so there are no rows for 2020 and 2021.

## Coverage and caveats

- **One edition, one vintage.** Every number in `chokepoint-flows.csv` and `crude-by-origin-destination.csv` comes from the March 2026 edition of the report, and the world totals from the STEO edition it cites (February 2026). Nothing is mixed in from the 2024 or 2017 editions, or from EIA's Today in Energy articles on Hormuz (for example 16 June 2025, with data to March 2025), whose figures for the same years differ slightly because the tanker-tracking estimates are revised.
- **Estimates from tanker tracking.** EIA bases its flows on Vortexa tanker-tracking data, with EIA conversion factors and calculations; the Panama Canal figures come from the Panama Canal Authority. These are estimates, not customs records.
- **Overlapping routes.** A shipment can pass through several routes, so route totals must not be added to estimate unique world oil trade.
- **Rounding.** In `chokepoint-flows.csv` a total can differ from the sum of its parts by 0.1 (EIA rounds each figure separately). The figure-data sums for crude oil match the tables' crude rows to within 0.1.
- **What counts.** EIA's "total oil" is crude oil and condensate plus petroleum products. "World maritime oil trade" excludes shipments within one country unless they pass a chokepoint or the Cape. The Danish Straits exclude the Kiel Canal, which has its own row. In Table 1, EIA uses the Dardanelles for the Turkish Straits; the Bosporus is in Table 6 only.
- **Panama.** Panama Canal data cover fiscal years from 1 October to 30 September and should not be compared directly with calendar-year or first-half figures. EIA labels the Trans-Panama Pipeline row by calendar year, covering 2020–2025.
- **Shares.** The report gives Hormuz's share of world consumption in words ("about 20%") but not the consumption figure; `world-liquids-steo-feb2026.csv` supplies it from the STEO edition EIA cites, so the share can be recomputed (20.3% for the first half of 2025). Shares for other routes and years can be calculated the same way, but are not EIA statements. The 20.3% is our calculation; EIA's own statement is "about 20%".
- **LNG** is given for Malacca, Hormuz, the Suez Canal, Bab el-Mandeb, the Danish Straits, the Dardanelles and the Cape, not for the Panama Canal (EIA's text puts it below 0.3 Bcf/d in fiscal 2025).

## Source and licence

Source: US Energy Information Administration, World Oil Transit Chokepoints, last updated 3 March 2026, https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints (Tables 1-8 and the figure-data spreadsheets linked from it), and US Energy Information Administration, Short-Term Energy Outlook, February 2026, Table 3a, https://www.eia.gov/outlooks/steo/archives/Feb26_base.xlsx. Every file used, with its address and checksum, is listed in `archive/PROVENANCE.md`; `scripts/fetch.mjs` downloads them and `scripts/build.mjs` rebuilds the CSVs from them, checking along the way that totals, parts and the two breakdowns agree.

Licence: public domain. EIA's [Copyrights and Reuse](https://www.eia.gov/about/copyrights_reuse.php) page says: "U.S. government publications are in the public domain and are not subject to copyright protection. You may use and/or distribute any of our data, files, databases, reports, graphs, charts, and other information products that are on our website". Please cite: Source: U.S. Energy Information Administration, World Oil Transit Chokepoints (March 2026). This dataset is a reformatting of EIA's tables and is not an EIA product.
