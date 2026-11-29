// Download the EIA source files into archive/ and record their sha256 in archive/sources.json.
// Plain Node (18+), no dependencies. Run from the dataset root: node scripts/fetch.mjs
// The dataset is a frozen snapshot: re-running this fetches whatever EIA serves today,
// which may be a newer edition (the build checks will then fail until the build is updated).

import { writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname } from "node:path";

const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const XL = "https://www.eia.gov/international/content/analysis/special_topics/World_Oil_Transit_Chokepoints/excel";
const FILES = [
  ["pages/chokepoints.html", "https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints"],
  ["pages/copyright.html", "https://www.eia.gov/about/copyrights_reuse.php"],
  ...["F3", "F5", "F7", "F9", "F11", "F14"].map((f) => [`xlsx/Chokepoints_FY2026_${f}.xlsx`, `${XL}/Chokepoints_FY2026_${f}.xlsx`]),
  ["steo/Feb26_base.xlsx", "https://www.eia.gov/outlooks/steo/archives/Feb26_base.xlsx"],
];

const out = [];
for (const [file, url] of FILES) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  mkdirSync(dirname(`archive/${file}`), { recursive: true });
  writeFileSync(`archive/${file}`, buf);
  out.push({ file, url, bytes: buf.length, sha256: createHash("sha256").update(buf).digest("hex") });
  console.log(file, buf.length);
  await new Promise((r) => setTimeout(r, 1500));
}
writeFileSync("archive/sources.json", JSON.stringify({ retrieved: new Date().toISOString().slice(0, 10), userAgent: UA, files: out }, null, 2) + "\n");
