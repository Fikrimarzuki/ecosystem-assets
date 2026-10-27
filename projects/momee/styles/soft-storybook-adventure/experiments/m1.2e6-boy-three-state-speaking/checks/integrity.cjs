const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto'),{execFileSync}=require('node:child_process'),{PNG}=require('pngjs');
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve('../../../../../..');
const e0='../m1.2e0-boy-neutral-blink-mask',e1='../m1.2e1-boy-closed-eye-artwork',e2='../m1.2e2-boy-blink-animation',
      e3='../m1.2e3-boy-resting-mouth-artwork',e4='../m1.2e4-boy-speaking-feasibility',e5='../m1.2e5-boy-small-open-mouth-artwork';
const hash=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const lists={},inputs={...require(path.resolve(e4,'review/integrity.json')).inputs};
for(const [file,digest] of Object.entries(inputs))assert.equal(hash(path.resolve(root,file)),digest,file);
for(const d of ['../m1.2d3-family-visual-checkpoint',e0,e1,e2,e3,e4,e5]){
  const out=execFileSync('shasum',['-a','256','-c','SHA256SUMS'],{cwd:d,encoding:'utf8'});
  lists[d]={entries:out.trim().split('\n').length,sha256:hash(d+'/SHA256SUMS')};
}
const states=[e3+'/registered-resting-mouth.png',e5+'/registered-small-open.png',e0+'/neutral/registered.png',e4+'/composite/closed-resting.png',e5+'/registered-blink-small-open.png',e1+'/registered-closed.png'];
for(const file of [...states,e4+'/src/timeline.js',e2+'/src/timeline.js'])inputs[path.relative(root,path.resolve(file))]=hash(file);
const imgs=[...states,e3+'/mouth-edit-mask.png',e0+'/masks/combined.png'].map(f=>PNG.sync.read(fs.readFileSync(f)));
const [rest,small,wide,blinkRest,blinkSmall,blinkWide,mouth,eye]=imgs;
for(const p of imgs)assert.deepEqual([p.width,p.height],[1010,1557]);
let eyePixels=0,smallVsRest=0,smallVsWide=0;
for(let k=0;k<wide.data.length;k+=4){
  const w=wide.data.readUInt32BE(k),s=small.data.readUInt32BE(k),r=rest.data.readUInt32BE(k),b=blinkWide.data.readUInt32BE(k);
  assert(!(mouth.data[k] && eye.data[k]));
  for(const p of imgs.slice(0,6))assert.equal(p.data[k+3],wide.data[k+3]);
  if(!mouth.data[k])assert(w===r && w===s);
  if(!eye.data[k])assert.equal(w,b);
  assert.equal(blinkRest.data.readUInt32BE(k),eye.data[k]?b:r);
  assert.equal(blinkSmall.data.readUInt32BE(k),eye.data[k]?b:s);
  eyePixels+=Number(w!==b);smallVsRest+=Number(s!==r);smallVsWide+=Number(s!==w);
}
// Check the shared schedule at every millisecond, then sample it backwards.
require(path.resolve(e2,'src/timeline.js'));
require(path.resolve(e4,'src/timeline.js'));
require(path.resolve('src/states.js'));
const schedules={};
for(const mode of ['short','long','combined','blink']){
  const duration=SpeechTiming.durations[mode],frames=[];
  for(let t=0;t<=duration;t++){
    const baseline=SpeechTiming.state(mode,t),candidate=ThreeStateSpeech.candidate(mode,t);
    assert.equal(candidate.replace('-small','-open'),baseline);
    frames.push(candidate);
  }
  for(let t=duration;t>=0;t--)assert.equal(ThreeStateSpeech.candidate(mode,t),frames[t]);
  const cues=mode==='short'?SpeechTiming.short:mode==='blink'?[]:SpeechTiming.long;
  const beats=cues.map(([start,end])=>({start,end,mouth:frames[start].split('-')[1]}));
  assert.equal(beats.filter(b=>b.mouth==='open').length,mode==='long'||mode==='combined'?1:0);
  assert.equal(frames[duration],'eyes-rest');
  schedules[mode]={duration,beats,samples:frames.length};
}
fs.writeFileSync('review/integrity.json',JSON.stringify({lists,inputs,schedules,canvas:[1010,1557],sole:[495.5,1505],eyePixels,smallVsRest,smallVsWide,alphaChanges:0,outsideMask:0,overlap:0},null,2)+'\n');
