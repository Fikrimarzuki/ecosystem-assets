// M1.1i-A: builds the review sheets from the H2-02 original and the derived candidate.
//
//   node evidence/build-review.mjs [--only background|layers|family] [--out <dir>]
//
// Run from the ecosystem-assets repository (it uses that repository's Chromium helper,
// scripts/lib/render.mjs, and app-momee's PNG and resize tools). It reads images and
// writes only review/*.png and evidence/measurements.json inside this experiment.
// Component regions and risk zones are DIAGRAM ANNOTATIONS: colour tests inside
// hand-placed polygons. They are not cut layers and not artwork.
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EXPERIMENT = path.resolve(HERE, "..");
const STYLE = path.resolve(EXPERIMENT, "../..");
const ASSETS = path.resolve(EXPERIMENT, "../../../../../..");
const WORKSPACE = path.resolve(ASSETS, "..");
const tool = (name) => import(pathToFileURL(path.join(WORKSPACE, "app-momee/scripts/assets", name)).href);
const { readPng, writePng, blank } = await tool("png.mjs");
const { crop, resizeArea, resizeBicubic } = await tool("image.mjs");
const { compositeOver } = await tool("key.mjs");
const { pointInPolygon } = await tool("partition.mjs");
const { openBrowser } = await import(pathToFileURL(path.join(ASSETS, "scripts/lib/render.mjs")).href);

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const only = opt("--only");
const outDir = path.resolve(opt("--out") ?? path.join(EXPERIMENT, "review"));

const SOURCE = path.join(STYLE, "experiments/m1.1h-b-distinct-painted-character-generation/originals/H2-02.png");
const SOURCE_SHA = "5d0fc4212b8ce3f6e5dee5c70e7f72b9ab990c1102ae1b48be3eb29ae55cb506";
const DERIVED = path.join(EXPERIMENT, "derived/h2-02-transparent-candidate.png");
const MASTER = path.join(STYLE, "references/momee-soft-storybook-master-reference-v1.png");
const EXPLORATION = path.join(STYLE, "references/mom-art-direction-exploration-v1.png");
const sha = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");
if (sha(SOURCE) !== SOURCE_SHA) throw new Error("H2-02 checksum mismatch");

const tmp = mkdtempSync(path.join(os.tmpdir(), "m11ia-"));
let uriN = 0;
const uri = (img) => {
  const f = path.join(tmp, `${uriN++}.png`);
  writePng(f, img);
  return `data:image/png;base64,${readFileSync(f).toString("base64")}`;
};
const original = readPng(SOURCE);
const keyed = readPng(DERIVED);
const master = readPng(MASTER);
const W = original.width, H = original.height;

// ---------------------------------------------------------------- landmarks (source px)
// Estimates read from gridded enlargements of H2-02, ±4 px.
const LM = { hairTop: 15, chin: 663, waistband: 1247, eyeLine: 455 };
// Measured by connected components on the original (evidence/measurements.json).
const EYE = { width: 113, opening: 63, irisEstimate: 75, gap: 140 };
// Master reference figures (1536×1024), ±3 px. x0,x1 = crop columns; rows are estimates.
const FAMILY = {
  boy: { label: "Boy", x0: 312, x1: 450, top: 149, chin: 265, soles: 398, units: 200 },
  girl: { label: "Girl", x0: 452, x1: 600, top: 163, chin: 270, soles: 398, units: 200 },
  mom: { label: "Mom (master)", x0: 600, x1: 782, top: 30, chin: 137, waistband: 207, soles: 398, units: 290 },
  dad: { label: "Dad", x0: 784, x1: 920, top: 12, chin: 125, soles: 400, units: 290 },
};

// ---------------------------------------------------------------- component map
const COMPONENTS = [
  null,
  { id: "hair-back", tint: [122, 78, 160] },
  { id: "outfit-bottom", tint: [150, 150, 150] },
  { id: "outfit-top", tint: [226, 90, 70] },
  { id: "sleeve-left", tint: [240, 150, 40] },
  { id: "sleeve-right", tint: [240, 150, 40] },
  { id: "neck", tint: [60, 170, 120] },
  { id: "head-skin", tint: [70, 190, 210] },
  { id: "eye-left", tint: [30, 80, 220] },
  { id: "eye-right", tint: [30, 80, 220] },
  { id: "brow", tint: [230, 40, 160] },
  { id: "nose", tint: [20, 130, 60] },
  { id: "mouth", tint: [230, 40, 160] },
  { id: "hair-front", tint: [200, 60, 60] },
];
const C = Object.fromEntries(COMPONENTS.map((c, i) => [c?.id, i]));
const POLY = {
  eyeL: [[384, 452], [386, 424], [402, 404], [440, 391], [478, 392], [506, 412], [512, 458], [503, 494], [472, 506], [432, 502], [398, 482]],
  eyeR: [[626, 440], [630, 412], [652, 396], [700, 390], [742, 398], [764, 416], [768, 452], [754, 482], [734, 500], [700, 506], [660, 501], [634, 474]],
  brow: [[655, 312], [758, 312], [758, 380], [655, 380]],
  nose: [[552, 500], [602, 500], [602, 536], [552, 536]],
  mouth: [[468, 548], [622, 548], [622, 598], [468, 598]],
  trousers: [[330, 1236], [745, 1236], [805, 1402], [285, 1402]],
  neck: [[489, 646], [625, 646], [626, 700], [644, 742], [580, 856], [574, 856], [494, 742], [488, 700]],
  face: [[296, 478], [300, 566], [372, 604], [420, 642], [489, 654], [560, 670], [625, 654], [700, 632], [772, 588], [824, 562], [824, 468], [800, 440], [776, 300], [742, 214], [682, 192], [640, 198], [560, 288], [480, 342], [380, 398], [372, 442]],
  blouse: [[490, 694], [430, 748], [360, 760], [300, 776], [240, 798], [198, 838], [170, 900], [153, 1000], [138, 1100], [111, 1200], [90, 1300], [83, 1402], [962, 1402], [957, 1300], [937, 1200], [917, 1100], [902, 1000], [892, 900], [877, 850], [842, 800], [770, 770], [700, 750], [626, 694]],
  armL: [[245, 800], [262, 880], [300, 1000], [330, 1150], [336, 1250], [300, 1402]],
  armR: [[852, 800], [800, 880], [745, 1000], [735, 1150], [760, 1250], [790, 1402]],
};
const SEAM_Y = 486;
const splitX = (line, y) => {
  for (let i = 0; i < line.length - 1; i++) {
    const [x0, y0] = line[i], [x1, y1] = line[i + 1];
    if (y >= y0 && y <= y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
  }
  return null;
};
function classify() {
  const comp = new Uint8Array(W * H);
  const s = original.data;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x, o = i * 4;
      if (keyed.data[o + 3] < 128) continue;
      const r = s[o], g = s[o + 1], b = s[o + 2];
      const cream = g >= 212;
      const skin = r > 235 && g >= 183 && g < 212;
      const warm = r > 235 && g >= 140 && g < 183; // blush, ear, under-chin shadow (and light hair)
      const dark = r < 205 && g < 112;
      const inP = (p) => pointInPolygon(x, y, p);
      let c = 0;
      if (inP(POLY.eyeL) && (dark || cream)) c = C["eye-left"];
      else if (inP(POLY.eyeR) && (dark || cream)) c = C["eye-right"];
      else if (inP(POLY.brow) && dark) c = C.brow;
      else if (inP(POLY.nose) && r > 225 && g >= 120 && g < 183) c = C.nose;
      else if (inP(POLY.mouth) && r < 235 && g < 135) c = C.mouth;
      else if (inP(POLY.neck) && (warm || (skin && y >= 694))) c = C.neck;
      else if (inP(POLY.face) && (skin || warm)) c = C["head-skin"];
      else if (inP(POLY.trousers) && r > 225 && g >= 175) c = C["outfit-bottom"];
      else if (inP(POLY.blouse) && r >= 150 && b >= 60) {
        const xl = splitX(POLY.armL, y), xr = splitX(POLY.armR, y);
        c = xl !== null && x < xl ? C["sleeve-left"] : xr !== null && x > xr ? C["sleeve-right"] : C["outfit-top"];
      } else c = y < SEAM_Y ? C["hair-front"] : C["hair-back"];
      comp[i] = c;
    }
  return comp;
}

// ---------------------------------------------------------------- page helpers
const CSS = `
  *{box-sizing:border-box} body{margin:0;background:#fbf6ee;color:#3d2a20;font:14px/1.4 system-ui,-apple-system,"Helvetica Neue",sans-serif}
  #sheet{display:inline-block;padding:28px 32px 30px}
  h1{font:600 24px/1.2 Georgia,serif;margin:0 0 4px} .sub{color:#6b5446;margin:0 0 14px;max-width:1500px}
  h2{font:600 15px/1.3 system-ui;margin:22px 0 8px;padding-top:12px;border-top:1px solid #dccdb9}
  .row{display:flex;gap:14px;align-items:flex-start} figure{margin:0} figcaption{font-size:12.5px;color:#5a4336;padding-top:5px;max-width:100%}
  .note{font-size:12.5px;color:#6b5446;max-width:1500px;margin:8px 0 0}
  .px{image-rendering:pixelated} table{border-collapse:collapse;font-size:12.5px} td,th{padding:3px 10px 3px 0;text-align:left;vertical-align:top}
  .chip{display:inline-block;width:11px;height:11px;border-radius:2px;margin-right:6px;vertical-align:-1px}
`;
async function shoot(browser, html, file) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 });
  try {
    await page.setContent(`<!doctype html><meta charset="utf-8"><style>${CSS}</style><div id="sheet">${html}</div>`);
    await page.evaluate(() => Promise.all([...document.images].map((im) => im.decode().catch(() => {}))));
    const box = await page.evaluate(() => { const r = document.getElementById("sheet").getBoundingClientRect(); return { w: Math.ceil(r.width), h: Math.ceil(r.height) }; });
    await page.setViewportSize({ width: box.w, height: box.h });
    writeFileSync(file, await page.screenshot({ clip: { x: 0, y: 0, width: box.w, height: box.h }, type: "png" }));
    console.log("wrote", path.relative(EXPERIMENT, file), `${box.w}×${box.h}`);
  } finally { await page.close(); }
}
const fit = (img, h) => resizeArea(img, Math.round((img.width * h) / img.height), h);

// ---------------------------------------------------------------- 1. background removal
async function backgroundSheet(browser) {
  const BG = { white: [255, 255, 255], cream: [248, 240, 229], grey: [128, 128, 128], dark: [30, 22, 18], magenta: [255, 0, 255], green: [0, 200, 80] };
  const h = 430;
  const bedroomSrc = crop(master, 470, 470, 250, 250);
  const bedroom = resizeBicubic(bedroomSrc, W, Math.round((250 * W) / 250));
  const overBedroom = blank(W, H);
  for (let i = 0; i < W * H; i++) {
    const o = i * 4, a = keyed.data[o + 3] / 255, bo = ((i / W | 0) % bedroom.height * bedroom.width + (i % W)) * 4;
    for (let k = 0; k < 3; k++) overBedroom.data[o + k] = Math.round(keyed.data[o + k] * a + bedroom.data[bo + k] * (1 - a));
    overBedroom.data[o + 3] = 255;
  }
  const alphaView = blank(W, H);
  for (let i = 0; i < W * H; i++) { const a = keyed.data[i * 4 + 3]; alphaView.data.set([a, a, a, 255], i * 4); }
  const full = [
    ["Original H2-02 (untouched)", original],
    ["Derived, over white", compositeOver(keyed, BG.white)],
    ["Over cream #f8f0e5", compositeOver(keyed, BG.cream)],
    ["Over mid grey", compositeOver(keyed, BG.grey)],
    ["Over dark brown", compositeOver(keyed, BG.dark)],
    ["Over magenta (stress test)", compositeOver(keyed, BG.magenta)],
    ["Over an enlarged bedroom crop (display only)", overBedroom],
    ["Alpha only (white = opaque)", alphaView],
  ];
  // Residue map: visible pixels that still carry background colour.
  const residue = compositeOver(keyed, [235, 235, 235]);
  for (let i = 0; i < W * H; i++) { const o = i * 4; const l = Math.round(0.6 * 235 + 0.4 * (0.3 * residue.data[o] + 0.59 * residue.data[o + 1] + 0.11 * residue.data[o + 2])); residue.data.set([l, l, l, 255], o); }
  let residueCount = 0;
  const marks = [];
  for (let i = 0; i < W * H; i++) {
    const o = i * 4, x = i % W, y = (i - x) / W;
    if (keyed.data[o + 3] < 128 || (x > 380 && x < 790 && y > 370 && y < 520)) continue;
    if (keyed.data[o + 2] - keyed.data[o] > -20) { residueCount++; marks.push([x, y]); }
  }
  // Clusters of residue pixels (8-connected).
  const isMark = new Uint8Array(W * H); for (const [x, y] of marks) isMark[y * W + x] = 1;
  const clusters = [];
  for (const [x, y] of marks) {
    if (isMark[y * W + x] !== 1) continue;
    const stack = [[x, y]]; isMark[y * W + x] = 2; let n = 0, x0 = x, x1 = x, y0 = y, y1 = y;
    while (stack.length) {
      const [cx, cy] = stack.pop(); n++; x0 = Math.min(x0, cx); x1 = Math.max(x1, cx); y0 = Math.min(y0, cy); y1 = Math.max(y1, cy);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = cx + dx, Y = cy + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && isMark[Y * W + X] === 1) { isMark[Y * W + X] = 2; stack.push([X, Y]); } }
    }
    clusters.push({ pixels: n, x: [x0, x1], y: [y0, y1] });
  }
  clusters.sort((a, b) => b.pixels - a.pixels);
  for (const [x, y] of marks)
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const X = x + dx, Y = y + dy;
      if (X >= 0 && Y >= 0 && X < W && Y < H) residue.data.set([220, 0, 40, 255], (Y * W + X) * 4);
    }
  const REGIONS = [
    ["Crown, top edge", 470, 2, 90, 90], ["Left hair, dry-brush edge", 62, 548, 90, 90], ["Right hair, lower wave", 990, 590, 90, 90],
    ["Left sleeve meets hair", 140, 1140, 90, 90], ["Right hair, upper edge", 880, 330, 90, 90], ["Hair tip, lower left", 60, 1010, 90, 90],
  ];
  const Z = 3;
  const cropRow = (label, img) => `<tr><th style="width:150px;font-weight:600">${label}</th>${REGIONS.map(([, x, y, w, hh]) => `<td style="padding:0 8px 8px 0"><img class="px" width="${w * Z}" height="${hh * Z}" src="${uri(crop(img, x, y, w, hh))}"></td>`).join("")}</tr>`;
  const html = `
    <h1>M1.1i-A · H2-02 background removal</h1>
    <p class="sub">Derived with the existing <b>app-momee/scripts/assets/key.mjs</b> (flood fill from the border, then edge unmixing): tolerance 24, band 3, max residual 48. The original is untouched. Alpha is whatever the tool computed; nothing is forced to 255. Candidate for owner review.</p>
    <div class="row">${full.map(([label, img]) => `<figure><img width="${Math.round((W * h) / H)}" height="${h}" src="${uri(fit(img, h * 2))}"><figcaption style="width:${Math.round((W * h) / H)}px">${label}</figcaption></figure>`).join("")}</div>
    <h2>Edges at 300% (each source pixel is 3×3, no smoothing)</h2>
    <table><tr><th></th>${REGIONS.map(([l, x, y]) => `<th style="font-weight:500;font-size:12px;width:${90 * Z + 8}px">${l}<br><span style="color:#8a7262">x ${x}, y ${y}</span></th>`).join("")}</tr>
      ${cropRow("Original", original)}${cropRow("Derived over white", compositeOver(keyed, BG.white))}${cropRow("Derived over dark", compositeOver(keyed, BG.dark))}${cropRow("Derived over magenta", compositeOver(keyed, BG.magenta))}</table>
    <h2>Where background colour is still visible</h2>
    <div class="row"><figure><img width="${Math.round((W * 520) / H)}" height="520" src="${uri(fit(residue, 1040))}"><figcaption style="width:${Math.round((W * 520) / H)}px">Red marks (enlarged to 7×7 px so they can be seen): ${residueCount} visible pixels whose blue is within 20 of their red. The eye highlights are excluded.</figcaption></figure>
    <div style="max-width:640px"><p class="note" style="margin-top:0"><b>What the marks are.</b> The gouache edge is dry-brushed: paint skips leave tiny blue gaps inside the hair's edge. The tool clears the gaps, but a one-pixel rim of blended blue-and-brown is left around some of them. All of it lies on the outer silhouette, within 8 px of the background.</p>
    <p class="note"><b>What was not done.</b> No blur, no erosion, no alpha threshold, no forced opacity, no repainting. The ${residueCount} pixels are ${((residueCount / 1088983) * 100).toFixed(2)}% of the figure.</p>
    <p class="note"><b>How it looks.</b> Over white, cream, grey and the bedroom crop no halo is visible at this size. Over dark brown and magenta at 300%, a pale blue-grey speckle shows along the dry-brush edges; the largest single cluster is ${clusters[0].pixels} px. At game size the figure is drawn at about one eighth of this resolution.</p></div></div>`;
  await shoot(browser, html, path.join(outDir, "background-removal.png"));
  return { residueCount, residueClusters: clusters.length, largestResidueClusters: clusters.slice(0, 5), figurePixels: 1088983 };
}

// ---------------------------------------------------------------- 2. layer separation
async function layerSheet(browser, comp) {
  const tinted = blank(W, H), faded = blank(W, H);
  const area = new Array(COMPONENTS.length).fill(0);
  for (let i = 0; i < W * H; i++) {
    const o = i * 4, c = comp[i];
    const s = original.data, a = keyed.data[o + 3] / 255;
    const grey = 0.3 * s[o] + 0.59 * s[o + 1] + 0.11 * s[o + 2];
    if (!c) { tinted.data.set([251, 246, 238, 255], o); faded.data.set([251, 246, 238, 255], o); continue; }
    area[c]++;
    const t = COMPONENTS[c].tint;
    const base = 0.35 * 255 + 0.65 * grey;
    for (let k = 0; k < 3; k++) {
      tinted.data[o + k] = Math.round((0.45 * base + 0.55 * t[k]) * a + 251 * (1 - a));
      faded.data[o + k] = Math.round((0.55 * s[o + k] + 0.45 * 251) * a + [251, 246, 238][k] * (1 - a));
    }
    tinted.data[o + 3] = 255; faded.data[o + 3] = 255;
  }
  // component boundaries
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, c = comp[i];
    if (c && (comp[i + 1] !== c || comp[i + W] !== c) && comp[i + 1] && comp[i + W]) {
      for (const j of [i, i + 1, i + W]) tinted.data.set([255, 255, 255, 255], j * 4);
    }
  }
  const S = 0.62, IW = Math.round(W * S), IH = Math.round(H * S), GL = 215, GR = 225;
  const px = (v) => Math.round(v * S);
  const CLASS = { E: ["#1f8a4c", "Extractable"], R: ["#d98a00", "Requires reconstruction"], N: ["#c8261b", "Requires new illustration"], U: ["#6b6b6b", "Unsuitable for independent animation"] };
  const badge = (k) => `<tspan fill="${CLASS[k][0]}" font-weight="700">${k}</tspan>`;
  // [label, classes, target x, target y, side, label row]
  const LABELS = [
    ["hair-front", "E·R", 300, 250, "L", 150], ["eye (viewer's left)", "E·N", 440, 455, "L", 300], ["head-skin, ears, blush", "E·R", 420, 600, "L", 420],
    ["hair-back", "E·R", 120, 800, "L", 560], ["arm / sleeve", "U·N", 190, 1100, "L", 700], ["outfit-bottom", "E", 440, 1340, "L", 820],
    ["brow (one visible)", "E·N", 720, 345, "R", 190], ["eye (viewer's right)", "E·N", 705, 455, "R", 275], ["nose", "U", 560, 510, "R", 345],
    ["mouth", "E·N", 600, 572, "R", 410], ["neck", "E·R", 560, 770, "R", 500], ["outfit-top (torso, collar)", "E", 640, 1000, "R", 620],
    ["arm / sleeve", "U·N", 900, 1150, "R", 720], ["hair-back", "E·R", 1000, 800, "R", 560],
  ];
  const labelSvg = LABELS.map(([t, cls, x, y, side, row]) => {
    const lx = side === "L" ? GL - 10 : GL + IW + 10, tx = GL + px(x), ty = px(y);
    const anchor = side === "L" ? "end" : "start";
    return `<line x1="${lx}" y1="${row}" x2="${tx}" y2="${ty}" stroke="#2a1c14" stroke-width="1.1"/><circle cx="${tx}" cy="${ty}" r="3.5" fill="#2a1c14" stroke="#fff" stroke-width="1"/>
      <text x="${side === "L" ? lx - 4 : lx + 4}" y="${row - 2}" text-anchor="${anchor}" font-size="13.5" font-weight="600" fill="#2a1c14">${t}</text>
      <text x="${side === "L" ? lx - 4 : lx + 4}" y="${row + 14}" text-anchor="${anchor}" font-size="12.5">${cls.split("·").map(badge).join('<tspan fill="#8a7262"> + </tspan>')}</text>`;
  }).join("");
  const seam = `<line x1="${GL + px(36)}" y1="${px(SEAM_Y)}" x2="${GL + px(300)}" y2="${px(SEAM_Y)}" stroke="#fff" stroke-width="2.2" stroke-dasharray="7 5"/><line x1="${GL + px(815)}" y1="${px(SEAM_Y)}" x2="${GL + px(1080)}" y2="${px(SEAM_Y)}" stroke="#fff" stroke-width="2.2" stroke-dasharray="7 5"/>
    <text x="${GL + px(840)}" y="${px(SEAM_Y) - 7}" font-size="11.5" fill="#fff" font-weight="600">proposed seam</text>`;
  const armLines = [POLY.armL, POLY.armR].map((l) => `<polyline points="${l.map(([x, y]) => `${GL + px(x)},${px(y)}`).join(" ")}" fill="none" stroke="#fff" stroke-width="2.2" stroke-dasharray="7 5"/>`).join("");

  // Risk zones. kind: N = new illustration, R = reconstruction. Approximate annotation shapes.
  const ZONES = [
    [1, "N", [[372, 445], [385, 396], [480, 344], [560, 290], [640, 200], [690, 194], [650, 150], [540, 150], [440, 200], [370, 290], [330, 380]], 470, 268],
    [2, "R", POLY.eyeL, 448, 452], [2, "R", POLY.eyeR, 698, 452],
    [3, "R", [[492, 600], [622, 600], [622, 664], [560, 676], [492, 664]], 557, 634],
    [4, "R", [[176, 900], [205, 840], [245, 800], [380, 764], [492, 700], [492, 770], [400, 812], [290, 850], [250, 950], [232, 1150], [150, 1150], [160, 1000]], 300, 820],
    [4, "R", [[888, 900], [870, 845], [838, 800], [740, 768], [624, 700], [624, 770], [716, 812], [800, 850], [826, 950], [832, 1150], [912, 1150], [900, 1000]], 800, 820],
    [5, "R", [[150, 470], [300, 470], [300, 520], [120, 520]], 215, 496], [5, "R", [[815, 470], [945, 470], [960, 520], [815, 520]], 885, 496],
    [6, "N", [[232, 880], [262, 880], [300, 1000], [330, 1150], [336, 1250], [296, 1250], [290, 1150], [262, 1000]], 290, 1070],
    [6, "N", [[820, 880], [790, 880], [745, 1000], [735, 1150], [760, 1250], [800, 1250], [775, 1150], [785, 1000]], 772, 1070],
    [7, "N", [[84, 1345], [960, 1345], [960, 1402], [84, 1402]], 520, 1374],
    [8, "R", [[468, 548], [622, 548], [622, 598], [468, 598]], 545, 574],
  ];
  const zoneColour = { N: "#c8261b", R: "#d98a00" };
  const zoneSvg = ZONES.map(([n, kind, poly, cx, cy]) => `<polygon points="${poly.map(([x, y]) => `${px(x)},${px(y)}`).join(" ")}" fill="url(#h${kind})" stroke="${zoneColour[kind]}" stroke-width="2"/>
    <circle cx="${px(cx)}" cy="${px(cy)}" r="11" fill="${zoneColour[kind]}" stroke="#fff" stroke-width="1.5"/><text x="${px(cx)}" y="${px(cy) + 4.5}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${n}</text>`).join("");
  const RISKS = [
    [1, "N", "Forehead, left brow and skull under the fringe and crown", "Never painted. The warm band along the fringe is a shadow baked onto the skin. Keep hair-front rigid with the head so this is never exposed."],
    [2, "R", "Skin behind each eye", "Needed the moment an eye closes. Flat skin with paper grain; each closed or half-closed frame should carry its own lid skin."],
    [3, "R", "Neck under the chin", "The neck stops at the chin line. Any head bob or tilt needs it to continue upward by roughly 40–60 px."],
    [4, "R", "Hair behind the shoulders, sleeves and neck", "The hair is cut exactly at the blouse edge. If hair or head moves, a gap opens beside the sleeves unless the dark mass continues underneath."],
    [5, "R", "Seam between front and back hair", "One painted mass has to be cut where it passes from in front of the face to behind the body. Back hair needs a hidden overlap under the seam."],
    [6, "N", "Torso side behind each arm", "Arm and torso are divided by a painted shadow, not by separate shapes. No blouse exists behind the sleeves and there is no shoulder cap."],
    [7, "N", "Everything below the canvas edge", "Forearms and trousers are cut by the image border. Hands, hips, legs and feet were never drawn."],
    [8, "R", "Skin behind the mouth", "Needed for open-mouth shapes; small and flat."],
  ];
  const html = `
    <h1>M1.1i-A · H2-02 proposed layers and hidden artwork</h1>
    <p class="sub">A proposal diagram on a copy of H2-02. Nothing was cut into layers. Tinted regions come from colour tests inside hand-placed outlines and are accurate to a few pixels; hatched zones are approximate annotation shapes, not artwork.</p>
    <div class="row" style="gap:36px">
      <figure><div style="font-weight:600;margin-bottom:6px">A · Proposed components</div>
        <div style="position:relative;width:${GL + IW + GR}px;height:${IH}px">
          <img style="position:absolute;left:${GL}px;top:0" width="${IW}" height="${IH}" src="${uri(resizeArea(tinted, IW * 2, IH * 2))}">
          <svg width="${GL + IW + GR}" height="${IH}" style="position:absolute;left:0;top:0;font-family:system-ui">${seam}${armLines}${labelSvg}</svg></div>
        <figcaption>${Object.entries(CLASS).map(([k, [c, t]]) => `<span style="margin-right:16px"><b style="color:${c}">${k}</b> ${t}</span>`).join("")}<br>The first letter is the visible artwork as it stands; the second is what animation would additionally need. Dashed white lines are proposed cuts through continuous paint.</figcaption></figure>
      <figure><div style="font-weight:600;margin-bottom:6px">B · Hidden artwork and occlusion risks</div>
        <div style="position:relative;width:${IW}px;height:${IH}px">
          <img style="position:absolute;left:0;top:0" width="${IW}" height="${IH}" src="${uri(resizeArea(faded, IW * 2, IH * 2))}">
          <svg width="${IW}" height="${IH}" style="position:absolute;left:0;top:0;font-family:system-ui"><defs>
            <pattern id="hN" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="rgba(200,38,27,.16)"/><line x1="0" y1="0" x2="0" y2="9" stroke="#c8261b" stroke-width="3"/></pattern>
            <pattern id="hR" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="9" height="9" fill="rgba(217,138,0,.16)"/><line x1="0" y1="0" x2="0" y2="9" stroke="#d98a00" stroke-width="3"/></pattern></defs>${zoneSvg}</svg></div>
        <figcaption><span class="chip" style="background:#d98a00"></span>reconstruction: extend or patch existing flat paint &nbsp; <span class="chip" style="background:#c8261b"></span>new illustration: nothing to extend from</figcaption></figure>
      <div style="width:400px;padding-top:26px"><table>${RISKS.map(([n, k, t, d]) => `<tr><td><span style="display:inline-block;width:22px;height:22px;border-radius:11px;background:${zoneColour[k]};color:#fff;font-weight:700;text-align:center;line-height:22px">${n}</span></td><td style="padding-bottom:9px"><b>${t}</b><br><span style="color:#5a4336">${d}</span></td></tr>`).join("")}</table></div>
    </div>`;
  await shoot(browser, html, path.join(outDir, "layer-separation.png"));
  return Object.fromEntries(COMPONENTS.slice(1).map((c, i) => [c.id, area[i + 1]]));
}

// ---------------------------------------------------------------- 3. family comparison
async function familySheet(browser, comp) {
  const PANEL = [253, 244, 233];
  const fig = (f, scale) => {
    const c = crop(master, f.x0, f.top - 4, f.x1 - f.x0, f.soles - f.top + 12);
    return { img: scale >= 1 ? resizeBicubic(c, Math.round(c.width * scale), Math.round(c.height * scale)) : resizeArea(c, Math.round(c.width * scale), Math.round(c.height * scale)), pad: Math.round(8 * scale) };
  };
  const momFig = crop(keyed, 0, 0, W, H);
  const cw = LM.waistband - LM.hairTop; // crown to waistband, source px
  const mm = FAMILY.mom, share = (mm.waistband - mm.top) / (mm.soles - mm.top);
  const h2Scaled = (crownToWaistPx) => { const k = crownToWaistPx / cw; return { img: resizeArea(momFig, Math.round(W * k), Math.round(H * k)), k }; };

  // A. Master scale ×2.
  const SA = 2, floorA = 20 + Math.round((FAMILY.dad.soles - FAMILY.dad.top) * SA) + 10;
  const placed = [];
  let x = 96;
  const place = (key) => { const f = FAMILY[key], g = fig(f, SA); const top = floorA - Math.round((f.soles - f.top) * SA) - Math.round(4 * SA); placed.push(`<img style="position:absolute;left:${x}px;top:${top}px" width="${g.img.width}" height="${g.img.height}" src="${uri(g.img)}"><div style="position:absolute;left:${x}px;top:${floorA + 26}px;width:${g.img.width}px;text-align:center;font-weight:600">${f.label}</div>`); x += g.img.width + 14; };
  place("boy"); place("girl"); place("mom");
  const momH = (mm.soles - mm.top) * SA, h2 = h2Scaled((mm.waistband - mm.top) * SA);
  const h2Top = floorA - momH - Math.round(LM.hairTop * h2.k), h2Left = x + 6;
  const waistY = floorA - momH + (mm.waistband - mm.top) * SA, canvasBottom = h2Top + h2.img.height;
  placed.push(`<img style="position:absolute;left:${h2Left}px;top:${Math.round(h2Top)}px" width="${h2.img.width}" height="${h2.img.height}" src="${uri(h2.img)}">
    <div style="position:absolute;left:${h2Left + h2.img.width * 0.27}px;top:${canvasBottom}px;width:${h2.img.width * 0.46}px;height:${floorA - canvasBottom}px;border:2px dashed #b9a48f;border-top:none;display:flex;align-items:center;justify-content:center;text-align:center;color:#8a7262;font-size:12.5px;padding:8px">not drawn<br>hips, legs and feet do not exist</div>
    <div style="position:absolute;left:${h2Left}px;top:${floorA + 26}px;width:${h2.img.width}px;text-align:center;font-weight:600">Mom H2-02 (waist-up)</div>`);
  x = h2Left + h2.img.width + 20;
  place("dad");
  const widthA = x + 10;
  const guide = (y, t) => `<div style="position:absolute;left:0;top:${Math.round(y)}px;width:${widthA}px;border-top:1px dashed #c9b7a3"></div><div style="position:absolute;left:6px;top:${Math.round(y) - 17}px;font-size:11.5px;color:#8a7262">${t}</div>`;
  const panelA = `<div style="position:relative;width:${widthA}px;height:${floorA + 56}px;background:rgb(${PANEL})">${guide(floorA, "floor")}${guide(floorA - momH, "Mom crown")}${guide(waistY, "Mom waistband")}${placed.join("")}</div>`;

  // B. Gameplay sizes (CSS px, drawn 1:1).
  const VIEWS = [["Desktop 1280×744", 1.03], ["Phone portrait 390×788", 0.88], ["Phone landscape with dialogue", 0.66]];
  const panelB = VIEWS.map(([label, zoom]) => {
    const boy = FAMILY.boy, bs = (boy.units * zoom) / (boy.soles - boy.top), bg = fig(boy, bs);
    const momFull = 290 * zoom, m = h2Scaled(momFull * share), floor = Math.round(momFull) + 26, wBox = bg.img.width + m.img.width + 46;
    const mTop = floor - momFull - LM.hairTop * m.k;
    const two = (bgc, txt) => `<div style="position:relative;width:${wBox}px;height:${floor + 12}px;background:${bgc};overflow:hidden">
        <div style="position:absolute;left:0;top:${floor}px;width:100%;border-top:1px solid ${txt}"></div>
        <img style="position:absolute;left:12px;top:${Math.round(floor - (boy.soles - boy.top) * bs - 4 * bs)}px" width="${bg.img.width}" height="${bg.img.height}" src="${uri(bg.img)}">
        <img style="position:absolute;left:${bg.img.width + 30}px;top:${Math.round(mTop)}px" width="${m.img.width}" height="${m.img.height}" src="${uri(m.img)}"></div>`;
    return `<figure>${two("rgb(253,244,233)", "#c9b7a3")}<figcaption style="width:${wBox}px"><b>${label}</b><br>zoom ${zoom}: Mom ${Math.round(momFull)} px tall if complete, head ${Math.round((LM.chin - LM.hairTop) * m.k)} px, eye ${Math.round(EYE.width * m.k)} px wide</figcaption></figure>`;
  }).join("");

  // C. Heads at one head height.
  const HH = 210;
  const head = (img, x0, y0, w, hgt, label, note) => { const c = crop(img, x0, y0, w, hgt), k = HH / hgt; const r = k >= 1 ? resizeBicubic(c, Math.round(w * k), HH) : resizeArea(c, Math.round(w * k), HH); return `<figure><img width="${r.width}" height="${r.height}" src="${uri(r)}"><figcaption style="width:${Math.max(r.width, 120)}px"><b>${label}</b><br>${note}</figcaption></figure>`; };
  const exploration = readPng(EXPLORATION);
  const hf = (f, padX = 0) => [f.x0 - padX, f.top - 3, f.x1 - f.x0 + 2 * padX, f.chin - f.top + 8];
  const h2HeadBox = [150, 0, 830, LM.chin + 30 - 0];
  const panelC = [
    head(master, ...hf(FAMILY.boy), "Boy, master", `${FAMILY.boy.chin - FAMILY.boy.top} px in the source`),
    head(master, ...hf(FAMILY.girl), "Girl, master", `${FAMILY.girl.chin - FAMILY.girl.top} px in the source`),
    head(master, 628, 27, 124, 118, "Mom, master", `${mm.chin - mm.top} px in the source`),
    head(exploration, 541, 191, 294, 300, "Mom, Candidate B", "art-direction sheet"),
    head(compositeOver(keyed, PANEL), ...h2HeadBox, "Mom, H2-02", `${LM.chin - LM.hairTop} px in the source`),
    head(master, ...hf(FAMILY.dad), "Dad, master", `${FAMILY.dad.chin - FAMILY.dad.top} px in the source`),
  ].join("");

  const html = `
    <h1>M1.1i-A · H2-02 beside the family references</h1>
    <p class="sub"><b>A visual comparison, not a verified full-body scale test.</b> H2-02 is a waist-up picture. The other figures are the only family references that exist: small, outlined, soft-shaded drawings on the master reference sheet, enlarged here. No Boy, Girl or Dad exists in the Shape-first Gouache style.</p>
    <h2 style="border-top:none;padding-top:0;margin-top:0">A · Height relationship, from the master reference (figures enlarged ×2)</h2>
    ${panelA}
    <p class="note">H2-02 is scaled so her crown-to-waistband height equals the master Mom's (${Math.round(share * 100)}% of her standing height, an estimate of ±3 px on a ${mm.soles - mm.top} px figure) and placed with the waistband at the same level. Everything below her picture's edge is an empty guide, not artwork. The master crops are unmodified, so a fragment of the Girl shows at the left edge of Mom's.</p>
    <h2>B · At gameplay size (true CSS pixels; Boy 200 world units, Mom 290)</h2>
    <div class="row" style="align-items:flex-end;gap:28px">${panelB}</div>
    <p class="note">The Boy is the master drawing reduced to game size. Mom's size assumes the master's ${Math.round(share * 100)}% crown-to-waistband share. On a high-density screen the same sizes are drawn with up to twice as many device pixels.</p>
    <h2>C · Heads at one head height (hair top to chin)</h2>
    <div class="row" style="align-items:flex-end">${panelC}</div>
    <p class="note">The master heads are about 110 px tall in the source and are enlarged about twice here, so they are soft. Compare shapes and proportions, not finish.</p>`;
  await shoot(browser, html, path.join(outDir, "family-comparison.png"));

  // Measurements from the component map (Measured) and landmarks (Estimates).
  const rowExtent = (pred, y) => { let a = -1, b = -1; for (let xx = 0; xx < W; xx++) if (pred(comp[y * W + xx])) { if (a < 0) a = xx; b = xx; } return a < 0 ? null : [a, b]; };
  const isBody = (c) => c === C["outfit-top"] || c === C["sleeve-left"] || c === C["sleeve-right"];
  const isFace = (c) => [C["head-skin"], C["eye-left"], C["eye-right"], C.brow, C.nose, C.mouth].includes(c);
  let shoulder = 0; for (let y = 800; y <= 900; y++) { const e = rowExtent(isBody, y); if (e) shoulder = Math.max(shoulder, e[1] - e[0] + 1); }
  const faceRow = (y) => { let a = -1, b = -1; for (let xx = 372; xx <= 800; xx++) if (isFace(comp[y * W + xx])) { if (a < 0) a = xx; b = xx; } return [a, b]; };
  const faceAtEyes = faceRow(LM.eyeLine); let faceWidest = 0; for (let y = 440; y <= 600; y++) { const e = faceRow(y); faceWidest = Math.max(faceWidest, e[1] - e[0] + 1); }
  let hairWidest = 0; for (let y = 0; y < H; y++) { const e = rowExtent((c) => c > 0, y); if (e) hairWidest = Math.max(hairWidest, e[1] - e[0] + 1); }
  const neckRow = rowExtent((c) => c === C.neck, 690);
  const headPx = LM.chin - LM.hairTop, faceW = faceAtEyes[1] - faceAtEyes[0] + 1;
  const r2 = (v) => Math.round(v * 100) / 100;
  const fam = Object.fromEntries(Object.entries(FAMILY).map(([k, f]) => [k, { heightPx: f.soles - f.top, headPx: f.chin - f.top, headsTall: r2((f.soles - f.top) / (f.chin - f.top)) }]));
  return {
    labels: { Measured: "printed from the component map", Estimate: "landmark rows read by eye from gridded enlargements, ±4 px on H2-02 and ±3 px on the master" },
    h2_02: {
      landmarksEstimate: LM, headHeightPx: headPx, crownToWaistbandPx: cw, crownToWaistbandInHeads: r2(cw / headPx),
      faceWidthAtEyeLinePx: faceW, faceWidestPx: faceWidest, faceWidthOverHeadHeight: r2(faceW / headPx),
      shoulderWidthPx: shoulder, shoulderOverFaceWidth: r2(shoulder / faceW),
      neckWidthPx: neckRow ? neckRow[1] - neckRow[0] + 1 : null, neckOverFaceWidth: neckRow ? r2((neckRow[1] - neckRow[0] + 1) / faceW) : null,
      widestSilhouettePx: hairWidest, widestOverFaceWidth: r2(hairWidest / faceW),
      eye: { widthPx: EYE.width, visibleOpeningHeightPx: EYE.opening, irisWidthPxEstimate: EYE.irisEstimate, gapBetweenEyesPx: EYE.gap, widthOverFaceWidth: r2(EYE.width / faceW), openingOverWidth: r2(EYE.opening / EYE.width), irisOverWidthEstimate: r2(EYE.irisEstimate / EYE.width), gapOverWidth: r2(EYE.gap / EYE.width), eyeLineShareOfCrownToChin: r2((LM.eyeLine - LM.hairTop) / headPx) },
      sourcePxPerWorldUnitIfMasterShare: r2(cw / (290 * share)),
    },
    masterFamilyEstimate: { ...fam, momCrownToWaistbandShare: r2(share), momCrownToWaistbandInHeads: r2((mm.waistband - mm.top) / (mm.chin - mm.top)), momOverBoy: r2(fam.mom.heightPx / fam.boy.heightPx), momOverGirl: r2(fam.mom.heightPx / fam.girl.heightPx), dadOverMom: r2(fam.dad.heightPx / fam.mom.heightPx) },
    impliedFullBody: {
      ifLegsFollowMasterShare: { headsTall: r2(cw / share / headPx) },
      ifHeightHeldAt3_5Heads: { crownToWaistbandShare: r2(cw / headPx / 3.5) },
    },
  };
}

const browser = await openBrowser();
try {
  const comp = classify();
  const out = {};
  if (!only || only === "background") out.background = await backgroundSheet(browser);
  if (!only || only === "layers") out.componentAreasPx = await layerSheet(browser, comp);
  if (!only || only === "family") out.proportions = await familySheet(browser, comp);
  if (!only) writeFileSync(path.join(EXPERIMENT, "evidence/measurements.json"), JSON.stringify(out, null, 2) + "\n");
  else console.log(JSON.stringify(out, null, 1));
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
if (sha(SOURCE) !== SOURCE_SHA) throw new Error("H2-02 changed during the run");
console.log("source unchanged");
