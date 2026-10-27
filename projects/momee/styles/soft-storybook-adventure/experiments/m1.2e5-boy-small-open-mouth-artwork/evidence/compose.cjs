const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createRequire} = require('node:module');
const {PNG} = require('pngjs');
const base = path.resolve(__dirname,'..');
const root = path.resolve(base,'../../../../../..');
const sharp = createRequire(require.resolve(path.resolve(root,'../app-momee/apps/web/node_modules/next/package.json')))('sharp');
const load = f => PNG.sync.read(fs.readFileSync(path.resolve(base,f)));
const rest = load('../m1.2e3-boy-resting-mouth-artwork/registered-resting-mouth.png');
const grin = load('../m1.2e0-boy-neutral-blink-mask/neutral/registered.png');
const closed = load('../m1.2e1-boy-closed-eye-artwork/registered-closed.png');
const mouth = load('../m1.2e3-boy-resting-mouth-artwork/mouth-edit-mask.png');
const eyes = load('../m1.2e0-boy-neutral-blink-mask/masks/combined.png');
const {width,height} = rest;
const at = (x,y) => 4*(y*width+x);
const rgb = Buffer.from(rest.data);
const clamp = n => Math.max(0,Math.min(1,n));
const lerp = (a,b,t) => a+(b-a)*t;
const byte = v => Math.max(0,Math.min(255,Math.round(v)));

// Repair only the short E3 lip stroke. Two clean rows bound each column.
// A strip of E3 skin 17 px lower supplies the uninterrupted local grain.
for(let x=503;x<=598;x++){
  let first=Infinity,last=-Infinity;
  for(let y=519;y<=550;y++){
    // Extend the search two columns past each pigmented tip to catch its faint antialiasing.
    for(let dx=-2;dx<=2;dx++){
      const k=at(x+dx,y);
      if(rest.data[k+1]<190 && mouth.data[k]){first=Math.min(first,y);last=y;}
    }
  }
  if(last<first)continue;
  const upper=first-3,lower=last+3;
  for(let y=upper+1;y<lower;y++){
    const k=at(x,y);
    assert(mouth.data[k]>0);
    const t=(y-upper)/(lower-upper);
    for(let c=0;c<3;c++){
      const bias=row=>rest.data[at(x,row)+c]-rest.data[at(x,row+17)+c];
      const skin=rest.data[at(x,y+17)+c]+lerp(bias(upper),bias(lower),t);
      rgb[k+c]=byte(lerp(rest.data[k+c],skin,mouth.data[k]/255));
    }
  }
}
async function compose(){
  // The shared mouth midline is x=550. The closed stroke at that x spans
  // y=540..546. Open vertically around its midpoint (550,543).
  const left=498,top=513,w=104,h=58;
  const contour='M -37 -9.5 C -36 -13 -32 -12 -27 -11 C -16 -9 -8 -10.1 0 -10.8 C 11 -11.3 20 -11.5 28 -13.4 C 33 -15 36.6 -15.1 37 -12 C 36.6 -5.7 30.2 2.4 22.1 7 C 10 14 -7.2 15.5 -18.5 10.6 C -27.9 6.7 -35.4 -1.3 -37 -7.4 Q -37.4 -8.3 -37 -9.5 Z';
  // Compensate for the asymmetric rotated tips so the painted span centres on x=550.
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="416" height="232" viewBox="498 513 104 58"><rect x="498" y="513" width="104" height="58"/><path transform="translate(551.5 542.5) rotate(-6)" fill="white" d="'+contour+'"/></svg>';
  const coverage=await sharp(Buffer.from(svg)).resize(w,h).blur(.62).greyscale().raw().toBuffer();
  for(let y=top;y<top+h;y++)for(let x=left;x<left+w;x++){
    const k=at(x,y), a=coverage[(y-top)*w+x-left]/255;
    if(!a)continue;
    assert(mouth.data[k]>0);
    const u=clamp((x-513)/74);
    const v=clamp((y-531+(x-550)*.11)/25);
    const upper=at(Math.round(499+10*u),Math.round(531+8*v));
    const coral=at(Math.round(531+39*u),Math.round(550+10*v));
    // Two samples of Boy's own paint model the darker cavity and its warm,
    // rounded lower plane. No extra outline, teeth or tongue silhouette.
    const mid=clamp((v-.28)*1.7);
    const light=.06+.55*mid*mid*(3-2*mid);
    for(let c=0;c<3;c++)rgb[k+c]=byte(lerp(rgb[k+c],lerp(grin.data[upper+c],grin.data[coral+c],light),a*mouth.data[k]/255));
  }
  const combined=Buffer.from(rgb);
  for(let k=0;k<rgb.length;k+=4)if(eyes.data[k]){
    assert.equal(mouth.data[k],0);
    closed.data.copy(combined,k,k,k+4);
  }
  function save(name,data){
    const bytes=PNG.sync.write({width,height,data}),out=path.join(base,name);
    if(fs.existsSync(out))assert.deepEqual(fs.readFileSync(out),bytes);
    else fs.writeFileSync(out,bytes,{flag:'wx'});
  }
  save('registered-small-open.png',rgb);
  save('registered-blink-small-open.png',combined);
}
compose().catch(e=>{console.error(e);process.exitCode=1;});
