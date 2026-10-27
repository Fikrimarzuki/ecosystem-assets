import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import {character,modes,sample,resolveFrame} from '../src/browser.ts'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const {PNG}=createRequire(import.meta.url)('pngjs')
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const packets={}
for(const prefix of ['m1.2d1','m1.2d3','m1.2e2','m1.2e4','m1.2e6','m1.2f0','m1.2f1','m1.2f2','m1.2f3','m1.2f4']){
  const dirs=fs.readdirSync('..').filter(d=>d.startsWith(prefix+'-'))
  assert.equal(dirs.length,1)
  const dir='../'+dirs[0],list=dir+'/SHA256SUMS',lines=fs.readFileSync(list,'utf8').trim().split('\n')
  for(const line of lines){
    const [,sha,file]=line.match(/^(\w{64})\s+(.+)$/)
    assert.equal(hash(path.join(dir,file)),sha,file)
  }
  packets[dirs[0]]={verified:lines.length,sha256:hash(list)}
}
const registry=JSON.parse(fs.readFileSync('../m1.2d3-family-visual-checkpoint/selection.json'))
assert.equal(hash(character.canonical.path),registry.characters.Girl.source.sha256)
const room=registry.references.bedroom
assert.equal(hash(path.resolve('../../../../../..',room.path)),room.sha256)
const assets=[character.canonical,character.registeredNeutral,...Object.values(character.frames),...character.eyes.map(c=>c.mask),...character.mouth.map(c=>c.mask)]
for(const a of assets) assert.equal(hash(a.path),a.sha256,a.path)
const poses=['open/resting','open/ordinary','closed/resting','closed/ordinary']
assert.deepEqual(Object.keys(character.frames).sort(),[...poses].sort())
for(const eyes of ['open','closed']) assert.throws(()=>resolveFrame(character,eyes+'/expressive'))
const read=file=>PNG.sync.read(fs.readFileSync(file))
const rendered=poses.map(p=>read(resolveFrame(character,p).path))
const [r,o,cr,co]=rendered.map(p=>p.data)
const masks=[character.eyes[0],character.mouth[0]].map(s=>read(s.mask.path))
for(const p of [...rendered,...masks]) assert.deepEqual([p.width,p.height],character.canvas)
const [eyes,mouth]=masks.map(p=>p.data)
let mouthChanges=0,eyeChanges=0
const bounds=[Infinity,Infinity,0,0],w=character.canvas[0]
for(let k=0;k<r.length;k+=4){
  const differs=(a,b)=>a.readUInt32BE(k)!==b.readUInt32BE(k)
  assert(!eyes[k] || !mouth[k])
  if(differs(r,o)){assert(mouth[k]);mouthChanges++}
  if(differs(r,cr)){assert(eyes[k]);eyeChanges++}
  assert.equal(co.readUInt32BE(k),(eyes[k]?cr:o).readUInt32BE(k))
  for(const buf of [r,o,cr])assert.equal(buf[k+3],co[k+3])
  if(r[k+3]>=128){
    const x=(k/4)%w,y=Math.floor(k/4/w)
    bounds[0]=Math.min(x,bounds[0]);bounds[1]=Math.min(y,bounds[1])
    bounds[2]=Math.max(x+1,bounds[2]);bounds[3]=Math.max(y+1,bounds[3])
  }
}
assert.equal(mouthChanges,1168);assert.equal(eyeChanges,13560)
const {x,y,width,height}=character.crop
assert.deepEqual(bounds,[x,y,x+width,y+height]);assert.deepEqual(character.sole,[x+width/2,y+height])
const schedules={}
for(const mode of ['rest','short','long','combined','blink']){
  const clip=modes[mode],events=[]
  for(let t=0;t<=clip.duration;t++){
    const frame=sample(clip,t)
    resolveFrame(character,frame)
    if(events.at(-1)?.frame!==frame) events.push({t,frame})
  }
  schedules[mode]=events
}
// Compare all long/combined boundaries with the E4 observation fixture, including F3's blink.
const boy=JSON.parse(fs.readFileSync('../m1.2e4-boy-speaking-feasibility/review/verification.json'))
for(const mode of ['long','combined']){
  const expected=boy[mode].planned.map(({t,frame})=>({t,frame:frame.replace('eyes-','open/').replace('closed-','closed/').replace(/rest$/,'resting').replace(/\/open$/,'/ordinary')}))
  assert.deepEqual(schedules[mode],expected)
}
assert.deepEqual(schedules.short.map(e=>e.t),[0,300,445])
assert.deepEqual(schedules.blink.map(e=>e.t),[0,150,265])
fs.writeFileSync('review/integrity.json',JSON.stringify({packets,assets,room,poses,canvas:character.canvas,bounds,sole:character.sole,
  mouthChanges,eyeChanges,alphaDifferences:0,maskOverlap:0,outsideMaskChanges:0,schedules},null,2)+'\n')
