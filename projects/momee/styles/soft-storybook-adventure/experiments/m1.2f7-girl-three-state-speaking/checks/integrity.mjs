import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import {character,clips,sample,resolveFrame} from '../src/browser.ts'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const {PNG}=createRequire(import.meta.url)('pngjs')
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const packets={}
for(const prefix of ['m1.2d1','m1.2d3','m1.2e2','m1.2e4','m1.2e6','m1.2f0','m1.2f1','m1.2f2','m1.2f3','m1.2f4','m1.2f5','m1.2f6']){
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
const poses=['open/resting','open/ordinary','open/expressive','closed/resting','closed/ordinary','closed/expressive']
assert.deepEqual(Object.keys(character.frames).sort(),[...poses].sort())
const png=file=>PNG.sync.read(fs.readFileSync(file))
const images=poses.map(p=>png(resolveFrame(character,p).path))
const masks=[...character.eyes,...character.mouth].map(s=>png(s.mask.path))
assert.equal(masks.length,2)
for(const p of [...images,...masks])assert.deepEqual([p.width,p.height],character.canvas)
const [eyes,mouth]=masks.map(p=>p.data)
const pixels=images.map(p=>p.data),eyeChanges=[0,0,0],mouthFromRest=[0,0,0]
const bounds=[Infinity,Infinity,0,0],w=character.canvas[0]
for(let k=0;k<pixels[0].length;k+=4){
  const v=pixels.map(p=>p.readUInt32BE(k))
  assert(!eyes[k]||!mouth[k])
  for(let j=0;j<3;j++){
    assert.equal(v[j]&255,v[0]&255); assert.equal(v[j+3]&255,v[0]&255)
    if(v[j]!==v[0]){assert(mouth[k]);mouthFromRest[j]++}
    if(v[j]!==v[j+3]){assert(eyes[k]);eyeChanges[j]++}
    assert.equal(v[j+3],eyes[k]?v[3]:v[j])
  }
  if((v[0]&255)>=128){
    const x=k/4%w,y=Math.floor(k/4/w)
    bounds[0]=Math.min(x,bounds[0]);bounds[1]=Math.min(y,bounds[1])
    bounds[2]=Math.max(x+1,bounds[2]);bounds[3]=Math.max(y+1,bounds[3])
  }
}
assert.deepEqual(mouthFromRest,[0,633,1168]);assert.deepEqual(eyeChanges,[13560,13560,13560])
const {x,y,width,height}=character.crop
assert.deepEqual(bounds,[x,y,x+width,y+height]);assert.deepEqual(character.sole,[x+width/2,y+height])
const f5=await import('../../m1.2f5-girl-two-state-speaking/src/browser.ts')
const schedules={}
for(const mode of Object.keys(clips)){
  const clip=clips[mode],previous=f5.modes[mode]
  assert.equal(clip.duration,previous.duration)
  assert.deepEqual(clip.beats.map(b=>[b.start,b.end]),previous.beats.map(b=>[b.start,b.end]))
  const events=[]
  for(let t=0;t<=(Number.isFinite(clip.duration)?clip.duration:34800);t++){
    const old=f5.sample(previous,t),baseline=sample(clip,t,undefined,'expressive'),candidate=sample(clip,t)
    assert.deepEqual(resolveFrame(character,baseline),resolveFrame(f5.character,old))
    const accent=(mode==='long'||mode==='combined')&&t>=1780&&t<1950
    assert.equal(candidate,accent?old.replace('ordinary','expressive'):old)
    const frame=baseline+'|'+candidate
    if(events.at(-1)?.frame!==frame)events.push({t,frame})
  }
  schedules[mode]=events
}
fs.writeFileSync('review/integrity.json',JSON.stringify({packets,assets,room,poses,canvas:character.canvas,bounds,sole:character.sole,
  files:poses.map(p=>resolveFrame(character,p).path),eyeChanges,mouthFromRest,alphaDifferences:0,maskOverlap:0,outsideMaskChanges:0,schedules},null,2)+'\n')
