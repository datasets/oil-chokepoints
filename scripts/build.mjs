// Build the CSVs in data/ from the EIA files in archive/.
// Plain Node (18+), no dependencies. Deterministic: same archive in, same CSVs out.
//
// Sources (see archive/PROVENANCE.md for URLs, retrieval date and sha256):
//   archive/pages/chokepoints.html      EIA, World Oil Transit Chokepoints (last updated 3 March 2026), Tables 1-8
//   archive/xlsx/Chokepoints_FY2026_F*.xlsx  the same report's "figure data" for Figures 3, 5, 7, 9, 11, 14
//                                       (crude oil and condensate by origin and by destination)
//   archive/steo/Feb26_base.xlsx        EIA Short-Term Energy Outlook, February 2026, Table 3a (the STEO edition the
//                                       chokepoints report cites for world supply and consumption)
// Licence: US federal government work, public domain (EIA "Copyrights and Reuse").
//
// Run from the dataset root: node scripts/build.mjs

import { readFileSync, writeFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";

// ---------- helpers ----------
const fail = (m) => { throw new Error(m); };
const decode = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const clean = (s) => decode(s.replace(/<(?!0\.)[^>]*>/g, "")).replace(/\s+/g, " ").trim(); // keeps a raw "<0.1"
const csvCell = (v) => (v == null ? "" : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const writeCsv = (path, header, rows) => writeFileSync(path, [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\n") + "\n");
const near = (a, b, tol) => Math.abs(a - b) <= tol + 1e-9;

// Minimal .xlsx reader: zip central directory + inflate, then sheet XML (cached cell values).
function unzip(buf) {
  let eocd = buf.length - 22;
  while (eocd >= 0 && buf.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  if (eocd < 0) fail("zip: no end of central directory");
  const n = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = new Map();
  for (let i = 0; i < n; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) fail("zip: bad central header");
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20);
    const nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32);
    const off = buf.readUInt32LE(p + 42), name = buf.toString("utf8", p + 46, p + 46 + nl);
    const lnl = buf.readUInt16LE(off + 26), lxl = buf.readUInt16LE(off + 28);
    const data = buf.subarray(off + 30 + lnl + lxl, off + 30 + lnl + lxl + csize);
    files.set(name, () => (method === 0 ? data : method === 8 ? inflateRawSync(data) : fail(`zip: method ${method}`)).toString("utf8"));
    p += 46 + nl + xl + cl;
  }
  return files;
}
function readXlsx(path) {
  const z = unzip(readFileSync(path));
  const get = (n) => (z.get(n) || fail(`${path}: missing ${n}`))();
  const shared = z.has("xl/sharedStrings.xml")
    ? [...get("xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => decode([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join("")))
    : [];
  const rels = new Map([...get("xl/_rels/workbook.xml.rels").matchAll(/<Relationship [^>]*?Id="([^"]+)"[^>]*?Target="([^"]+)"/g)].map((m) => [m[1], m[2]]));
  const rels2 = new Map([...get("xl/_rels/workbook.xml.rels").matchAll(/<Relationship [^>]*?Target="([^"]+)"[^>]*?Id="([^"]+)"/g)].map((m) => [m[2], m[1]]));
  const sheets = new Map();
  for (const m of get("xl/workbook.xml").matchAll(/<sheet [^>]*?name="([^"]+)"[^>]*?r:id="([^"]+)"/g)) {
    const target = (rels.get(m[2]) || rels2.get(m[2])).replace(/^\/?(xl\/)?/, "");
    sheets.set(decode(m[1]), () => {
      const grid = [];
      for (const c of get(`xl/${target}`).matchAll(/<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const [, col, row, attrs, body = ""] = c;
        const t = (attrs.match(/t="([^"]+)"/) || [])[1];
        let v = (body.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
        if (t === "inlineStr") v = decode((body.match(/<t[^>]*>([\s\S]*?)<\/t>/) || [])[1] || "");
        else if (v == null) continue;
        else if (t === "s") v = shared[+v];
        else if (t === "str") v = decode(v);
        else if (t !== "b" && t !== "e") v = Number(v);
        const ci = [...col].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1;
        (grid[+row - 1] ||= [])[ci] = v;
      }
      return grid;
    });
  }
  return { sheet: (name) => (sheets.get(name) || fail(`${path}: no sheet ${name}`))() };
}

// ---------- periods ----------
const PERIODS = {
  "2020": ["calendar_year", "2020-01-01", "2020-12-31"], "2021": ["calendar_year", "2021-01-01", "2021-12-31"],
  "2022": ["calendar_year", "2022-01-01", "2022-12-31"], "2023": ["calendar_year", "2023-01-01", "2023-12-31"],
  "2024": ["calendar_year", "2024-01-01", "2024-12-31"], "1H25": ["first_half", "2025-01-01", "2025-06-30"], "2025": ["calendar_year", "2025-01-01", "2025-12-31"],
};
for (let y = 2020; y <= 2025; y++) PERIODS[`FY ${y}`] = ["fiscal_year", `${y - 1}-10-01`, `${y}-09-30`];
const periodId = (h) => (h === "1H25" ? "2025-H1" : h.startsWith("FY ") ? `FY${h.slice(3)}` : h);

// ---------- 1. Tables 1-8 from the report page ----------
const html = readFileSync("archive/pages/chokepoints.html", "utf8");
if (!/Last Updated: March 3, 2026/.test(clean(html))) fail("report page is not the 3 March 2026 edition");
const tables = [...html.matchAll(/<table[\s\S]*?<\/table>/g)].map((m) => m[0]);
if (tables.length !== 8) fail(`expected 8 tables, found ${tables.length}`);

const ROUTE = (s) => s.replace(/^Total oil flows (through|around) (the )?/, "").replace(/ Strait$/, " Strait").trim();
const flows = []; // [route, period, basis, start, end, product, value, value_note, unit, table]
const table1 = new Map();
tables.forEach((t, ti) => {
  const tn = ti + 1;
  const cap = clean((t.match(/<caption[\s\S]*?<\/caption>/) || [""])[0]) || clean(html.slice(Math.max(0, html.indexOf(t) - 600), html.indexOf(t)));
  if (!cap.includes(`Table ${tn}.`)) fail(`table ${tn}: caption not found`);
  const rows = [...t.matchAll(/<tr[\s\S]*?<\/tr>/g)].map((r) => [...r[0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => clean(c[1])));
  const head = rows.find((r) => r.length === 7 && Object.hasOwn(PERIODS, r[1]));
  if (!head) fail(`table ${tn}: no period header`);
  const periods = head.slice(1);
  let route = null;
  for (const r of rows) {
    if (r.length !== 7 || r === head || !/\d/.test(r.slice(1).join(""))) continue;
    const label = r[0].replace(/\s+/g, " ").trim();
    let product, unit = "million_barrels_per_day", thisRoute;
    if (tn === 1) {
      table1.set(label.replace(/^(Danish Straits)a$/, "$1").replace(/^(Panama Canal)b$/, "$1"), r.slice(1)); // footnote markers a, b
      if (!/^World/.test(label)) continue; // chokepoint rows repeat Tables 2-8; checked below
      thisRoute = label; product = "total_oil";
    } else if (/^LNG flows/.test(label)) {
      thisRoute = label.replace(/^LNG flows (through|around) (the )?/, "").replace(/ \(billion cubic feet per day\)$/, "").replace(/^Strait of Malacca$/, "Strait of Malacca");
      product = "lng"; unit = "billion_cubic_feet_per_day";
      if (!/billion cubic feet per day/.test(label)) fail(`table ${tn}: LNG row without unit: ${label}`);
    } else if (/^Total oil flows/.test(label)) {
      route = thisRoute = ROUTE(label); product = "total_oil";
    } else if (/^Panama Canal total oil$/.test(label)) {
      route = thisRoute = "Panama Canal"; product = "total_oil";
    } else if (/^Panama Canal (south|north)bound flows$/.test(label)) {
      route = thisRoute = label.replace(" flows", ""); product = "total_oil";
    } else if (/^Trans-Panama Pipeline \(calendar year\)$/.test(label)) {
      thisRoute = "Trans-Panama Pipeline"; product = "crude_oil";
    } else {
      thisRoute = route;
      product = { "Crude oil and condensate": "crude_oil_and_condensate", "Crude oil": "crude_oil", "Petroleum products": "petroleum_products", "Refined products": "refined_products" }[label] || fail(`table ${tn}: unknown row ${label}`);
    }
    if (thisRoute === "cape") thisRoute = "Cape of Good Hope";
    r.slice(1).forEach((cell, i) => {
      let p = periods[i];
      // Trans-Panama Pipeline is by calendar year in a table headed by fiscal years
      if (thisRoute === "Trans-Panama Pipeline") p = p.replace("FY ", "");
      const [basis, start, end] = PERIODS[p] || fail(`table ${tn}: period ${p}`);
      let value = cell, note = "";
      if (/^<0\.1$/.test(cell)) { value = ""; note = "less than 0.1"; }
      else if (!/^\d+\.\d$/.test(cell)) fail(`table ${tn} ${label} ${p}: bad value '${cell}'`);
      flows.push([thisRoute, periodId(p), basis, start, end, product, value, note, unit, `Table ${tn}`]);
    });
  }
});
// route names: make them consistent
const RENAME = { "cape": "Cape of Good Hope", "Suez Canal and SUMED pipeline": "Suez Canal and SUMED Pipeline", "Suez Canal": "Suez Canal", "Bab el-Mandeb Strait": "Bab el-Mandeb Strait", "Bosporus Strait": "Bosporus Strait", "Dardanelles Strait": "Dardanelles Strait" };
for (const f of flows) f[0] = RENAME[f[0]] || f[0];

const fv = (route, product, period) => {
  const r = flows.find((f) => f[0] === route && f[5] === product && f[1] === period);
  if (!r) fail(`missing ${route} ${product} ${period}`);
  return r[6] === "" ? null : Number(r[6]);
};
const ROUTES = [...new Set(flows.map((f) => f[0]))];
const expectRoutes = ["World maritime oil trade", "World total oil supply", "Strait of Malacca", "Strait of Hormuz", "Suez Canal and SUMED Pipeline", "Suez Canal", "Bab el-Mandeb Strait", "Danish Straits", "Kiel Canal", "Bosporus Strait", "Dardanelles Strait", "Panama Canal", "Panama Canal southbound", "Panama Canal northbound", "Trans-Panama Pipeline", "Cape of Good Hope"];
if (ROUTES.sort().join("|") !== [...expectRoutes].sort().join("|")) fail(`routes: ${ROUTES.join(", ")}`);
// unique keys
const keys = new Set();
for (const f of flows) { const k = `${f[0]}|${f[1]}|${f[5]}`; if (keys.has(k)) fail(`duplicate ${k}`); keys.add(k); }
// Table 1 chokepoint rows equal the detail tables
const T1 = { "Strait of Malacca": "Strait of Malacca", "Strait of Hormuz": "Strait of Hormuz", "Suez Canal and SUMED Pipeline": "Suez Canal and SUMED Pipeline", "Bab el-Mandeb": "Bab el-Mandeb Strait", "Danish Straits": "Danish Straits", "Turkish Straits (Dardanelles)": "Dardanelles Strait", "Panama Canal": "Panama Canal", "Cape of Good Hope": "Cape of Good Hope" };
for (const [lab, route] of Object.entries(T1)) {
  const vals = table1.get(lab) || fail(`Table 1: no row ${lab}`);
  const det = flows.filter((f) => f[0] === route && f[5] === "total_oil").map((f) => f[6]);
  if (vals.join() !== det.join()) fail(`Table 1 ${lab} ${vals} != detail ${det}`);
}
// components add up to totals within independent rounding (0.1 + half-units)
for (const route of ROUTES) for (const p of new Set(flows.filter((f) => f[0] === route).map((f) => f[1]))) {
  const parts = flows.filter((f) => f[0] === route && f[1] === p && f[8] === "million_barrels_per_day" && f[5] !== "total_oil");
  const tot = flows.find((f) => f[0] === route && f[1] === p && f[5] === "total_oil");
  if (!tot || parts.length < 2) continue;
  const sum = parts.reduce((a, f) => a + (f[6] === "" ? 0.05 : Number(f[6])), 0);
  if (!near(sum, Number(tot[6]), 0.15)) fail(`${route} ${p}: parts ${sum.toFixed(2)} vs total ${tot[6]}`);
  for (const f of parts) if (f[6] !== "" && Number(f[6]) > Number(tot[6])) fail(`${route} ${p}: part above total`);
}
writeCsv("data/chokepoint-flows.csv",
  ["route", "period", "period_basis", "period_start", "period_end", "product", "value", "value_note", "unit", "eia_table"],
  flows);

// ---------- 2. Crude oil by origin and destination (figure data) ----------
const FIGS = [["F3", "Strait of Malacca"], ["F5", "Strait of Hormuz"], ["F7", "Suez Canal and SUMED Pipeline"], ["F9", "Danish Straits"], ["F11", "Dardanelles Strait"], ["F14", "Cape of Good Hope"]];
const od = [];
for (const [fig, route] of FIGS) {
  const wb = readXlsx(`archive/xlsx/Chokepoints_FY2026_${fig}.xlsx`);
  const sums = {};
  for (const [kind, sheet] of [["origin", `CrudeByOrigin_${fig}`], ["destination", `CrudeByDestination_${fig}`]]) {
    const g = wb.sheet(sheet);
    const title = String(g[0]?.[0] || "");
    const expectTitle = { F3: "Strait of Malacca", F5: "Strait of Hormuz", F7: "Suez Canal and SUMED pipeline", F9: "Danish Straits", F11: "Dardanelles Strait", F14: "Cape of Good Hope" }[fig];
    if (!title.includes(`by ${kind}`) || !title.includes(expectTitle) || !/crude oil and condensate/.test(title)) fail(`${fig} ${sheet}: title '${title}'`);
    const hi = g.findIndex((r) => r && r[0] === "million barrels per day");
    if (hi < 0) fail(`${fig} ${sheet}: no unit header`);
    const hdr = g[hi].slice(1, 7).map(String);
    if (hdr.join() !== "2020,2021,2022,2023,2024,1H25") fail(`${fig} ${sheet}: header ${hdr}`);
    sums[kind] = [0, 0, 0, 0, 0, 0];
    for (let i = hi + 1; i < g.length; i++) {
      const r = g[i];
      if (!r || typeof r[0] !== "string" || [1, 2, 3, 4, 5, 6].some((j) => typeof r[j] !== "number")) {
        if (r && typeof r[0] === "string" && /^(Notes|Source|See)/.test(r[0])) break;
        if (r && r[0] != null) fail(`${fig} ${sheet} row ${i + 1}: unexpected ${JSON.stringify(r.slice(0, 7))}`);
        continue;
      }
      hdr.forEach((h, j) => {
        const [basis, start, end] = PERIODS[h];
        const v = r[j + 1];
        if (v < 0) fail(`${fig}: negative`);
        sums[kind][j] += v;
        od.push([route, kind, r[0], periodId(h), basis, start, end, v.toFixed(4), `Figure ${fig.slice(1)}`]);
      });
    }
  }
  // origin and destination split the same total; it matches the rounded table value for crude oil
  for (let j = 0; j < 6; j++) {
    const p = ["2020", "2021", "2022", "2023", "2024", "2025-H1"][j];
    if (!near(sums.origin[j], sums.destination[j], 0.02)) fail(`${route} ${p}: origin ${sums.origin[j]} vs destination ${sums.destination[j]}`);
    const tab = fv(route, "crude_oil_and_condensate", p);
    if (!near(sums.origin[j], tab, 0.1)) fail(`${route} ${p}: figure sum ${sums.origin[j].toFixed(3)} vs table ${tab}`);
  }
}
const odKeys = new Set();
for (const r of od) { const k = `${r[0]}|${r[1]}|${r[2]}|${r[3]}`; if (odKeys.has(k)) fail(`duplicate ${k}`); odKeys.add(k); }
writeCsv("data/crude-by-origin-destination.csv",
  ["route", "breakdown", "country_or_region", "period", "period_basis", "period_start", "period_end", "crude_mbd", "eia_figure"],
  od);

// ---------- 3. World supply and consumption, STEO February 2026 ----------
const steo = readXlsx("archive/steo/Feb26_base.xlsx").sheet("3atab");
if (!/February 2026/.test(String(steo[1]?.[1]))) fail("STEO is not the February 2026 edition");
const yrs = steo[2], mons = steo[3];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const cols = []; let yy = null;
for (let i = 2; i < mons.length; i++) { if (typeof yrs[i] === "number") yy = yrs[i]; if (MON.includes(mons[i])) cols.push([i, yy, MON.indexOf(mons[i]) + 1]); }
const steoRow = (id) => steo.find((r) => r && r[0] === id) || fail(`STEO: no row ${id}`);
const dayAvg = (row, sel) => {
  let num = 0, den = 0;
  for (const [i, y, m] of cols) if (sel(y, m)) { const d = new Date(Date.UTC(y, m, 0)).getUTCDate(); if (typeof row[i] !== "number") fail("STEO: missing month"); num += row[i] * d; den += d; }
  if (!den) fail("STEO: no months");
  return num / den;
};
const prod = steoRow("papr_world"), cons = steoRow("patc_world");
if (!/World total/.test(prod[1]) || !/World total/.test(cons[1])) fail("STEO: row labels");
const world = [];
for (const [p, sel] of [["2022", (y) => y === 2022], ["2023", (y) => y === 2023], ["2024", (y) => y === 2024], ["2025-H1", (y, m) => y === 2025 && m <= 6]]) {
  const h = p === "2025-H1" ? "1H25" : p;
  const [basis, start, end] = PERIODS[h];
  const s = dayAvg(prod, sel), c = dayAvg(cons, sel);
  // the report's Table 1 "World total oil supply" is this STEO series, rounded
  if (s.toFixed(1) !== String(fv("World total oil supply", "total_oil", p))) fail(`STEO supply ${p} ${s} vs Table 1`);
  world.push([p, basis, start, end, s.toFixed(3), c.toFixed(3)]);
}
writeCsv("data/world-liquids-steo-feb2026.csv",
  ["period", "period_basis", "period_start", "period_end", "world_supply_mbd", "world_consumption_mbd"],
  world);

console.log(`chokepoint-flows.csv ${flows.length} rows; crude-by-origin-destination.csv ${od.length} rows; world-liquids-steo-feb2026.csv ${world.length} rows`);
const h = fv("Strait of Hormuz", "total_oil", "2025-H1"), wc = Number(world.at(-1)[5]);
console.log(`Hormuz 1H25 ${h} mb/d = ${(100 * h / wc).toFixed(1)}% of world consumption ${wc}`);
