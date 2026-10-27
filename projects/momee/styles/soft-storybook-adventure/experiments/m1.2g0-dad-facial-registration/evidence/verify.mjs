import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {character as c, unavailable, anatomicalEyeMasks, registration} from '../dad.ts'
import {resolveFrame,placement} from '../../m1.2f0-shared-family-facial-animation-contract/src/facial.ts'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const require=createRequire(import.meta.url),{PNG}=require('pngjs')
const root=path.resolve('../../../../../..'),web=path.resolve(root,'../app-momee/apps/web')
const sharp=createRequire(require.resolve(path.join(web,'node_modules/next/package.json')))('sharp')
const json=f=>JSON.parse(fs.readFileSync(f)),sha=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex'),png=f=>PNG.sync.read(fs.readFileSync(f))
const reg=json('../m1.2d3-family-visual-checkpoint/selection.json'),meta=json('evidence/registration.json')
const dirs=['m1.2d2-dad-shape-first-gouache','m1.2d3-family-visual-checkpoint','m1.2e0-boy-neutral-blink-mask','m1.2f1-girl-facial-registration','m1.2f7-girl-three-state-speaking','m1.2f0-shared-family-facial-animation-contract']
const upstream={}
for(const d of dirs){
  const log=execFileSync('shasum',['-a','256','-c','SHA256SUMS'],{cwd:'../'+d,encoding:'utf8'})
  upstream[d]={verifiedEntries:log.trim().split('\n').length,listSHA256:sha('../'+d+'/SHA256SUMS')}
}
const assets=[registration,...Object.values(anatomicalEyeMasks), c.canonical,c.registeredNeutral,...c.eyes.map(o=>o.mask),...c.mouth.map(o=>o.mask)]
for(const a of assets)assert.equal(sha(a.path),a.sha256)
assert.equal(path.resolve(c.canonical.path),path.resolve(root,reg.characters.Dad.source.path))
assert.equal(c.canonical.sha256,reg.characters.Dad.source.sha256)
const bedroom=path.resolve(root,reg.references.bedroom.path)
assert.equal(sha(bedroom),reg.references.bedroom.sha256)
assert.deepEqual(Object.keys(c.frames),['open/resting']);assert.deepEqual(resolveFrame(c,'open/resting'),c.registeredNeutral)
assert.equal(new Set(unavailable).size,5)
for(const eye of ['open','closed'])for(const shape of ['resting','ordinary','expressive']){
  const state=eye+'/'+shape
  if(state!=='open/resting'){assert(unavailable.includes(state));assert.throws(()=>resolveFrame(c,state),/no registered frame/)}
}
execFileSync(process.execPath,[require.resolve(path.join(web,'node_modules/typescript/bin/tsc')),'--ignoreConfig','--noEmit','--strict','--skipLibCheck','--allowImportingTsExtensions','--module','ESNext','--moduleResolution','Bundler','--target','ES2022','dad.ts'])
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
const reference=Buffer.from(orig),key=reg.characters.Dad.skyKeyRGB
const stats={unrelatedMaskOverlap:0,editableFaceRGBAChanges:0,clear:0,opaque:0,fractional:0,opaqueRGBChanges:0,alphaMismatch:0,visibleRGBMismatchToD3:0,hiddenRGBChanges:0}
const protect=[
  ['near brow',[435,218,522,275],(r,g)=>r<175&&g<135],
  ['far brow',[565,202,624,238],(r,g)=>r<175&&g<135],
  ['temple and sideburn',[377,225,430,307],(r,g)=>r<175&&g<135],
  ['hair beside far eye',[622,240,641,289],(r,g)=>r<175&&g<135],
  ['near cheek',[452,318,518,347],()=>true],
  ['far cheek',[584,296,613,337],()=>true],
  ['bridge and nose tip',[541,288,575,338],()=>true],
  ['chin',[520,378,577,397],()=>true]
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
  if((eyes[k]||mouth[k]) && recorded===255)stats.editableFaceRGBAChanges+=Number(neutral.data.readUInt32BE(k)!==orig.readUInt32BE(k))
  assert.equal(eyes[k],Math.max(left[k],right[k]))
  stats.unrelatedMaskOverlap += Number(left[k] > 0 && right[k] > 0)
  if(eyes[k]&&mouth[k])stats.unrelatedMaskOverlap++
  const masked=eyes[k]||mouth[k]
  for(const [name,[l,t,rgt,bot],test] of protect)if(x>=l&&x<rgt&&y>=t&&y<bot&&test(r,g,b)){
    probes[name].samples++;if(masked)probes[name].maskHits++
  }
}
for(const v of Object.values(probes))assert(v.samples>0&&v.maskHits===0)
for(const k of ['unrelatedMaskOverlap','editableFaceRGBAChanges','opaqueRGBChanges','alphaMismatch','visibleRGBMismatchToD3','hiddenRGBChanges'])assert.equal(stats[k],0,k)
// Confirm the three painted features fit inside their own mask, including antialiased pigment.
const covered={}
for(const [name,box,pixels,pigment] of [
  ['right',meta.eyes.right.segmentationWindow,right,(r,g,b)=>r<191||(b>178&&r-g<50)],
  ['left',meta.eyes.left.segmentationWindow,left,(r,g,b)=>r<191||(b>178&&r-g<50)],
  ['mouth',[510,344,590,370],mouth,(r,g)=>g<177&&r-g>60]
]){
  let samples=0,outside=0,partial=0,minMaskValue=255
  for(let y=box[1];y<box[3];y++)for(let x=box[0];x<box[2];x++){
    const k=(y*w+x)*4;
    if(!pigment(orig[k],orig[k+1],orig[k+2]))continue
    samples++; minMaskValue=Math.min(minMaskValue,pixels[k]); outside+=pixels[k]===0; partial+=pixels[k]<255
  }
  assert.equal(outside,0,name);assert.equal(partial,0,name);covered[name]={samples,minMaskValue,partial,outside}
}
for(let i=0;i<w*h;i++)if(eyes[4*i]||mouth[4*i])assert.equal(neutral.data[4*i+3],255)
assert.deepEqual([c.crop.x,c.crop.y,c.crop.x+c.crop.width,c.crop.y+c.crop.height],meta.standing)
assert.deepEqual(c.sole,meta.sole)
const momRef=reg.characters.Mom.reviewDerivative
assert.equal(sha(path.join(root,momRef.path)),momRef.sha256)
for(const [who,x,y,width,height] of [['Dad',28,32,134,388],['Mom',211,52,162,368]]){
  const placement=json('../m1.2d3-family-visual-checkpoint/review/placements.json')['family-lineup'].placements[who]
  const region={width,height}
  const actual=await sharp('review/adult-portrait.png').extract({...region,left:x,top:y}).removeAlpha().raw().toBuffer()
  const expected=await sharp('../m1.2d3-family-visual-checkpoint/review/family-lineup.png').extract({...region,left:placement.left,top:placement.top}).removeAlpha().raw().toBuffer()
  assert(actual.equals(expected),who+' portrait disagrees with approved D3 lineup')
}
const d3PNG=PNG.sync.write({width:w,height:h,data:reference}),renderChecks={}
for(const {height,width} of meta.display){
  const p=placement(c,height,72.5,height+9)
  assert.deepEqual(p,{x:Math.round((145-width)/2),y:height+9,w:width,h:height})
  const tiles=await Promise.all([d3PNG,c.registeredNeutral.path].map(f=>sharp(f).extract(reg.characters.Dad.bounds).resize(width,height,{fit:'fill'}).png().toBuffer()))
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
fs.writeFileSync('evidence/verification.json',JSON.stringify({upstream,assets,bedroom:reg.references.bedroom,stats,covered,portraitDifferences:{Dad:0,Mom:0},maskSupport,protectedProbes:probes,renderChecks,supported:Object.keys(c.frames),unavailable,typeCheck:'passed'},null,2)+'\n')
