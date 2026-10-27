const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {PNG}=require('pngjs');
process.chdir(path.resolve(__dirname,'..'));
const f1='../m1.2f1-girl-facial-registration/',f2='../m1.2f2-girl-closed-eye-artwork/';
const geometry=require('../../m1.2f1-girl-facial-registration/evidence/registration.json');
const provenance=require('./provenance.json');
const sha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const decode=p=>PNG.sync.read(fs.readFileSync(p));
const upstream={};
for(const name of ['m1.2d1-girl-shape-first-gouache','m1.2d3-family-visual-checkpoint','m1.2e3-boy-resting-mouth-artwork',
  'm1.2e5-boy-small-open-mouth-artwork','m1.2f0-shared-family-facial-animation-contract','m1.2f1-girl-facial-registration',
  'm1.2f2-girl-closed-eye-artwork','m1.2f3-girl-blink-animation']){
  const list='../'+name+'/SHA256SUMS';
  const lines=fs.readFileSync(list,'utf8').trim().split('\n');
  for(const row of lines){
    const [,digest,file]=row.match(/^(\w{64})\s+(.+)$/);
    assert.equal(sha('../'+name+'/'+file),digest,file);
  }
  upstream[name]={entries:lines.length,inventorySHA256:sha(list)};
}
for(const [file,expected] of Object.entries({...provenance.inputs,...provenance.outputs})) assert.equal(sha(file),expected,file);
const selected=require('../../m1.2d3-family-visual-checkpoint/selection.json');
assert.equal(sha(path.resolve('../../../../../..', selected.references.bedroom.path)),selected.references.bedroom.sha256);
const images=[f1+'neutral/registered.png','registered-resting-mouth.png',f2+'registered-closed.png','registered-blink-resting-mouth.png'].map(decode);
const [a,r,b,br]=images.map(p=>p.data);
const masks=['mouth','eyes','left','right'].map(n=>decode(f1+'masks/'+n+'.png'));
const [mouth,eyes,left,right]=masks.map(p=>p.data),[w,h]=geometry.canvas;
for(const p of [...images,...masks]) assert.deepEqual([p.width,p.height],[w,h]);
const bounds=[w,h,0,0];
function expand(box,x,y){box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);box[2]=Math.max(box[2],x+1);box[3]=Math.max(box[3],y+1);}
const stats={mouthChangesOpen:0,mouthChangesClosed:0,eyeChangesOriginal:0,eyeChangesRest:0,outsideMouth:0,alphaChanges:0,maskOverlap:0,compositionMismatch:0,changedMaskRim:0};
const pigment=[a,r].map(()=>({bounds:[w,h,0,0],area:0,centralColumn:[]}));
const changedBounds=[w,h,0,0];
for(let i=0;i<w*h;i++){
  const k=i*4,x=i%w,y=Math.floor(i/w),mouthChange=a.readUInt32BE(k)!==r.readUInt32BE(k);
  if(a[k+3]>=128) expand(bounds,x,y);
  if(a[k+3]!==r[k+3]||a[k+3]!==b[k+3]||a[k+3]!==br[k+3]) stats.alphaChanges++;
  assert.equal(eyes[k],Math.max(left[k],right[k]));
  if(mouth[k]&&eyes[k])stats.maskOverlap++;
  if(mouthChange){
    stats.mouthChangesOpen++;expand(changedBounds,x,y);
    if(!mouth[k])stats.outsideMouth++;
    if([-4,4,-4*w,4*w].some(q=>mouth[k+q]===0))stats.changedMaskRim++;
  }
  stats.mouthChangesClosed+=Number(b.readUInt32BE(k)!==br.readUInt32BE(k));
  stats.eyeChangesOriginal+=Number(a.readUInt32BE(k)!==b.readUInt32BE(k));
  stats.eyeChangesRest+=Number(r.readUInt32BE(k)!==br.readUInt32BE(k));
  // Pick the approved source independently at every pixel for both paths.
  const expected=(mouth[k]?r:b).readUInt32BE(k);
  if(expected!==br.readUInt32BE(k)||(eyes[k]?b:r).readUInt32BE(k)!==expected) stats.compositionMismatch++;
  if(mouth[k]){
    for(const [j,img] of [a,r].entries())if(img[k]-img[k+1]>65 && img[k+1]<160){
      const p=pigment[j];expand(p.bounds,x,y);p.area++;if(x===585)p.centralColumn.push(y);
    }
  }
}
for(const key of ['outsideMouth','alphaChanges','maskOverlap','compositionMismatch','changedMaskRim'])assert.equal(stats[key],0,key);
assert.equal(stats.mouthChangesClosed,stats.mouthChangesOpen); assert(stats.mouthChangesOpen>0);
assert.equal(stats.eyeChangesOriginal,13560);assert.equal(stats.eyeChangesRest,13560);
assert.deepEqual(pigment[0].bounds,geometry.mouth.paint.rect);assert.equal(pigment[0].area,geometry.mouth.paint.count);
assert.deepEqual(bounds,geometry.standing);assert.deepEqual([(bounds[0]+bounds[2])/2,bounds[3]],geometry.sole);
function rgb(img,x,y){const i=4*(y*w+x);return Array.from(img.subarray(i,i+3));}
const swatches=Object.fromEntries([['original corner',a,555,564],['original interior',a,585,572],['resting stroke',r,585,568],
  ['former interior on resting',r,585,575]].map(([name,img,x,y])=>[name,{x,y,rgb:rgb(img,x,y)}]));
const display={};
for(const {height,width} of geometry.display){
  const sheet=decode('review/gameplay-'+height+'.png'),control=decode(f2+'review/gameplay-'+height+'.png');
  const row={};
  for(const [j,name] of ['cream','charcoal','bedroom'].entries()){
    let changed=0,strong=0,maxChange=0;const box=[145,height+18,0,0];
    for(let y=0;y<height+18;y++)for(let x=0;x<145;x++){
      const k=4*((62+y)*sheet.width+12+j*300+x),q=k+4*145;
      assert.equal(sheet.data.readUInt32BE(k),control.data.readUInt32BE(k),'original render');
      const delta=Math.max(...[0,1,2].map(c=>Math.abs(sheet.data[k+c]-sheet.data[q+c])));
      if(delta){expand(box,x,y);changed++;maxChange=Math.max(maxChange,delta);if(delta>=40)strong++;}
    }
    assert(changed>0&&strong>0);
    row[name]={changed,strong,maxChange,changeBox:box};
  }
  display[height]={width,grounds:row};
}
fs.writeFileSync('evidence/verification.json', JSON.stringify({upstream,room:selected.references.bedroom,canvas:[w,h],standing:bounds,sole:geometry.sole,stats,changedBounds,
  pigment,swatches,display,threshold:'Pigment counts use R−G > 65 and G < 160 within F1 mouth support. Display strong counts use maximum absolute RGB difference ≥ 40.'},null,2)+'\n');
console.log(JSON.stringify({stats,pigment,swatches,display},null,2));
