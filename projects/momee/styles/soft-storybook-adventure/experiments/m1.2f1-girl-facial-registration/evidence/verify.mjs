import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {character as c, unavailable} from '../girl.ts'
import {resolveFrame,placement} from '../../m1.2f0-shared-family-facial-animation-contract/src/facial.ts'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const require=createRequire(import.meta.url),{PNG}=require('pngjs')
const root=path.resolve('../../../../../..'),web=path.resolve(root,'../app-momee/apps/web')
const sharp=createRequire(require.resolve(path.join(web,'node_modules/next/package.json')))('sharp')
const json=f=>JSON.parse(fs.readFileSync(f)),sha=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex'),png=f=>PNG.sync.read(fs.readFileSync(f))
const reg=json('../m1.2d3-family-visual-checkpoint/selection.json'),meta=json('evidence/registration.json')
const dirs=['m1.2d1-girl-shape-first-gouache','m1.2d3-family-visual-checkpoint','m1.2e0-boy-neutral-blink-mask','m1.2e3-boy-resting-mouth-artwork','m1.2f0-shared-family-facial-animation-contract']
const upstream={}
for(const d of dirs){
  const log=execFileSync('shasum',['-a','256','-c','SHA256SUMS'],{cwd:'../'+d,encoding:'utf8'})
  upstream[d]={verifiedEntries:log.trim().split('\n').length,listSHA256:sha('../'+d+'/SHA256SUMS')}
}
const assets=[c.canonical,c.registeredNeutral,...c.eyes.map(o=>o.mask),...c.mouth.map(o=>o.mask)]
for(const a of assets)assert.equal(sha(a.path),a.sha256)
assert.equal(path.resolve(c.canonical.path),path.resolve(root,reg.characters.Girl.source.path))
assert.equal(c.canonical.sha256,reg.characters.Girl.source.sha256)
const bedroom=path.resolve(root,reg.references.bedroom.path)
assert.equal(sha(bedroom),reg.references.bedroom.sha256)
assert.deepEqual(Object.keys(c.frames),['open/resting']);assert.deepEqual(resolveFrame(c,'open/resting'),c.registeredNeutral)
assert.equal(new Set(unavailable).size,5)
for(const eye of ['open','closed'])for(const shape of ['resting','ordinary','expressive']){
  const state=eye+'/'+shape
  if(state!=='open/resting'){assert(unavailable.includes(state));assert.throws(()=>resolveFrame(c,state),/no registered frame/)}
}
execFileSync(process.execPath,[require.resolve(path.join(web,'node_modules/typescript/bin/tsc')),'--ignoreConfig','--noEmit','--strict','--skipLibCheck','--allowImportingTsExtensions','--module','ESNext','--moduleResolution','Bundler','--target','ES2022','girl.ts'])
const images=['left','right','eyes','mouth'].map(n=>png('masks/'+n+'.png'))
const [left,right,eyes,mouth]=images.map(p=>p.data)
const raw=await sharp(c.canonical.path).ensureAlpha().raw().toBuffer({resolveWithObject:true})
const {width:w,height:h}=raw.info,neutral=png(c.registeredNeutral.path),orig=raw.data
for(const image of [neutral,...images])assert.deepEqual([image.width,image.height],c.canvas)
for(const image of images)assert.equal(image.colorType,0)
const maskSupport = {}
for (const [name, data, expected] of [
  ['left', left, meta.eyes.left.support], ['right', right, meta.eyes.right.support],
  ['eyes', eyes, meta.combinedEyeSupport], ['mouth', mouth, meta.mouth.support]
]) {
  let x0=w, y0=h, x1=0, y1=0, count=0
  for (let i=0; i<w*h; i++) {
    if (data[4*i]===0) continue
    const x=i%w, y=Math.floor(i/w)
    count++
    x0=Math.min(x0,x); y0=Math.min(y0,y)
    x1=Math.max(x1,x+1); y1=Math.max(y1,y+1)
  }
  maskSupport[name]={rect:[x0,y0,x1,y1],count}
  assert.deepEqual(maskSupport[name],expected)
}
for (const [data, points] of [
  [left, [meta.eyes.left.paintBoxCentre, meta.eyes.left.catchlight]],
  [right, [meta.eyes.right.paintBoxCentre, meta.eyes.right.catchlight]],
  [mouth, [meta.mouth.centre]]
]) {
  for (const [x,y] of points) assert.equal(data[4*(Math.round(y)*w+Math.round(x))],255)
}
const reference=Buffer.from(orig),key=reg.characters.Girl.skyKeyRGB
const stats={unrelatedMaskOverlap:0,faceRGBAChanges:0,clear:0,opaque:0,fractional:0,opaqueRGBChanges:0,alphaMismatch:0,visibleRGBMismatchToD3:0,hiddenRGBChanges:0}
const protect=[
  ['bow interior',[215,130,411,366],()=>true],
  ['fringe and brow above viewer-left eye',[389,332,534,445],(r,g)=>r<192&&g<125],
  ['viewer-right brow',[617,356,696,409],(r,g)=>r<192&&g<125],
  ['temple hair beside viewer-right eye',[702,398,729,520],(r,g)=>r<192&&g<125],
  ['viewer-left blush',meta.eyes.right.cheekBox,(r,g)=>r>=245&&g<183],
  ['viewer-right blush',meta.eyes.left.cheekBox,(r,g)=>r>=245&&g<183],
  ['nose',[569,505,610,536],()=>true],
  ['chin',[475,601,654,635],()=>true]
]
const probes=Object.fromEntries(protect.map(([name])=>[name,{samples:0,maskHits:0}]))
for(let i=0;i<w*h;i++){
  const k=4*i,x=i%w,y=Math.floor(i/w),r=orig[k],g=orig[k+1],b=orig[k+2]
  const a=Math.min(1,Math.max(0,(Math.hypot(r-key[0],g-key[1],b-key[2])-14)/34))
  reference[k+3]=Math.round(255*a)
  if(a>0&&a<1)for(let j=0;j<3;j++)reference[k+j]=Math.min(255,Math.max(0,Math.round((orig[k+j]-(1-a)*key[j])/a)))
  const recorded=neutral.data[k+3]
  stats.alphaMismatch+=Number(recorded!==reference[k+3])
  const same=orig.subarray(k,k+3).equals(neutral.data.subarray(k,k+3))
  if(recorded===255){stats.opaque++;stats.opaqueRGBChanges+=!same}
  else if(recorded===0){stats.clear++;stats.hiddenRGBChanges+=!same}
  else stats.fractional++
  if(recorded&&!reference.subarray(k,k+3).equals(neutral.data.subarray(k,k+3)))stats.visibleRGBMismatchToD3++
  if(x>=392&&x<718&&y>=296&&y<638)stats.faceRGBAChanges+=Number(neutral.data.readUInt32BE(k)!==orig.readUInt32BE(k))
  assert.equal(eyes[k],Math.max(left[k],right[k]))
  stats.unrelatedMaskOverlap += Number(left[k] > 0 && right[k] > 0)
  if(eyes[k]&&mouth[k])stats.unrelatedMaskOverlap++
  const masked=eyes[k]||mouth[k]
  for(const [name,[l,t,rgt,bot],test] of protect)if(x>=l&&x<rgt&&y>=t&&y<bot&&test(r,g,b)){
    probes[name].samples++;if(masked)probes[name].maskHits++
  }
}
for(const v of Object.values(probes))assert(v.samples>0&&v.maskHits===0)
for(const k of ['unrelatedMaskOverlap','faceRGBAChanges','opaqueRGBChanges','alphaMismatch','visibleRGBMismatchToD3','hiddenRGBChanges'])assert.equal(stats[k],0,k)
const d3PNG=PNG.sync.write({width:w,height:h,data:reference}),renderChecks={}
for(const {height,width} of meta.display){
  const p=placement(c,height,72.5,height+9)
  assert.deepEqual(p,{x:Math.round((145-width)/2),y:height+9,w:width,h:height})
  const tiles=await Promise.all([d3PNG,c.registeredNeutral.path].map(f=>sharp(f).extract(reg.characters.Girl.bounds).resize(width,height,{fit:'fill'}).png().toBuffer()))
  const perGround={}
  for(const [j,bg] of ['cream','charcoal','bedroom'].entries()){
    const plate=bg==='bedroom'?await sharp(bedroom).resize(145,height+18,{fit:'cover'}).png().toBuffer():await sharp({create:{width:145,height:height+18,channels:3,background:j?'#343137':'#fffaf2'}}).png().toBuffer()
    const rendered=await Promise.all(tiles.map(input=>sharp(plate).composite([{input,left:p.x,top:p.y-p.h}]).ensureAlpha().raw().toBuffer()))
    assert(rendered[0].equals(rendered[1]))
    const sheet=await sharp('review/gameplay-'+height+'.png').extract({left:12+j*300,top:62,width:145,height:height+18}).ensureAlpha().raw().toBuffer()
    assert(sheet.equals(rendered[1]));perGround[bg]=0
  }
  renderChecks[height]={placement:p,neutralPixelDifferences:perGround}
}
fs.writeFileSync('evidence/verification.json',JSON.stringify({upstream,assets,bedroom:reg.references.bedroom,stats,maskSupport,protectedProbes:probes,renderChecks,supported:Object.keys(c.frames),unavailable,typeCheck:'passed'},null,2)+'\n')
