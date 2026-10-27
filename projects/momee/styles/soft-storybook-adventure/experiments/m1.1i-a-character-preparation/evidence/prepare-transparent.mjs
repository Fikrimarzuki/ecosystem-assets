// M1.1i-A: derives a transparent candidate from the H2-02 original with the existing
// app-momee keying tool (scripts/assets/key.mjs), then checks the result.
//
//   node evidence/prepare-transparent.mjs            write derived/ (refuses to overwrite)
//   node evidence/prepare-transparent.mjs --check    recompute in memory and compare
//
// The original is only read. Its SHA-256 is verified before and after.
// No new keying method is introduced here: the only image operation is keyImage().
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EXPERIMENT = path.resolve(HERE, "..");
const WORKSPACE = path.resolve(EXPERIMENT, "../../../../../../..");
const tool = (name) =>
  import(pathToFileURL(path.join(WORKSPACE, "app-momee/scripts/assets", name)).href);
const { readPng, writePng } = await tool("png.mjs");
const { keyImage } = await tool("key.mjs");
const { keyBackground, enclosedPockets } = await tool("analyze-candidate.mjs");

export const SOURCE = {
  path: "../m1.1h-b-distinct-painted-character-generation/originals/H2-02.png",
  sha256: "5d0fc4212b8ce3f6e5dee5c70e7f72b9ab990c1102ae1b48be3eb29ae55cb506",
};
// Background colour: mean of six clear background patches (see derived JSON). The border
// ring cannot be used because the figure runs off the bottom edge.
export const BACKGROUND = [166, 202, 221];
export const SETTINGS = { tolerance: 24, band: 3, maxResidual: 48, minSpeck: 20 };
const PATCHES = {
  "top-left": [0, 0, 120, 120],
  "top-right": [1002, 0, 120, 120],
  "left-middle": [0, 600, 40, 200],
  "right-middle": [1082, 600, 40, 200],
  "bottom-left": [0, 1250, 120, 150],
  "bottom-right": [1022, 1250, 100, 150],
};
const EYES = [380, 370, 790, 520]; // eye highlights are near-white; excluded from the bluish count

const sha = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");
const sourceFile = path.resolve(EXPERIMENT, SOURCE.path);
const outPng = path.join(EXPERIMENT, "derived/h2-02-transparent-candidate.png");
const outJson = path.join(EXPERIMENT, "derived/h2-02-transparent-candidate.json");

const before = sha(sourceFile);
if (before !== SOURCE.sha256) throw new Error(`Source checksum mismatch: ${before}`);

const img = readPng(sourceFile);
const { width: W, height: H, data: src } = img;

// 1. Background statistics.
const patches = {};
for (const [name, [x, y, w, h]] of Object.entries(PATCHES)) {
  const sum = [0, 0, 0], sq = [0, 0, 0], lo = [255, 255, 255], hi = [0, 0, 0];
  for (let yy = y; yy < y + h; yy++)
    for (let xx = x; xx < x + w; xx++) {
      const o = (yy * W + xx) * 4;
      for (let c = 0; c < 3; c++) {
        const v = src[o + c];
        sum[c] += v; sq[c] += v * v; lo[c] = Math.min(lo[c], v); hi[c] = Math.max(hi[c], v);
      }
    }
  const n = w * h;
  patches[name] = {
    mean: sum.map((v) => Math.round((v / n) * 10) / 10),
    sd: sum.map((v, c) => Math.round(Math.sqrt(sq[c] / n - (v / n) ** 2) * 100) / 100),
    min: lo, max: hi,
  };
}

// 2. Key with the existing tool.
const keyed = keyImage(img, { background: BACKGROUND, ...SETTINGS });
const out = keyed.image.data;

// 3. Checks.
// Distance (Chebyshev, px) from pure background: a flood at tolerance 6.
const pure = keyBackground(img, BACKGROUND, 6);
const dist = new Uint8Array(W * H).fill(255);
let frontier = [];
for (let i = 0; i < W * H; i++) if (pure.mask[i]) { dist[i] = 0; frontier.push(i); }
for (let d = 1; d <= 40 && frontier.length; d++) {
  const next = [];
  for (const i of frontier) {
    const x = i % W, y = (i - x) / W;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy;
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const n = Y * W + X;
        if (dist[n] === 255) { dist[n] = d; next.push(n); }
      }
  }
  frontier = next;
}
const counts = { transparent: 0, partial: 0, opaque: 0 };
const alphaHistogram = new Array(8).fill(0);
let opaqueColourChanged = 0, maxDepth = 0, deeperThan6 = 0, lowAlpha = 0, lowAlphaSaturated = 0;
let bluishVisible = 0, bluishOpaque = 0;
const bbox = [W, H, -1, -1];
for (let i = 0; i < W * H; i++) {
  const o = i * 4, a = out[o + 3], x = i % W, y = (i - x) / W;
  if (a < 255) { maxDepth = Math.max(maxDepth, dist[i]); if (dist[i] > 6) deeperThan6++; }
  if (a === 0) { counts.transparent++; continue; }
  bbox[0] = Math.min(bbox[0], x); bbox[1] = Math.min(bbox[1], y);
  bbox[2] = Math.max(bbox[2], x); bbox[3] = Math.max(bbox[3], y);
  if (a === 255) {
    counts.opaque++;
    if (out[o] !== src[o] || out[o + 1] !== src[o + 1] || out[o + 2] !== src[o + 2]) opaqueColourChanged++;
  } else {
    counts.partial++; alphaHistogram[a >> 5]++;
    if (a < 64) { lowAlpha++; if ([0, 1, 2].some((c) => out[o + c] === 0 || out[o + c] === 255)) lowAlphaSaturated++; }
  }
  // Every colour on the character is strongly warm (blue far below red). A visible pixel
  // whose blue is within 20 of its red still carries background colour.
  const inEyes = x > EYES[0] && x < EYES[2] && y > EYES[1] && y < EYES[3];
  if (!inEyes && out[o + 2] - out[o] > -20) { if (a >= 128) bluishVisible++; if (a === 255) bluishOpaque++; }
}
const pocketsLeft = enclosedPockets(img, keyBackground(img, BACKGROUND, 10).mask, BACKGROUND, 10)
  .filter((p) => {
    // still visible after keying?
    for (let y = p.y[0]; y <= p.y[1]; y++)
      for (let x = p.x[0]; x <= p.x[1]; x++) {
        const o = (y * W + x) * 4;
        if (out[o + 3] >= 128 && Math.abs(src[o] - BACKGROUND[0]) <= 10 && Math.abs(src[o + 1] - BACKGROUND[1]) <= 10 && Math.abs(src[o + 2] - BACKGROUND[2]) <= 10) return true;
      }
    return false;
  });

const report = {
  milestone: "M1.1i-A",
  status: "derived candidate for owner review; not accepted, not production-approved, rights unverified",
  source: { ...SOURCE, size: [W, H], colourType: "RGB, opaque" },
  tool: "app-momee/scripts/assets/key.mjs keyImage() (unchanged)",
  background: { colour: BACKGROUND, patches },
  settings: SETTINGS,
  keyStats: keyed.stats,
  result: {
    size: [W, H],
    figureBoundingBox: { x0: bbox[0], y0: bbox[1], x1: bbox[2], y1: bbox[3] },
    pixels: counts,
    partialAlphaHistogramBy32: alphaHistogram,
  },
  checks: {
    opaquePixelsWhoseColourChanged: opaqueColourChanged,
    deepestNonOpaquePixelFromPureBackgroundPx: maxDepth,
    nonOpaquePixelsDeeperThan6Px: deeperThan6,
    bluishPixelsStillVisible: { alphaAtLeast128: bluishVisible, fullyOpaque: bluishOpaque, rule: "blue - red > -20, eye area excluded" },
    backgroundColouredPocketsStillVisible: pocketsLeft.length,
    alphaBelow64: { pixels: lowAlpha, withAChannelAt0Or255: lowAlphaSaturated },
    alphaForcedTo255: false,
  },
};

if (process.argv.includes("--check")) {
  const saved = JSON.parse(readFileSync(outJson, "utf8"));
  const tmp = path.join(process.env.TMPDIR ?? "/tmp", `m11ia-check-${process.pid}.png`);
  writePng(tmp, keyed.image);
  const same = sha(tmp) === saved.sha256;
  console.log(same ? "derived PNG reproduces byte for byte" : "derived PNG DIFFERS from the recorded checksum");
  if (!same) process.exitCode = 1;
} else {
  if (existsSync(outPng) || existsSync(outJson)) throw new Error("derived files exist; not overwriting");
  writePng(outPng, keyed.image);
  report.sha256 = sha(outPng);
  writeFileSync(outJson, JSON.stringify(report, null, 2) + "\n");
  console.log(JSON.stringify({ keyStats: report.keyStats, result: report.result, checks: report.checks, sha256: report.sha256 }, null, 1));
}
const after = sha(sourceFile);
if (after !== SOURCE.sha256) throw new Error("Source changed during the run");
console.log("source unchanged:", after);
