const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const {PNG} = require('pngjs');
process.chdir(path.join(__dirname,'..'));
const repository = path.resolve('../../../../../..');
const family = '../m1.2d3-family-visual-checkpoint';
const registryPath=family+'/selection.json';
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const read = p => fs.readFileSync(p);
const registry = JSON.parse(read(registryPath));
const boy = registry.characters.Boy;
const verified={};
function verifyRefs(node) {
  if(node.path && node.sha256){
    assert.equal(sha(read(path.join(repository,node.path))),node.sha256,node.path);
    verified[node.path]=node.sha256;
  }
  for(const v of Object.values(node)) if(v && typeof v==='object') verifyRefs(v);
}
verifyRefs(registry);
const srcFile=path.join(repository,boy.source.path);
const d0=JSON.parse(read(path.join(repository,boy.provenance)));
assert.equal(d0.outputs.find(o=>o.candidate==='B').sha256,boy.source.sha256);
const src=PNG.sync.read(read(srcFile));
const {width:w,height:h,data:rgb}=src;
const total=w*h;
const index=(x,y)=>y*w+x;
const at=(x,y,c)=>rgb[index(x,y)*4+c];
const clamp=x=>Math.max(0,Math.min(255,Math.round(x)));
const neutral=Buffer.from(rgb);
const sizes=[206,176,132];
const key=boy.skyKeyRGB;
const matte={opaque:0,clear:0,partial:0,opaqueRGBChanges:0,sourceRGBChangesAtPartial:0,partialMaxReblendError:0};
for(let i=0;i<total;i++){
  const p=4*i;
  assert.equal(rgb[p+3],255);
  const dist=Math.hypot(rgb[p]-key[0],rgb[p+1]-key[1],rgb[p+2]-key[2]);
  const a=Math.min(1,Math.max(0,(dist-14)/34));
  neutral[p+3]=Math.round(255*a);
  if(a>0 && a<1) for(let c=0;c<3;c++) neutral[p+c]=clamp((rgb[p+c]-(1-a)*key[c])/a);
  const alpha=neutral[p+3];
  if(alpha===255) matte.opaque++;
  else if(alpha===0) matte.clear++;
  else matte.partial++;
  const changed=rgb[p]!==neutral[p]||rgb[p+1]!==neutral[p+1]||rgb[p+2]!==neutral[p+2];
  if(alpha===255 && changed) matte.opaqueRGBChanges++;
  if(alpha>0 && alpha<255){
    if(changed) matte.sourceRGBChangesAtPartial++;
    for(let c=0;c<3;c++){
      const blended=clamp((neutral[p+c]*alpha+key[c]*(255-alpha))/255);
      matte.partialMaxReblendError=Math.max(matte.partialMaxReblendError,Math.abs(blended-rgb[p+c]));
    }
  }
}
const save=(file,data)=>fs.writeFileSync(file,data);
save('neutral/registered.png',PNG.sync.write({width:w,height:h,data:neutral}));
const reopened=PNG.sync.read(read('neutral/registered.png'));
assert(reopened.data.equals(neutral));
function bounds(buf,level=1){
  let l=w,t=h,r=0,b=0,count=0;
  for(let i=0;i<total;i++) if(buf[i]>=level){
    const y=Math.floor(i/w),x=i-y*w;
    l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);count++;
  }
  return {rect:[l,t,r+1,b+1],count};
}
const alpha=Buffer.alloc(total);
for(let i=0;i<total;i++)alpha[i]=neutral[i*4+3];
const standing=bounds(alpha,128).rect;
assert.deepEqual(standing,[172,31,819,1505]);
// Restrict detection to the visible lid/sclera contour of THIS eye. Use row
// spans to include the shaded sclera between the lid and iris, as in Mom B0.
const eyes={
 left:{side:'viewer right',window:[[594,404],[603,389],[621,376],[643,374],[664,379],[681,394],[692,416],[690,434],[679,449],[669,463],[652,472],[631,477],[614,475],[601,463],[593,447]],seed:[628,435],crease:[[598,384],[599,376],[603,372],[611,369],[622,368],[624,370],[615,373],[607,379]],highlightBox:[606,405,625,428],corners:{outerLidTip:[681,430],innerLidTip:[598,412]},sample:[626,436]},
 right:{side:'viewer left',window:[[378,450],[384,434],[397,417],[417,403],[436,398],[454,401],[470,407],[481,422],[487,443],[488,470],[482,487],[471,497],[454,502],[432,502],[413,497],[398,488],[386,474],[379,463]],seed:[451,457],crease:[[435,390],[441,388],[450,388],[458,390],[465,393],[467,397],[465,398],[456,394],[446,392]],highlightBox:[447,426,469,449],corners:{outerLidTip:[390,468],innerLidTip:[478,429]},sample:[452,458]}
};
function contains(poly,x,y){
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j];
    if((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
  }
  return inside;
}
function polygonBox(points){
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  return [Math.min(...xs),Math.min(...ys),Math.max(...xs)+1,Math.max(...ys)+1];
}
function visit(rect,fn){for(let y=rect[1];y<rect[3];y++)for(let x=rect[0];x<rect[2];x++)fn(x,y,index(x,y));}
function buildMask(id,eye){
  const core=Buffer.alloc(total),candidate=Buffer.alloc(total),mask=Buffer.alloc(total);
  const search=polygonBox(eye.window);
  visit(search,(x,y,i)=>{
    // Warm antialiasing at a tapered lash can be lighter than the iris.
    // Stop that test above the cheek contact on the lower contour.
    const warmEdge=y<(id==='right'?489:464) && at(x,y,0)<249 && at(x,y,1)<181;
    if(contains(eye.window,x+.5,y+.5) && (at(x,y,0)<215 || at(x,y,2)>174 && at(x,y,1)>205 || warmEdge))candidate[i]=1;
  });
  const queue=[index(...eye.seed)];core[queue[0]]=1;assert(candidate[queue[0]]);
  for(let j=0;j<queue.length;j++)for(const dy of [-1,0,1])for(const dx of [-1,0,1]){
    const n=queue[j]+dy*w+dx;
    if(candidate[n]&&!core[n]){core[n]=1;queue.push(n);}
  }
  for(let y=search[1];y<search[3];y++){
    let x0=w,x1=-1;
    for(let x=search[0];x<search[2];x++)if(core[index(x,y)]){x0=Math.min(x0,x);x1=x;}
    if(x1>=x0)core.fill(1,index(x0,y),index(x1+1,y));
  }
  // The separate peach crease sits above the upper lid. On anatomical right
  // its upper margin borders the warm shadow immediately under the fringe.
  visit(polygonBox(eye.crease),(x,y,i)=>{
    if(contains(eye.crease,x+.5,y+.5)&&at(x,y,0)>=224 && at(x,y,1)>=125)core[i]=1;
  });
  const limits=bounds(core).rect;
  const region=[limits[0]-6,limits[1]-6,limits[2]+6,limits[3]+6];
  visit(region,(x,y,i)=>{
    if(core[i]){mask[i]=255;return;}
    if(at(x,y,0)<238||at(x,y,1)<182) return;
    let dist=6;
    for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++)if(core[i+dy*w+dx])dist=Math.min(dist,Math.hypot(dx,dy));
    mask[i]=clamp(255*Math.min(1,(5-dist)/4)); // 1 px full margin, reaches black at distance 5.
  });
  let sx=0,sy=0,n=0;
  visit(eye.highlightBox,(x,y,i)=>{
    if(at(x,y,0)>235 && at(x,y,1)>203 && at(x,y,2)>165){
      sx+=x;sy+=y;n++;assert.equal(mask[i],255);
    }
  });
  assert(n>30);
  eye.highlightCentre=[sx/n,sy/n];eye.highlightPixelCount=n;
  eye.support=bounds(mask);eye.solid=bounds(mask,255);
  eye.featherPixels=eye.support.count-eye.solid.count;
  const png=PNG.sync.write({width:w,height:h,data:mask},{colorType:0,inputColorType:0,inputHasAlpha:false});
  save('masks/'+id+'.png',png);
  const decoded=PNG.sync.read(png);
  assert.equal(decoded.colorType,0);
  for(let i=0;i<total;i++)assert.equal(decoded.data[4*i],mask[i]);
  return mask;
}
const left=buildMask('left',eyes.left),right=buildMask('right',eyes.right);
const combined=Buffer.alloc(total);
let maskRGBChanges=0;
for(let i=0;i<total;i++){
  assert(!(left[i]&&right[i]));
  combined[i]=Math.max(left[i],right[i]);
  if(combined[i]){assert.equal(alpha[i],255);if(!rgb.subarray(4*i,4*i+3).equals(neutral.subarray(4*i,4*i+3)))maskRGBChanges++;}
}
for(const [id,mask] of [['left',left],['right',right]]){
  const eye=eyes[id];
  for(const point of [eye.sample,...Object.values(eye.corners)])assert.equal(mask[index(...point)],255,id+' painted landmark '+point);
}
const cheekChecks={};
for(const [side,rect] of [['left',[637,467,720,534]],['right',[384,498,471,574]]]){
  let checked=0,overlap=0;
  visit(rect,(x,y,i)=>{
    if(at(x,y,0)>=247 && at(x,y,1)<182){checked++;if(combined[i])overlap++;}
  });
  assert.equal(overlap,0,side+' cheek pigment');
  cheekChecks[side]={rect,checked,overlap,rule:'R >= 247 and G < 182'};
}
const union=PNG.sync.write({width:w,height:h,data:combined},{colorType:0,inputColorType:0,inputHasAlpha:false});
save('masks/combined.png',union);
const decodedUnion=PNG.sync.read(read('masks/combined.png'));
for(let i=0;i<total;i++)assert.equal(decodedUnion.data[4*i],combined[i]);
const protectedRects={visibleBrow:[583,313,660,350],nose:[535,472,572,494],mouth:[489,511,611,582],rightCheekInterior:[412,510,451,542],leftCheekInterior:[647,481,687,516],forelock:[444,357,485,383]};
for(const rect of Object.values(protectedRects))visit(rect,(_x,_y,i)=>assert.equal(combined[i],0));
let faceChanges=0;
const faceControl=[390,399,690,554];
visit(faceControl,(_x,_y,i)=>{for(let c=0;c<4;c++)if(rgb[i*4+c]!==neutral[i*4+c]){faceChanges++;break;}});
assert.deepEqual([matte.opaqueRGBChanges,maskRGBChanges,faceChanges],[0,0,0]);
const [a,b]=[eyes.right,eyes.left].map(e=>e.highlightCentre);
const angle=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
const metadata={canonical:boy.source,canonicalProvenance:boy.provenance,registrySHA256:sha(read(registryPath)),registryVerified:verified,
 coordinates:'Source pixel indices from top left, x right, y down. Rectangles [left,top,rightExclusive,bottomExclusive]. No rotation, translation or scale between source, neutral and masks.',
 canvas:[w,h],standingBoundsAtHalfAlpha:standing,standingRasterHeight:1474,standingSpan:1473,soleRow:1504,soleAnchorAtBottomEdge:[495.5,1505],
 headEnvelopeIncludingHairAndEars:[172,31,819,619],approxVisibleFaceEnvelopeIncludingEars:[284,250,762,619],chin:[534,618],nose:[552,482],mouthCentre:[551,548],browInnerEnd:[596,325],
 eyes,eyeLine:{measurement:'Centroid of each isolated cream catchlight, viewer left to viewer right',angleDegrees:angle,deltaY:b[1]-a[1]},
 maskModel:'Single-channel uint8 linear weights. Connected lid/iris/sclera within native contour, scanline fill, separate local crease, one-pixel solid rim and four-pixel feather limited to light skin outside core.',
 matte,protectedRects,cheekChecks,faceControl,faceChanges,maskRGBChanges,combinedSupport:bounds(combined),display:sizes.map(height=>({height,scale:height/1474,crop:standing,transform:'Pixel-edge coordinates. Display x=(x-172)*roundedWidth/647; y=(y-31)*height/1474. Overlays composited natively before the same resize.'}))};
save('evidence/registration.json',JSON.stringify(metadata,null,2)+'\n');
console.log(JSON.stringify({matte,eyes:Object.fromEntries(Object.entries(eyes).map(([k,v])=>[k,[v.support,v.solid,v.highlightCentre]])),angle}));
