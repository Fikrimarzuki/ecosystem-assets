const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {PNG}=require('pngjs');
process.chdir(path.resolve(__dirname,'..'));
const sha=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const read=file=>PNG.sync.read(fs.readFileSync(file));
const upstream={};
for(const prefix of ['m1.2d1','m1.2d3','m1.2e5','m1.2f0','m1.2f1','m1.2f2','m1.2f3','m1.2f4','m1.2f5']){
  const matches=fs.readdirSync('..').filter(n=>n.startsWith(prefix+'-'));
  assert.equal(matches.length,1);
  const base='../'+matches[0],file=base+'/SHA256SUMS';
  const rows=fs.readFileSync(file,'utf8').trim().split('\n');
  for(const row of rows){
    const [,hash,p]=row.match(/^(\w{64})\s+(.+)$/);
    assert.equal(sha(path.join(base,p)),hash,p);
  }
  upstream[matches[0]]={entries:rows.length,inventorySHA256:sha(file)};
}
const provenance=require('./provenance.json');
for(const [p,expected] of Object.entries({...provenance.inputs,...provenance.outputs}))assert.equal(sha(p),expected,p);
const f1='../m1.2f1-girl-facial-registration/',f4='../m1.2f4-girl-resting-mouth-artwork/';
const registry=require('../../m1.2d3-family-visual-checkpoint/selection.json');
const room=registry.references.bedroom;
assert.equal(sha(path.resolve('../../../../../..',room.path)),room.sha256);
const geometry=require('../../m1.2f1-girl-facial-registration/evidence/registration.json');
const files=[f4+'registered-resting-mouth.png','registered-small-open.png',f1+'neutral/registered.png',
  f4+'registered-blink-resting-mouth.png','registered-blink-small-open.png','../m1.2f2-girl-closed-eye-artwork/registered-closed.png'];
const images=files.map(read),[rest,small,original,closedRest,closedSmall,blink]=images.map(p=>p.data);
const masks=['mouth','eyes','left','right'].map(n=>read(f1+'masks/'+n+'.png'));
const [mouth,eyes,left,right]=masks.map(p=>p.data),[w,h]=geometry.canvas;
for(const im of [...images,...masks])assert.deepEqual([im.width,im.height],geometry.canvas);
const names=['resting','small','original'];
const counts={restToSmall:[0,0],originalToSmall:[0,0],restToOriginal:[0,0],blinkDifferences:[0,0,0],
  changesOutsideMouth:0,changesOutsideEyes:0,alphaDifferences:0,maskOverlap:0,compositionMismatches:0,changedRim:0};
const bounds=[w,h,0,0];
function expand(box,x,y){box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);box[2]=Math.max(box[2],x+1);box[3]=Math.max(box[3],y+1);}
const pigment=names.map(()=>({bounds:[w,h,0,0],area:0,centralDepth:0}));
for(let k=0;k<original.length;k+=4){
  const [a,b,c,d,e,f]=[rest,small,original,closedRest,closedSmall,blink].map(p=>p.readUInt32BE(k));
  const x=k/4%w,y=Math.floor(k/4/w);
  if(original[k+3]>=128)expand(bounds,x,y);
  if([a,b,d,e,f].some(v=>(v&255)!==(c&255)))counts.alphaDifferences++;
  if(eyes[k]&&mouth[k])counts.maskOverlap++;
  assert.equal(eyes[k],Math.max(left[k],right[k]));
  for(const [j,[r,s,o]] of [[a,b,c],[d,e,f]].entries()){
    counts.restToSmall[j]+=Number(r!==s);counts.originalToSmall[j]+=Number(o!==s);counts.restToOriginal[j]+=Number(r!==o);
    if(!mouth[k]&&(r!==s||s!==o))counts.changesOutsideMouth++;
  }
  for(const [j,[open,closed]] of [[a,d],[b,e],[c,f]].entries()){
    if(open!==closed){counts.blinkDifferences[j]++;if(!eyes[k])counts.changesOutsideEyes++;}
    if(closed!==(eyes[k]?f:open))counts.compositionMismatches++;
  }
  if(b!==c&&[-4,4,-4*w,4*w].some(q=>!mouth[k+q])&&mouth[k])counts.changedRim++;
  if(mouth[k])for(const [j,buf] of [rest,small,original].entries())if(buf[k]-buf[k+1]>65&&buf[k+1]<160){
    expand(pigment[j].bounds,x,y);pigment[j].area++;if(x===585)pigment[j].centralDepth++;
  }
}
for(const key of ['changesOutsideMouth','changesOutsideEyes','alphaDifferences','maskOverlap','compositionMismatches','changedRim'])assert.equal(counts[key],0,key);
assert.deepEqual(counts.blinkDifferences,[13560,13560,13560]);
for(const key of ['restToSmall','originalToSmall','restToOriginal'])assert(counts[key][0]>0&&counts[key][0]===counts[key][1]);
assert.deepEqual(counts.restToOriginal,[1168,1168]);
assert.deepEqual(bounds,geometry.standing);assert.deepEqual([(bounds[0]+bounds[2])/2,bounds[3]],geometry.sole);
assert(pigment[1].centralDepth>pigment[2].centralDepth);
const smallCenter=(pigment[1].bounds[0]+pigment[1].bounds[2]-1)/2;
assert(Math.abs(smallCenter-geometry.mouth.centre[0])<=.5);
const display={};
for(const {height} of geometry.display){
  const sheet=read('review/gameplay-'+height+'.png'),prior=read(f4+'review/gameplay-'+height+'.png'),ph=height+18,grounds={};
  for(const [j,name] of ['cream','charcoal','bedroom'].entries()){
    const metrics=[[0,0],[0,0],[0,0]];
    for(let y=0;y<ph;y++)for(let x=0;x<145;x++){
      const k=4*((62+j*(ph+6)+y)*sheet.width+83+x),q=4*((62+y)*prior.width+12+j*300+x);
      assert.equal(sheet.data.readUInt32BE(k),prior.data.readUInt32BE(q+4*145));
      assert.equal(sheet.data.readUInt32BE(k+8*145),prior.data.readUInt32BE(q));
      for(const [n,[a,b]] of [[0,1],[1,2],[0,2]].entries()){
        const change=Math.max(...[0,1,2].map(c=>Math.abs(sheet.data[k+4*145*a+c]-sheet.data[k+4*145*b+c])));
        if(change)metrics[n][0]++;if(change>=40)metrics[n][1]++;
      }
    }
    grounds[name]=Object.fromEntries(['restToSmall','smallToOriginal','restToOriginal'].map((pair,i)=>[pair,{changed:metrics[i][0],atLeast40:metrics[i][1]}]));
  }
  display[height]=grounds;
}
const report={upstream,sourceAndOutputHashes:Object.fromEntries(files.map(f=>[f,sha(f)])),room,canvas:[w,h],bounds,sole:geometry.sole,
  counts,pigment:Object.fromEntries(names.map((n,i)=>[n,pigment[i]])),smallCenterX:smallCenter,display,
  measurement:'Threshold R−G > 65 and G < 160 inside F1 mouth mask. Depth at x=585. Bounds are half open. Pair counts are open eyes, then closed eyes.'};
fs.writeFileSync('evidence/verification.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({counts,pigment,smallCenter,display:Object.fromEntries(Object.entries(display).map(([k,v])=>[k,v.cream]))}));
