const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const {PNG} = require('pngjs');
process.chdir(path.join(__dirname,'..'));
const f1 = '../m1.2f1-girl-facial-registration/';
const upstream = {};
for(const name of ['m1.2d1-girl-shape-first-gouache','m1.2d3-family-visual-checkpoint',
  'm1.2e1-boy-closed-eye-artwork','m1.2f0-shared-family-facial-animation-contract','m1.2f1-girl-facial-registration']) {
  const stdout=execFileSync('shasum',['-a','256','-c','SHA256SUMS'],{cwd:'../'+name,encoding:'utf8'});
  upstream[name]=stdout.trim().split('\n').length;
}
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const provenance=require('./provenance.json');
for(const [file,expected] of Object.entries(provenance.sourceHashes)) assert.equal(sha(file),expected,file);
const selection=require('../../m1.2d3-family-visual-checkpoint/selection.json');
const root=path.resolve('../../../../../..');
for(const a of [selection.characters.Girl.source,selection.references.bedroom]) assert.equal(sha(path.resolve(root,a.path)),a.sha256);
assert.equal(sha('registered-closed.png'),provenance.registeredClosedSHA256);
const read=f=>PNG.sync.read(fs.readFileSync(f));
const neutral=read(f1+'neutral/registered.png'), closed=read('registered-closed.png');
const [union,right,left,mouth]=['eyes','right','left','mouth'].map(n=>read(f1+'masks/'+n+'.png').data);
const geo=require('../../m1.2f1-girl-facial-registration/evidence/registration.json');
const {width:w,height:h,data:a}=neutral, b=closed.data;
assert.deepEqual([w,h],geo.canvas);
assert.deepEqual([closed.width,closed.height],geo.canvas);
const counts={rgbChanged:0,alphaChanged:0,outsideEyeMasks:0,mouthChanges:0,originalBrightCore:0,remainingBrightCore:0};
const lids={right:{changes:0,weight:0,x:0,y:0},left:{changes:0,weight:0,x:0,y:0}};
const bounds=[w,h,0,0];
for(let i=0;i<w*h;i++) {
  const j=i*4,x=i%w,y=Math.floor(i/w);
  const changed=a[j]!==b[j]||a[j+1]!==b[j+1]||a[j+2]!==b[j+2];
  if(a[j+3]!==b[j+3]) counts.alphaChanged++;
  assert.equal(union[j],Math.max(left[j],right[j]));
  assert(!(left[j]&&right[j]));
  if(changed){
    counts.rgbChanged++;
    if(!union[j]) counts.outsideEyeMasks++;
    if(mouth[j]) counts.mouthChanges++;
    if(union[j]) lids[left[j]?'left':'right'].changes++;
  }
  if(union[j]===255 && a[j+1]>217 && a[j+2]>175) {
    counts.originalBrightCore++;
    if(b[j+1]>217 && b[j+2]>175) counts.remainingBrightCore++;
  }
  if(union[j] && b[j+1]<110) {
    const lid=lids[left[j]?'left':'right'], weight=110-b[j+1];
    lid.weight+=weight; lid.x+=x*weight; lid.y+=y*weight;
  }
  if(b[j+3]>=128) {
    bounds[0]=Math.min(bounds[0],x); bounds[1]=Math.min(bounds[1],y);
    bounds[2]=Math.max(bounds[2],x+1); bounds[3]=Math.max(bounds[3],y+1);
  }
}
for(const key of ['alphaChanged','outsideEyeMasks','mouthChanges','remainingBrightCore']) assert.equal(counts[key],0,key);
assert(counts.originalBrightCore>0);
assert.deepEqual(bounds,geo.standing);
assert.deepEqual([(bounds[0]+bounds[2])/2,bounds[3]],geo.sole);
const centers={};
for(const [side,lid] of Object.entries(lids)){
  assert(lid.changes>0 && lid.weight>0);
  centers[side]=[lid.x/lid.weight,lid.y/lid.weight];
  const [x,y]=centers[side],mask=side==='left'?left:right;
  assert.equal(mask[(Math.round(y)*w+Math.round(x))*4],255);
}
const angle=Math.atan2(centers.right[1]-centers.left[1],centers.left[0]-centers.right[0])*180/Math.PI;
const report={upstreamPacketEntries:upstream,bedroom:selection.references.bedroom,counts,
  changesByAnatomicalSide:{right:lids.right.changes,left:lids.left.changes},canvas:[w,h],
  standing:bounds,sole:geo.sole,weightedDarkLidCenters:centers,measuredRiseDegrees:angle,neutralRiseDegrees:-geo.eyeBoxLineDegrees,
  angleMethod:'Centroid weighted by 110 minus green channel for dark pixels below 110 inside each permitted eye. Angle runs from viewer-left to viewer-right.',
  sourceFileSHA256:provenance.sourceHashes,outputSHA256:sha('registered-closed.png')};
assert(Math.abs(angle + geo.eyeBoxLineDegrees)<0.05, 'Closed-eye line differs from F1');
report.displayChecks={};
for(const {height,width} of geo.display) {
  const sheet=read('review/gameplay-'+height+'.png');
  const f1Sheet=read(f1+'review/gameplay-'+height+'.png');
  const result={};
  for(const [index,name] of ['cream','charcoal','bedroom'].entries()) {
    let neutralDifferences=0,changed=0,strong=0;
    const box=[145,height+18,0,0];
    const localX=Math.round((145-width)/2);
    for(let y=0;y<height+18;y++) for(let x=0;x<145;x++) {
      const k=4*(sheet.width*(y+62)+12+300*index+x);
      const other=k+4*145;
      if(sheet.data.readUInt32BE(k)!==f1Sheet.data.readUInt32BE(k)) neutralDifferences++;
      const difference=Math.max(...[0,1,2].map(c=>Math.abs(sheet.data[k+c]-sheet.data[other+c])));
      if(!difference) continue;
      changed++;
      if(difference>=40) strong++;
      box[0]=Math.min(box[0],x); box[1]=Math.min(box[1],y);
      box[2]=Math.max(box[2],x+1); box[3]=Math.max(box[3],y+1);
    }
    assert.equal(neutralDifferences,0);
    assert(strong>0);
    const expected=geo.combinedEyeSupport.rect;
    // Resampling can extend a changed eye edge into nearby filter samples.
    assert(box[0]>=localX+(expected[0]-bounds[0])*width/(bounds[2]-bounds[0])-4);
    assert(box[2]<=localX+(expected[2]-bounds[0])*width/(bounds[2]-bounds[0])+4);
    assert(box[1]>=9+(expected[1]-bounds[1])*height/(bounds[3]-bounds[1])-4);
    assert(box[3]<=9+(expected[3]-bounds[1])*height/(bounds[3]-bounds[1])+4);
    result[name]={changed,strong,neutralDifferences,cellChangeBounds:box};
  }
  report.displayChecks[height]=result;
}
fs.writeFileSync('evidence/verification.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({counts,centers,angle,sideCounts:report.changesByAnatomicalSide}));
