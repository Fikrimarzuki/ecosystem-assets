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
// Rounded lower plane; the viewer-right corner sits slightly higher.
const curve='M 566.0 565.0 C 566.6 562.6 570.8 561.4 575.2 561.5 C 580.8 561.5 585.8 560.2 590.1 560.2 C 595.5 560.0 599.7 560.8 603.3 560.4 C 606.3 560.3 606.2 562.6 604.7 565.5 C 601.5 571.8 596.2 577.7 586.4 578.1 C 577.2 578.3 570.8 575.3 567.4 570.1 C 566.3 568.3 565.6 566.6 566.0 565.0 Z';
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
      const mix=(y-upper)/(lower-upper);
      for(let c=0;c<3;c++){
        const bias=row=>data[index(x,row)+c]-data[index(x,row+texOffset)+c];
        const skin=data[index(x,y+texOffset)+c]+(1-mix)*bias(upper)+mix*bias(lower);
        paint[k+c]=byte(data[k+c]+permission*(skin-data[k+c]));
        combined[k+c]=paint[k+c];
      }
    }
  }
  // Lay the opening over the healed surface. Sample Girl's own dark corner
  // and interior. The off-center, soft lower wash keeps the brushwork quiet.
  const unit=n=>Math.max(0,Math.min(1,n));
  for(let y=t;y<b;y++)for(let x=l;x<r;x++){
    const opacity=stroke[(y-t)*w+x-l]/255;
    if(!opacity)continue;
    const k=index(x,y);
    assert.equal(mask.data[k],255);
    assert.equal(eyes.data[k],0);
    const along=unit((x-566)/40), depth=unit((y-561+(x-586)*.055)/17);
    const corner=index(Math.round(554+along*4),Math.round(564+depth*2));
    const interior=index(Math.round(577+along*18),Math.round(570+depth*5));
    const wash=.22+.65*depth*depth*(3-2*depth);
    for(let c=0;c<3;c++){
      const pigment=data[corner+c]+wash*(data[interior+c]-data[corner+c]);
      paint[k+c]=byte(paint[k+c]+opacity*(pigment-paint[k+c]));
      combined[k+c]=paint[k+c];
    }
  }
  const outputs={};
  for(const [file,pixels] of [['registered-small-open.png',paint],['registered-blink-small-open.png',combined]]){
    const bytes=PNG.sync.write({width,height,data:pixels});
    fs.writeFileSync(file,bytes);
    outputs[file]=createHash('sha256').update(bytes).digest('hex');
  }
  fs.writeFileSync('evidence/provenance.json',JSON.stringify({inputs,outputs,curve,skinDonorOffset:[0,texOffset],
    mouthPivot:geo.mouth.centre,method:'F4 column-wise skin repair on F1 with a 34 px donor offset. New Girl-specific contour rasterized at 4x, 0.5 px edge blur, native corner and interior pigment with a soft lower wash, bounded by F1. Closed-eye composition starts from F2.',
    generationCalls:0,prompts:[]},null,2)+'\n');
}
compose().catch(e=>{console.error(e);process.exitCode=1});
