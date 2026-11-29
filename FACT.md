# Fact check: oil-chokepoints

Claim (README "What stands out"): in the first half of 2025, 20.9 million b/d of oil went through the Strait of Hormuz, 20.3% of world petroleum and other liquids consumption by our calculation, using a day-weighted average of 102.8 million b/d calculated from EIA's February 2026 STEO monthly data; EIA separately describes the share as "about 20%"; 26% of seaborne oil trade (79.8 million b/d); 89% of the 14.7 million b/d of crude and condensate went to Asia and Oceania (the EIA destination groups specified below); China took 5.4 million b/d, more than a third; 11.4 Bcf/d of LNG. Of the routes EIA covers only Malacca carried more oil (23.2 million b/d); Saudi Arabia, the UAE, Iraq and Kuwait supplied 58% of Malacca crude.

Also in README: 264 rows in chokepoint-flows.csv, 636 in crude-by-origin-destination.csv, 4 in world-liquids-steo-feb2026.csv.

Recompute (run in the dataset root):

```sh
node -e 'const fs=require("fs");const rd=f=>fs.readFileSync(f,"utf8").trim().split("\n").slice(1).map(l=>l.split(","));const F=rd("data/chokepoint-flows.csv"),O=rd("data/crude-by-origin-destination.csv"),W=rd("data/world-liquids-steo-feb2026.csv");const f=(r,p,pr)=>+F.find(x=>x[0]==r&&x[1]==p&&x[5]==pr)[6];const od=(r,b,p)=>O.filter(x=>x[0]==r&&x[1]==b&&x[3]==p);const sum=a=>a.reduce((s,x)=>s+ +x[7],0);const pick=(a,n)=>+a.find(x=>x[2]==n)[7];const w=W.find(x=>x[0]=="2025-H1");const h=f("Strait of Hormuz","2025-H1","total_oil"),cons=+w[5],mar=f("World maritime oil trade","2025-H1","total_oil");const hd=od("Strait of Hormuz","destination","2025-H1"),ht=sum(hd),asia=["China","India","South Korea","Japan","other Asia & Oceania"].reduce((s,n)=>s+pick(hd,n),0);const mo=od("Strait of Malacca","origin","2025-H1"),gulf=["Saudi Arabia","United Arab Emirates","Iraq","Kuwait"].reduce((s,n)=>s+pick(mo,n),0);const routes=[...new Set(F.filter(x=>x[1]=="2025-H1"&&x[5]=="total_oil"&&!x[0].startsWith("World")).map(x=>x[0]))].map(r=>[r,f(r,"2025-H1","total_oil")]).sort((a,b)=>b[1]-a[1]);console.log({hormuz_1h25_total_oil:h,world_consumption_1h25_steo_feb2026:cons.toFixed(1),hormuz_share_of_consumption_pct:(100*h/cons).toFixed(1),world_maritime_trade_1h25:mar,hormuz_share_of_maritime_pct:(100*h/mar).toFixed(1),hormuz_crude_table:f("Strait of Hormuz","2025-H1","crude_oil_and_condensate"),hormuz_crude_by_destination_sum:ht.toFixed(2),asia_share_pct:(100*asia/ht).toFixed(1),china_mbd:pick(hd,"China").toFixed(2),china_share_pct:(100*pick(hd,"China")/ht).toFixed(1),hormuz_lng_1h25_bcfd:f("Strait of Hormuz","2025-H1","lng"),routes_by_total_oil_1h25:routes.map(r=>r.join(" ")).join("; "),malacca_gulf4_share_pct:(100*gulf/sum(mo)).toFixed(1),rows:{flows:F.length,od:O.length,world:W.length}})'
```

Output:

```
{
  hormuz_1h25_total_oil: 20.9,
  world_consumption_1h25_steo_feb2026: '102.8',
  hormuz_share_of_consumption_pct: '20.3',
  world_maritime_trade_1h25: 79.8,
  hormuz_share_of_maritime_pct: '26.2',
  hormuz_crude_table: 14.7,
  hormuz_crude_by_destination_sum: '14.75',
  asia_share_pct: '89.2',
  china_mbd: '5.40',
  china_share_pct: '36.6',
  hormuz_lng_1h25_bcfd: 11.4,
  routes_by_total_oil_1h25: 'Strait of Malacca 23.2; Strait of Hormuz 20.9; Cape of Good Hope 9.1; Suez Canal and SUMED Pipeline 4.9; Danish Straits 4.9; Bab el-Mandeb Strait 4.2; Dardanelles Strait 3.7; Bosporus Strait 3.3; Kiel Canal 0.2',
  malacca_gulf4_share_pct: '57.9',
  rows: { flows: 264, od: 636, world: 4 }
}
```

Notes for the checker:

- "Asia" is the sum of EIA's destination groups China, India, South Korea, Japan and "other Asia & Oceania" in Figure 5 (so it includes Oceania); EIA's text says "89% ... went to Asian markets in 1H25" and "China, India, Japan, and South Korea ... a combined 74%".
- The world consumption figure is not printed in the report. It is the day-weighted mean of the monthly `patc_world` values for January-June 2025 in `archive/steo/Feb26_base.xlsx`, sheet `3atab` (EIA's report, endnote 8, cites "Short-Term Energy Outlook, February 2026"). The same method on `papr_world` reproduces Table 1's "World total oil supply" (100.6, 102.6, 103.3, 104.4), and `scripts/build.mjs` fails if it does not.
- Check against the archived page `archive/pages/chokepoints.html`: Table 1 (Hormuz 20.9, world maritime 79.8, Malacca 23.2), Table 3 (Hormuz crude 14.7, LNG 11.4), the Hormuz text ("about 20% of global petroleum liquids consumption", "one-quarter of total global maritime traded oil", "89%", "primarily from Qatar", "about 4.7 million b/d of capacity to bypass the strait") and the Malacca text ("nearly 60%").
- Licence quote: https://www.eia.gov/about/copyrights_reuse.php, section "Public domain and use of EIA content" (archived as `archive/pages/copyright.html`).
- The flows are EIA estimates from Vortexa tanker tracking (commercial data). EIA publishes them as its own analysis without a third-party notice; worth a glance that this does not change the public-domain reading.
