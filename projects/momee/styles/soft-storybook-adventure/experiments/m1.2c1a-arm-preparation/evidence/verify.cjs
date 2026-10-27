// Independent readback. Reads saved tiles and B0 ownership; does not run the preparer.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {PNG}=require('pngjs'),crypto=require('node:crypto');
process.chdir(path.resolve(__dirname,'..'));
const read=f=>PNG.sync.read(fs.readFileSync(f));
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const b0='../m1.2b0-full-body-layer-preparation/';
const neutral=read(b0+'composite.png'), saved=read('neutral.png');
const meta=JSON.parse(fs.readFileSync('evidence/measurements.json'));
const original=JSON.parse(fs.readFileSync(b0+'evidence/verification.json'));
const n=neutral.width*neutral.height;
const moving=new Uint8Array(n), concealed=new Uint8Array(n), fixed=new PNG({width:1024,height:1576}), tiles={};
const restOwners=new Uint8Array(n);
const report={canvas:[neutral.width,neutral.height],visiblePixels:0,duplicatedOriginalPixels:0,missingOriginalPixels:0,
  differingOriginalSamples:0,hiddenSamples:0,uniqueHiddenPixels:0,visibleHiddenPixels:0,differingReassembledPixels:0,differingSavedPixels:0};
function each(part,tile,fn){
  assert.equal(tile.width,part.width);assert.equal(tile.height,part.height);
  for(let y=0;y<tile.height;y++)for(let x=0;x<tile.width;x++){
    const i=(y*tile.width+x)*4;if(!tile.data[i+3])continue;
    fn((y+part.top)*neutral.width+part.left+x,i);
  }
}
const hiddenNames=['hair','side','hip','cap','elbow','wrist'];
for(const [id,p] of Object.entries(meta.parts))if(p.file){
  const img=tiles[id]=read(p.file);
  each(p,img,(j,i)=>{
    if(hiddenNames.includes(id)){concealed[j]++;report.hiddenSamples++;return;}
    moving[j]++;restOwners[j]++;
    if(!img.data.subarray(i,i+4).equals(neutral.data.subarray(j*4,j*4+4)))report.differingOriginalSamples++;
  });
}
// The reduced fixed body excludes any pixel explicitly owned by a moving cutout
// or its rest-only shadow. The complete B0 blouse overlays the moving cap.
const blouse=original.parts.find(p=>p.name==='blouse');
for(const p of original.parts){
  const tile=read(b0+p.file), arm=['sleeve-R','hand-R'].includes(p.name);
  const rect={left:p.xy[0],top:p.xy[1],width:p.size[0],height:p.size[1]};
  each(rect,tile,(j,i)=>{
    if(arm||moving[j])return;
    restOwners[j]++;
    if(p!==blouse)tile.data.copy(fixed.data,j*4,i,i+4);
  });
}
const blend=new PNG({width:1024,height:1576});
function place(p,tile,isHidden){
  each(p,tile,(j,i)=>{
    const k=j*4,src=tile.data,out=blend.data,a=src[i+3],back=out[k+3]*(1-a/255);
    for(let c=0;c<3;c++)out[k+c]=Math.round((src[i+c]*a+out[k+c]*back)/(a+back));
    out[k+3]=Math.round(a+back);
    if(isHidden)concealed[j]|=128;
    else if(a===255)concealed[j]&=127;
  });
}
for(const id of meta.drawOrder) {
  if(id==='fixed')place({left:0,top:0,width:1024,height:1576},fixed,false);
  else if(id==='shirt')place(meta.parts.shirt,read(b0+blouse.file),false);
  else place(meta.parts[id],tiles[id],hiddenNames.includes(id));
}
for(let j=0;j<n;j++){
  const i=j*4,source=neutral.data.subarray(i,i+4);
  if(source[3])report.visiblePixels++;
  if(source[3]&&!restOwners[j])report.missingOriginalPixels++;
  if(restOwners[j]>1)report.duplicatedOriginalPixels++;
  if(concealed[j]&127)report.uniqueHiddenPixels++;
  if(concealed[j]&128)report.visibleHiddenPixels++;
  if(!source.equals(blend.data.subarray(i,i+4)))report.differingReassembledPixels++;
  if(!source.equals(saved.data.subarray(i,i+4)))report.differingSavedPixels++;
}
for(const k of ['duplicatedOriginalPixels','missingOriginalPixels','differingOriginalSamples','visibleHiddenPixels','differingReassembledPixels','differingSavedPixels'])assert.equal(report[k],0,k);
report.sources={};
for(const [file,digest] of Object.entries(meta.sources)){assert.equal(hash(file),digest);report.sources[file]=digest;}
report.savedNeutralSha256=hash('neutral.png');
report.roomSha256=hash('../../../../review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png');
console.log(JSON.stringify(report,null,2));
