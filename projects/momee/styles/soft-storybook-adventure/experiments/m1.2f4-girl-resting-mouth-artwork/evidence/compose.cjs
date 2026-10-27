const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {createRequire} = require('node:module');
const {PNG} = require('pngjs');
process.chdir(path.resolve(__dirname, '..'));
const assets = path.resolve('../../../../../..');
const sharp = createRequire(require.resolve(path.join(assets,'../app-momee/apps/web/node_modules/next/package.json')))('sharp');
const f1 = '../m1.2f1-girl-facial-registration/';
const inputs = {};
function read(file, expected) {
  const bytes = fs.readFileSync(file);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),expected,file);
  inputs[file]=expected;
  return bytes;
}
const registry=JSON.parse(read('../m1.2d3-family-visual-checkpoint/selection.json','7b7f89c3368321f820f32a421595c848a6a70658eb6568b6f2cdd69643df1bd2'));
const selected=registry.characters.Girl.source;
read(path.relative('.',path.resolve(assets,selected.path)),selected.sha256);
const original=PNG.sync.read(read(f1+'neutral/registered.png','d12177246a0de9b5c367fbc00ff3290db6dc34c7934a0eb1e17f231aaba32fc6'));
const blink=PNG.sync.read(read('../m1.2f2-girl-closed-eye-artwork/registered-closed.png','4deeaa173dc9267a25ce3f29205f523601a02e8fd2a2856b125c20d05cf358de'));
const mask=PNG.sync.read(read(f1+'masks/mouth.png','25e1e835f034dc6282a2b6e2d3adaa573e2475fbebd5c16a860a1a98e17699a7'));
const eyes=PNG.sync.read(read(f1+'masks/eyes.png','21abb1d2c86129ce7c5e35faae5d9a2bfb415cfa06fb0cb599c8fa2a8deb90db'));
const geo=JSON.parse(read(f1+'evidence/registration.json','2457d7e9ac3eb821b9b7167bb763b357e67b3f7a7d0dbd9f633c5cf56b1c15c1'));
const {width,height,data}=original;
const index=(x,y)=>4*(y*width+x);
const [l,t,r,b]=geo.mouth.support.rect, w=r-l,h=b-t;
const curve='M 561 564 C 565.4 565.4 571.6 567.0 578.9 566.9 C 591.0 566.8 602.2 563.2 608.7 559.8 Q 611.4 558.6 610.4 560.8 C 604.8 567.0 592.9 570.5 580.4 570.7 C 572.7 570.5 564.8 568.4 561.7 565.9 Q 560.3 564.5 561 564 Z';
const texOffset=34;
const byte=v=>Math.max(0,Math.min(255,Math.round(v)));
async function compose(){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w*4+'" height="'+h*4+'" viewBox="'+[l,t,w,h].join(' ')+'"><rect x="'+l+'" y="'+t+'" width="'+w+'" height="'+h+'"/><path fill="white" d="'+curve+'"/></svg>';
  const stroke=await sharp(Buffer.from(svg)).resize(w,h).blur(.5).greyscale().raw().toBuffer();
  const paint=Buffer.from(data),combined=Buffer.from(blink.data);
  // Keep intact mouth-adjacent skin. Only heal columns containing the old pigment
  // and the antialias fringe immediately surrounding it.
  const spans=[];
  for(let x=l;x<r;x++){
    let top=b,bottom=t;
    for(let xx=x-2;xx<=x+2;xx++)for(let y=t;y<b;y++){
      const q=index(xx,y);
      if(mask.data[q] && data[q+1]<178 && data[q]-data[q+1]>60){
        top=Math.min(top,y); bottom=Math.max(bottom,y);
      }
    }
    spans.push([top-3,bottom+3]);
  }
  for(let x=l;x<r;x++){
    const [upper,lower]=spans[x-l];
    for(let y=upper+1;y<lower;y++){
      const k=index(x,y),permission=mask.data[k]/255;
      if(!permission)continue;
      assert.equal(eyes.data[k],0);
      const mix=(y-upper)/(lower-upper), opacity=stroke[(y-t)*w+x-l]/255;
      const u=Math.max(0,Math.min(1,(x-561)/50));
      // The corner supplies dark terracotta and the center supplies coral.
      const corner=index(Math.round(554+u*3),565);
      const coral=index(Math.round(579+u*13),573);
      const warmth=.16+.19*Math.sin(Math.PI*u);
      for(let c=0;c<3;c++){
        const bias=row=>data[index(x,row)+c]-data[index(x,row+texOffset)+c];
        const skin=data[index(x,y+texOffset)+c]+(1-mix)*bias(upper)+mix*bias(lower);
        const ink=data[corner+c]*(1-warmth)+data[coral+c]*warmth;
        paint[k+c]=byte(data[k+c]+permission*(skin+opacity*(ink-skin)-data[k+c]));
        combined[k+c]=paint[k+c];
      }
    }
  }
  // A designed stroke must never be silently clipped by a working column.
  for(let y=t;y<b;y++)for(let x=l;x<r;x++)if(stroke[(y-t)*w+x-l]>8){
    const [u,v]=spans[x-l]; assert(y>u && y<v && mask.data[index(x,y)]===255);
  }
  const outputs={};
  for(const [file,pixels] of [['registered-resting-mouth.png',paint],['registered-blink-resting-mouth.png',combined]]){
    const bytes=PNG.sync.write({width,height,data:pixels});
    fs.writeFileSync(file,bytes);
    outputs[file]=createHash('sha256').update(bytes).digest('hex');
  }
  fs.writeFileSync('evidence/provenance.json',JSON.stringify({inputs,outputs,curve,skinDonorOffset:[0,texOffset],
    mouthPivot:geo.mouth.centre,method:'Column-wise color-matched local skin transfer, tapered pigment from the original mouth corners and interior, approved F1 mask weights. Closed-eye composition starts from F2.',
    generationCalls:0,prompts:[]},null,2)+'\n');
}
compose().catch(e=>{console.error(e);process.exitCode=1});
