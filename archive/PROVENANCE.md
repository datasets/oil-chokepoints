# Provenance

All files retrieved on 2026-11-29 with the User-Agent `datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`, about 1.5 seconds apart (`scripts/fetch.mjs` repeats the download; `sources.json` lists the same files). EIA served every file to this identified User-Agent with HTTP 200; no workaround was used. Publisher: US Energy Information Administration (EIA), US Department of Energy.

Snapshot: the World Oil Transit Chokepoints analysis as it stood on 2026-11-29, "Last Updated: March 3, 2026" (EIA's file names call it FY2026), with data for 2020 to the first half of 2025.

| File | URL | Bytes | sha256 |
|---|---|---|---|
| `pages/chokepoints.html` | https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints | 114725 | `4cc5ac83ba3ff11953af6c27c1c36d989d36f4479ee05b7224689f6d177af1fc` |
| `pages/copyright.html` | https://www.eia.gov/about/copyrights_reuse.php | 53576 | `b1ee998d2ce5b13f7a9f9839a7f07a11c881fa45a8e7adceb1bfe47877851f81` |
| `xlsx/Chokepoints_FY2026_F3.xlsx` | https://www.eia.gov/international/content/analysis/special_topics/World_Oil_Transit_Chokepoints/excel/Chokepoints_FY2026_F3.xlsx | 36427 | `396aeb7a84961a8f43e26a1436728fe817212eb46e9c7cc4da7eafda0000a7a5` |
| `xlsx/Chokepoints_FY2026_F5.xlsx` | https://www.eia.gov/international/content/analysis/special_topics/World_Oil_Transit_Chokepoints/excel/Chokepoints_FY2026_F5.xlsx | 35504 | `b40060ec24a3e9ac4a4878531265ca4949af6af43b4556f36abbc8e43263d0dc` |
| `xlsx/Chokepoints_FY2026_F7.xlsx` | https://www.eia.gov/international/content/analysis/special_topics/World_Oil_Transit_Chokepoints/excel/Chokepoints_FY2026_F7.xlsx | 43524 | `14c40eba563fcb67e501c7305863f69ed5f122f664f1a94edd5727954f3d75b3` |
| `xlsx/Chokepoints_FY2026_F9.xlsx` | https://www.eia.gov/international/content/analysis/special_topics/World_Oil_Transit_Chokepoints/excel/Chokepoints_FY2026_F9.xlsx | 42429 | `c4ff8cf972114f13fb9492e08ea39f7fe896cc0d7af14ef68a7eb134db97fbd4` |
| `xlsx/Chokepoints_FY2026_F11.xlsx` | https://www.eia.gov/international/content/analysis/special_topics/World_Oil_Transit_Chokepoints/excel/Chokepoints_FY2026_F11.xlsx | 35144 | `b345a9703a6357b9ba4ab5ad602121debb5148a88ffdd9fa84ed0791ebfa80a4` |
| `xlsx/Chokepoints_FY2026_F14.xlsx` | https://www.eia.gov/international/content/analysis/special_topics/World_Oil_Transit_Chokepoints/excel/Chokepoints_FY2026_F14.xlsx | 36361 | `4821ff009bc4811097b1541ead189c539924ae8b10802aed3580d72fdad4bf9f` |
| `steo/Feb26_base.xlsx` | https://www.eia.gov/outlooks/steo/archives/Feb26_base.xlsx | 1058803 | `6137d255d2d794a8862b96b5234a33f8a3e52d2633dff546c82e511fb85847d8` |

## What each file is

- `pages/chokepoints.html`: the report page. Tables 1 to 8 are HTML tables in this page; `scripts/build.mjs` reads them directly. Table 7 prints one cell as a raw `<0.1` (Panama Canal southbound crude oil, FY2024) and the others as `&lt;0.1`; both are read as "less than 0.1". The page's "figure data" links point to the six spreadsheets below.
- `xlsx/Chokepoints_FY2026_F3.xlsx` ... `F14.xlsx`: figure data for Figures 3 (Strait of Malacca), 5 (Strait of Hormuz), 7 (Suez Canal and SUMED Pipeline), 9 (Danish Straits), 11 (Dardanelles Strait) and 14 (Cape of Good Hope): crude oil and condensate by origin and by destination, million barrels per day, source "U.S. Energy Information Administration analysis based on Vortexa" (Figures 9, 11 and 14 say "Vortexa").
- `steo/Feb26_base.xlsx`: the archived February 2026 Short-Term Energy Outlook tables (forecast date 5 February 2026). Only sheet `3atab` (Table 3a, World Petroleum and Other Liquid Fuels Production, Consumption, and Inventories), series `papr_world` and `patc_world`, is used. The chokepoints report cites "Short-Term Energy Outlook, February 2026" for world supply (Table 1) and world consumption (endnote 8, the Hormuz share).
- `pages/copyright.html`: EIA's Copyrights and Reuse page (licence).

Not used: EIA's Today in Energy article of 16 June 2025 on Hormuz and its figure data (`/todayinenergy/images/2025.06.16/fig1.xlsx`, `fig3.xlsx`, linked from the report page). Its numbers, to the first quarter of 2025, are an earlier vintage of the same estimates and differ slightly (for example Hormuz total oil in 2024: 20.26 million b/d there, 20.7 in the March 2026 report), so they are left out rather than mixed in. The 2024 and 2017 editions of the report (PDFs linked from the page) are also not used.

## Licence

From EIA's Copyrights and Reuse page, https://www.eia.gov/about/copyrights_reuse.php, section "Public domain and use of EIA content" (quoted verbatim):

> U.S. government publications are in the public domain and are not subject to copyright protection. You may use and/or distribute any of our data, files, databases, reports, graphs, charts, and other information products that are on our website or that you receive through our email distribution service. However, if you use or reproduce any of our information products, you should use an acknowledgment, which includes the publication date, such as: "Source: U.S. Energy Information Administration (Oct 2008)."

The same page says that material contributed or licensed by others (documents, illustrations, photographs) may be protected. The tables and figure data used here are EIA's own analysis, published by EIA as its estimates ("EIA analysis based on Vortexa tanker tracking"); no third-party copyright notice is attached to them. Licence id used: `US-PD`, with the requested acknowledgment in the README.
