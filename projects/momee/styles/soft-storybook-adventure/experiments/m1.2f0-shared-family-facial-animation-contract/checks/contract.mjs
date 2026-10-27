import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {character as boy} from '../src/boy.ts'
import {character as mom} from './mom.ts'
import {sample, resolveFrame, placement, Playhead} from '../src/facial.ts'
import {clips} from '../src/fixture.ts'
const require=createRequire(import.meta.url), {PNG}=require('pngjs')
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const e6='../m1.2e6-boy-three-state-speaking'
const e6proof=JSON.parse(fs.readFileSync(e6+'/review/integrity.json'))
const sha=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const inventories={}
for(const d of [...Object.keys(e6proof.lists),e6,'../m1.2b0-full-body-layer-preparation','../m1.2b1-full-body-facial-adaptation/b1a','../m1.2b1-full-body-facial-adaptation/b1b','../m1.2c0-full-body-motion-prototype']){
  const ok=execFileSync('shasum',['-a','256','-c','SHA256SUMS'],{cwd:d,encoding:'utf8'})
  inventories[d]={count:ok.trim().split('\n').length,sha256:sha(d+'/SHA256SUMS')}
}
for(const [f,digest] of Object.entries(e6proof.inputs))assert.equal(sha(path.resolve('../../../../../..',f)),digest)
const registry=JSON.parse(fs.readFileSync('../m1.2d3-family-visual-checkpoint/selection.json'))

function validate(c,selection,registeredCrop){
  assert.equal(path.resolve(c.canonical.path),path.resolve('../../../../../..',selection.source.path))
  assert.equal(c.canonical.sha256,selection.source.sha256)
  assert.deepEqual(c.crop,registeredCrop ?? {x:selection.bounds.left,y:selection.bounds.top,width:selection.bounds.width,height:selection.bounds.height})
  const inputs={}
  for(const asset of [c.canonical,c.registeredNeutral,...c.eyes.map(s=>s.mask),...c.mouth.map(s=>s.mask),...Object.values(c.frames)]){
    inputs[asset.path]=sha(asset.path);assert.equal(inputs[asset.path],asset.sha256,asset.path)
  }
  const [w,h]=c.canvas
  function support(regions){
    const allowed=new Uint8Array(w*h)
    for(const s of regions){
      const m=PNG.sync.read(fs.readFileSync(s.mask.path))
      assert(s.x>=0 && s.y>=0 && s.x+m.width<=w && s.y+m.height<=h)
      for(let y=0;y<m.height;y++)for(let x=0;x<m.width;x++){
        if(m.data[4*(y*m.width+x)]>0)allowed[(s.y+y)*w+s.x+x]=1
      }
    }
    return allowed
  }
  const eyes=support(c.eyes),mouth=support(c.mouth)
  assert(!eyes.some((v,i)=>v&&mouth[i]))
  const frames=Object.fromEntries(Object.entries(c.frames).map(([state,asset])=>{
    const img=PNG.sync.read(fs.readFileSync(asset.path))
    assert.deepEqual([img.width,img.height],c.canvas)
    return [state,img.data]
  }))
  assert(Object.values(c.frames).some(f=>f.sha256===c.registeredNeutral.sha256))
  const rest=frames['open/resting'],blink=frames['closed/resting'],differences={}
  for(const [pose,buffer] of Object.entries(frames)){
    const [eye,shape]=pose.split('/'),open=frames['open/'+shape]
    let changed=0
    for(let i=0;i<w*h;i++){
      const k=4*i, r=rest.readUInt32BE(k),b=blink.readUInt32BE(k),o=open.readUInt32BE(k),v=buffer.readUInt32BE(k)
      assert.equal(buffer[k+3],rest[k+3])
      if(!mouth[i])assert.equal(o,r)
      if(!eyes[i])assert.equal(b,r)
      assert.equal(v,eye==='closed' && eyes[i]?b:o)
      changed+=Number(v!==r)
    }
    differences[pose]=changed
  }
  return {inputs,differences,overlap:0,alphaChanges:0,outsideMask:0,heights:c.heights,sole:c.sole}
}
const boyReport=validate(boy,registry.characters.Boy),momReport=validate(mom,registry.characters.Mom,{x:191,y:64,width:637,height:1446})
for(const shape of ['ordinary','expressive'])assert.throws(()=>resolveFrame(mom,'closed/'+shape),/no registered frame/)
for(const h of boy.heights){
  const p=placement(boy,h,66.5,500)
  assert.equal(p.x,10+Math.round((113-p.w)/2));assert.equal(p.y,500)
}
// Independent oracle: unmodified E2, E4 and E6 functions.
require(path.resolve('../m1.2e2-boy-blink-animation/src/timeline.js'))
require(path.resolve('../m1.2e4-boy-speaking-feasibility/src/timeline.js'))
require(path.resolve(e6,'src/states.js'))
const convert=id=>id.replace(/^eyes-/,'open/').replace(/^closed-/,'closed/').replace(/\/rest$/,'/resting').replace(/\/open$/,'/expressive').replace(/\/small$/,'/ordinary')
let samples=0
for(const [name,clip] of Object.entries(clips)){
  assert.equal(clip.duration,SpeechTiming.durations[name])
  const limit=Number.isFinite(clip.duration)?clip.duration+10:2*BlinkTiming.period
  for(let t=0;t<=limit;t+=.5){
    assert.equal(sample(clip,t),convert(ThreeStateSpeech.candidate(name,t)))
    assert.equal(sample(clip,t,undefined,'expressive'),convert(SpeechTiming.state(name,t)))
    samples++
  }
}
const clock=new Playhead(1400)
clock.replay();clock.advance(300);clock.toggle();clock.advance(200);assert.equal(clock.elapsed,300)
clock.step(1);clock.step(-1);assert.equal(clock.elapsed,300)
clock.toggle();clock.speed=.25;clock.advance(400);assert.equal(clock.elapsed,400)
clock.advance(10000);assert.equal(clock.elapsed,1400);assert(clock.paused)
clock.replay(2900);assert.equal(clock.elapsed,0)
fs.writeFileSync('review/contract-checks.json',JSON.stringify({inventories,boy:boyReport,mom:momReport,pairedOracleSamples:samples},null,2)+'\n')
