const fs = require('node:fs');
const path = require('node:path');
const { PNG } = require('pngjs');
const { createRequire } = require('node:module');
const base = path.resolve(__dirname, '..');
const assets = path.resolve(base, '../../../../../..');
const sharp = createRequire(require.resolve(path.resolve(assets, '../app-momee/apps/web/node_modules/next/package.json')))('sharp');
const neutral = path.resolve(base, '../m1.2e0-boy-neutral-blink-mask/neutral/registered.png');
const bytes = fs.readFileSync(neutral);
require('node:assert/strict').equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),
  'd67031ad5f02523d8fd173a0d32b67269eb71d9d58aabed22edff291d3cd1e19');
const source = PNG.sync.read(bytes);
const { width, height } = source;
const left = 483, top = 501, w = 136, h = 88;
const range = w * h;
const idx = (x, y) => 4 * (y * width + x);
const original = (x,y,c) => source.data[idx(x,y)+c];
const maskPath = 'M 491 533 C 491 521 500 516 510 518 C 530 523 553 517 570 514 Q 581 512 588 508 C 598 504 609 510 609 525 C 611 547 598 567 577 578 C 558 587 532 584 516 574 C 498 564 490 548 491 533 Z';
const smilePath = 'M 508.2 533.0 C 514.0 537.4 528.6 541.4 542.2 540.7 C 558.3 540.9 574.8 535.8 586.9 527.8 C 589.6 526.2 591.2 524.3 593.0 524.0 C 593.9 525.8 590.6 531.7 586.8 534.8 C 575.5 544.0 558.7 548.5 542.5 547.0 C 530.4 546.8 516.2 543.4 509.9 537.0 Q 507.3 534.1 508.2 533.0 Z';

// Draw the designed pigment footprint at 4×, then give it a short, soft edge.
async function coverage(shape, softness) {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="'+w*4+'" height="'+h*4+'" viewBox="'+[left,top,w,h].join(' ')+'"><rect x="'+left+'" y="'+top+'" width="'+w+'" height="'+h+'" fill="black"/><path d="'+shape+'" fill="white"/></svg>';
  return sharp(Buffer.from(svg)).resize(w,h).blur(softness).greyscale().raw().toBuffer();
}
function reflected(n, span) {
  const s = n % (2*span);
  return s <= span ? s : 2*span-s;
}

(async () => {
  const mask = await coverage(maskPath, 1.15);
  const smile = await coverage(smilePath, 0.55);
  const fullMask = Buffer.alloc(width*height);
  const result = Buffer.from(source.data);
  const donor = new Float64Array(range*3);
  const correction = new Float64Array(range*3);
  const interior = [];

  for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
    const i=y*w+x;
    // The unobstructed bridge between the eyes supplies actual gouache grain.
    const sx=507+reflected(x,65), sy=411+reflected(y,48);
    for(let c=0; c<3; c++) {
      donor[3*i+c]=original(sx,sy,c);
      const boundary = original(left+x,top+y,c);
      correction[3*i+c]=(mask[i] ? [254,200,156][c] : boundary)-donor[3*i+c];
    }
    if(mask[i]) interior.push(i);
    fullMask[(top+y)*width+left+x]=mask[i];
  }
  // Solve a smooth colour offset from the untouched rim; retain the donor's
  // higher-frequency paint variation inside the former tongue and teeth.
  for(let pass=0; pass<4800; pass++) {
    let maxUpdate=0;
    for(const i of interior) for(let c=0;c<3;c++) {
      const j=3*i+c;
      const mean=(correction[j-3]+correction[j+3]+correction[j-3*w]+correction[j+3*w])/4;
      const delta=1.86*(mean-correction[j]);
      correction[j]+=delta;
      maxUpdate=Math.max(maxUpdate,Math.abs(delta));
    }
    if(maxUpdate<0.0002) break;
  }
  for (const i of interior) {
    const x=left+i%w, y=top+Math.floor(i/w);
    const k=idx(x,y), u=Math.max(0,Math.min(1,(x-508)/85));
    // Sample a continuous band of the original terracotta upper lip, staying
    // below the teeth and above the tongue as the head inclines.
    const px=Math.round(502+95*u);
    const py=Math.round(531.5-8*u+3.5*Math.sin(Math.PI*u)+(y-538)*.08);
    const opacity=smile[i]/255;
    for(let c=0; c<3; c++) {
      const skin=donor[3*i+c]+correction[3*i+c];
      const pigment=original(px,py,c);
      const edited=skin+(pigment-skin)*opacity;
      result[k+c]=Math.max(0, Math.min(255, Math.round(source.data[k+c]+mask[i]/255*(edited-source.data[k+c]))));
    }
  }
  const write = (name, bytes) => fs.writeFileSync(path.join(base,name),bytes,{flag:'wx'});
  write('registered-resting-mouth.png',PNG.sync.write({width,height,data:result}));
  write('mouth-edit-mask.png',await sharp(fullMask,{raw:{width,height,channels:1}}).toColourspace('b-w').png().toBuffer());
})().catch(err => { console.error(err); process.exitCode=1; });
