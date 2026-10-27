// M1.1i-A focused checks. Prints a report; writes nothing.
//   node evidence/verify.mjs
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EXPERIMENT = path.resolve(HERE, "..");
const B = path.resolve(EXPERIMENT, "../m1.1h-b-distinct-painted-character-generation");
const WORKSPACE = path.resolve(EXPERIMENT, "../../../../../../..");
const tool = (name) => import(pathToFileURL(path.join(WORKSPACE, "app-momee/scripts/assets", name)).href);
const { readPng } = await tool("png.mjs");
const { compositeOver } = await tool("key.mjs");
const { enclosedGapPixels } = await tool("image.mjs");
const { inspectPng } = await tool("analyze-candidate.mjs");
const sha = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");
let failed = 0;
const check = (name, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`); };

// 1. The original, its siblings and its provenance are byte-identical to the provenance record.
const prov = JSON.parse(readFileSync(path.join(B, "provenance.json"), "utf8"));
for (const g of prov.generations) {
  const ok = sha(path.join(B, g.file)) === g.sha256;
  if (g.id.startsWith("H2-02") || !ok) check(`${g.file} matches provenance.json`, ok, g.sha256.slice(0, 16) + "…");
}
check("all ten originals match provenance.json", prov.generations.every((g) => sha(path.join(B, g.file)) === g.sha256));
const report = JSON.parse(readFileSync(path.join(EXPERIMENT, "derived/h2-02-transparent-candidate.json"), "utf8"));
const src = path.join(B, "originals/H2-02.png");
check("selected source is H2-02, not R1 or R2", report.source.sha256 === prov.generations.find((g) => g.id === "H2-02").sha256 && sha(src) === report.source.sha256);
const meta = inspectPng(src);
check("original keeps its embedded content credentials (caBX chunk)", meta.c2pa.present, `${meta.c2pa.chunkBytes} bytes, ${meta.c2pa.softwareAgentName}`);
check("provenance.json unchanged since this milestone recorded it", sha(path.join(B, "provenance.json")) === "f3a3cc847d519171b01397f75535cd00017495cd7afb1ed759d39101249c18bc");

// 2. The derived file.
const derivedFile = path.join(EXPERIMENT, "derived/h2-02-transparent-candidate.png");
check("derived PNG matches its recorded checksum", sha(derivedFile) === report.sha256);
const o = readPng(src), k = readPng(derivedFile);
const W = o.width, H = o.height;
check("same canvas size as the original", k.width === W && k.height === H, `${W}×${H}`);
// Put the derived image back over the keyed background colour and compare with the original.
const back = compositeOver(k, report.background.colour);
let max = 0, over8 = 0, sum = 0, interiorChanged = 0;
for (let i = 0; i < W * H; i++) {
  const p = i * 4;
  const d = Math.max(Math.abs(back.data[p] - o.data[p]), Math.abs(back.data[p + 1] - o.data[p + 1]), Math.abs(back.data[p + 2] - o.data[p + 2]));
  max = Math.max(max, d); sum += d; if (d > 8) over8++;
  if (k.data[p + 3] === 255 && d > 0) interiorChanged++;
}
check("opaque pixels are identical to the original", interiorChanged === 0);
// Edge pixels may differ by up to the larger of the flood tolerance and the unmix residual limit:
// that difference is the background colour the tool took out. Opaque pixels cannot differ (checked above).
const bound = Math.max(report.settings.tolerance, report.settings.maxResidual);
check("recomposited over the background colour, only edge pixels differ and within the tool's limits", max <= bound, `largest channel difference ${max} (limit ${bound}); mean over the image ${(sum / (W * H)).toFixed(3)}; edge pixels differing by more than 8 levels: ${over8}`);
// Transparency inside the silhouette.
const gaps = enclosedGapPixels(k, 128);
check("enclosed transparent pixels are dry-brush gaps at the edge only", report.checks.deepestNonOpaquePixelFromPureBackgroundPx <= 8, `${gaps} enclosed pixels below alpha 128; deepest non-opaque pixel ${report.checks.deepestNonOpaquePixelFromPureBackgroundPx} px from the background`);
check("no detached paint specks were removed", report.keyStats.specksRemoved === 0);
check("alpha was not forced to 255", report.result.pixels.partial > 0, `${report.result.pixels.partial} partly transparent edge pixels kept`);
console.log(`INFO  background colour still visible: ${report.checks.bluishPixelsStillVisible.alphaAtLeast128} pixels (see review/background-removal.png)`);
console.log(`INFO  derived PNG carries no embedded content credentials; its lineage is derived/h2-02-transparent-candidate.json`);
process.exitCode = failed ? 1 : 0;
console.log(failed ? `${failed} check(s) failed` : "all checks passed");
