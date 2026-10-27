const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')
const {PNG} = require('pngjs')
process.chdir(path.resolve(__dirname, '..'))
const root = path.resolve('../../../../../..')
const sharp = require('node:module').createRequire(require.resolve(path.join(root, '../app-momee/apps/web/node_modules/next/package.json')))('sharp')
const registry = require(path.resolve('../m1.2d3-family-visual-checkpoint/selection.json'))
const dad = registry.characters.Dad
function asset(file) {
  return {path:file, sha256:createHash('sha256').update(fs.readFileSync(file)).digest('hex')}
}
const canonical = asset(path.relative('.', path.join(root, dad.source.path)))
assert.equal(canonical.sha256, dad.source.sha256)
const {width, height, data} = PNG.sync.read(fs.readFileSync(canonical.path))
const size = width * height
const byte = x => Math.max(0, Math.min(255, Math.round(x)))
const neutral = Buffer.from(data), alpha = Buffer.alloc(size)
for (let i=0; i<size; i++) {
  const k=i*4, key=dad.skyKeyRGB
  assert.equal(data[k+3], 255)
  const distance=Math.hypot(data[k]-key[0],data[k+1]-key[1],data[k+2]-key[2])
  const a=Math.max(0,Math.min(1,(distance-14)/34))
  alpha[i]=neutral[k+3]=byte(a*255)
  if (alpha[i]>0 && alpha[i]<255) for(let c=0;c<3;c++) neutral[k+c]=byte((data[k+c]-(1-a)*key[c])/a)
}
fs.writeFileSync('neutral/registered.png',PNG.sync.write({width,height,data:neutral}))
function extent(values, threshold=1) {
  let x0=width, y0=height, x1=0, y1=0, count=0
  for(let i=0;i<size;i++) if(values[i]>=threshold) {
    const x=i%width, y=Math.floor(i/width)
    x0=Math.min(x0,x); y0=Math.min(y0,y); x1=Math.max(x1,x+1); y1=Math.max(y1,y+1); count++
  }
  return {rect:[x0,y0,x1,y1],count}
}
function sample(box,predicate) {
  const points=Buffer.alloc(size)
  let sx=0,sy=0,n=0
  for(let y=box[1];y<box[3];y++) for(let x=box[0];x<box[2];x++) {
    const i=y*width+x
    if(predicate(data[i*4],data[i*4+1],data[i*4+2])) {points[i]=255;sx+=x;sy+=y;n++}
  }
  assert(n)
  return {points,bounds:extent(points),centroid:[sx/n,sy/n]}
}
const contours = {
  right:'M452 293 C460 283 484 275 499 274 C509 273 515 275 517 282 Q518 285 515 287 C519 300 511 311 497 314 Q473 317 461 304 C458 301 451 300 452 293 Z',
  left:'M571 271 C574 261 591 251 601 250 Q614 247 622 254 Q623 257 620 262 C619 275 613 289 601 292 Q585 297 576 286 Q571 281 573 276 Q570 275 571 271 Z',
  mouth:'M512 357 Q514 351 523 353 C539 358 562 355 576 346 Q582 340 587 346 Q590 352 583 358 C572 371 549 376 531 370 Q515 367 512 361 Z'
}
function saveMask(name, pixels){
  fs.writeFileSync('masks/'+name+'.png', PNG.sync.write({width,height,data:pixels},{colorType:0,inputColorType:0,inputHasAlpha:false}))
}
async function mask(name, tile){
  const [x,y,w,h]=tile
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w*4+'" height="'+h*4+'" viewBox="'+[x,y,w,h].join(' ')+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/><path fill="white" d="'+contours[name]+'"/></svg>'
  const bytes=await sharp(Buffer.from(svg)).resize(w,h,{kernel:'linear'}).blur(.65).greyscale().raw().toBuffer()
  // Retain a soft outer rim while granting full replacement on painted lash and sclera samples.
  for(let i=0;i<bytes.length;i++) bytes[i]=byte(bytes[i]*255/215)
  const full=Buffer.alloc(size)
  for(let row=0;row<h;row++)bytes.copy(full,(y+row)*width+x,row*w,(row+1)*w)
  saveMask(name,full)
  return full
}
const middle=([l,t,r,b])=>[(l+r-1)/2,(t+b-1)/2]
async function main(){
  const right=await mask('right',[440,264,90,65]), left=await mask('left',[563,239,70,65]), mouth=await mask('mouth',[505,334,92,56])
  const union=Buffer.from(left.map((v,i)=>Math.max(v,right[i])))
  saveMask('eyes',union)
  function eye(box,glintBox,mask){
    // Isolate lash, iris and pale sclera in a visually delimited source window.
    const paint=sample(box,(r,g,b)=>r<191 || (b>178 && r-g<50))
    const glint=sample(glintBox,(r,g,b)=>r>210 && g>175 && b>135)
    return {paint:paint.bounds,paintBoxCentre:middle(paint.bounds.rect),catchlight:glint.centroid,
      segmentationWindow:box,catchlightWindow:glintBox,support:extent(mask),solid:extent(mask,255)}
  }
  const eyes={right:eye([449,275,521,316],[492,288,502,297],right),left:eye([571,252,622,293],[589,267,598,276],left)}
  const pigment=sample([510,344,590,370],(r,g,b)=>g<177 && r-g>60)
  const standing=extent(alpha,128).rect
  assert.deepEqual(standing,[248,37,755,1509])
  const crop={x:248,y:37,width:507,height:1472},sole=[501.5,1509]
  const heights=[299,255,191]
  const display=heights.map(height=>{const width=Math.round(crop.width*height/crop.height);return {height,width,scaleX:width/crop.width,scaleY:height/crop.height,soleLocal:[width/2,height]}})
  const R=eyes.right.paintBoxCentre,L=eyes.left.paintBoxCentre
  const meta={canonical:dad.source,canvas:[width,height],coordinateSystem:'Native pixels, x right, y down. Bounds are [left,top,rightExclusive,bottomExclusive]. Centers use pixel indices. Sole uses the lower pixel edge.',
    visibleAlpha:extent(alpha),standing,crop,sole,lastSoleRow:1508,display,
    headEstimate:[306,37,665,411],visibleFaceEstimate:[417,147,628,411],
    boundsMeaning:'Head includes hair and ears down to the chin. Face describes exposed forehead, cheek and chin excluding ears and hair. Both are approximate enclosing rectangles, not cutouts.',
    eyes,eyeBoxLineDegrees:Math.atan2(L[1]-R[1],L[0]-R[0])*180/Math.PI,
    orientation:'Three-quarter turn toward viewer-right with gently bowed head. Viewer-left cheek and eye are broader. Downward, viewer-right gaze.',
    mouth:{paint:pigment.bounds,centre:middle(pigment.bounds.rect),support:extent(mouth),solid:extent(mouth,255)},
    contours,maskMethod:'Native vector paths sampled at 4x, linear reduction, 0.65-pixel Gaussian edge. Ramp reaches full permission at pre-normalization value 215/255. Grayscale permission from 0 to 255. Combined eyes are the pixelwise maximum.',
    paintMeasurement:'Eye paint bounds measure dark eyelid/iris or pale sclera in each window. Mouth bounds measure warm coral pigment with G<177 and R-G>60. Soft texture beyond the measured pigment is included in mask margins.',
    combinedEyeSupport:extent(union),skyKeyRGB:dad.skyKeyRGB}
  fs.writeFileSync('evidence/registration.json',JSON.stringify(meta,null,2)+'\n')
  const ref=name=>asset('masks/'+name+'.png')
  const reg=asset('neutral/registered.png')
  const config={name:'Dad B',canonical,registeredNeutral:reg,canvas:[width,height],crop,sole,heights,
    eyes:[{x:0,y:0,mask:ref('eyes')}],mouth:[{x:0,y:0,mask:ref('mouth')}],frames:{'open/resting':reg}}
  fs.writeFileSync('dad.ts', "import type { Character, Pose } from '../m1.2f0-shared-family-facial-animation-contract/src/facial.ts'\n\n// Paths resolve from the G0 experiment root.\nexport const character: Character = "+JSON.stringify(config,null,2)+"\n\nexport const registration = "+JSON.stringify(asset('evidence/registration.json'),null,2)+"\nexport const anatomicalEyeMasks = "+JSON.stringify({left:ref('left'),right:ref('right')},null,2)+"\nexport const unavailable: readonly Pose[] = ['closed/resting', 'open/ordinary', 'closed/ordinary', 'open/expressive', 'closed/expressive']\n")
}
main().catch(error=>{console.error(error);process.exitCode=1})
