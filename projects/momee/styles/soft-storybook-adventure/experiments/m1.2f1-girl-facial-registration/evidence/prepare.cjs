const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {PNG}=require('pngjs');
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve('../../../../../..');
const sharp=require('node:module').createRequire(require.resolve(path.resolve(root,'../app-momee/apps/web/node_modules/next/package.json')))('sharp');
const registry=require(path.resolve('../m1.2d3-family-visual-checkpoint/selection.json'));
const girl=registry.characters.Girl,source=path.join(root,girl.source.path);
const read=f=>fs.readFileSync(f),hash=f=>createHash('sha256').update(read(f)).digest('hex');
assert.equal(hash(source),girl.source.sha256);
const original=PNG.sync.read(read(source)),{width:w,height:h,data:rgb}=original;
const size=w*h,ix=(x,y)=>y*w+x,at=(x,y,c)=>rgb[ix(x,y)*4+c];
const result=Buffer.from(rgb),alpha=Buffer.alloc(size),byte=v=>Math.max(0,Math.min(255,Math.round(v)));
const matte={clear:0,partial:0,opaque:0,alphaChanges:0,opaqueRGBChanges:0,partialRGBChanges:0,hiddenRGBChanges:0,partialMaxReblendError:0};
for(let i=0;i<size;i++){
  const k=i*4,key=girl.skyKeyRGB;
  assert.equal(rgb[k+3],255);
  const d=Math.hypot(rgb[k]-key[0],rgb[k+1]-key[1],rgb[k+2]-key[2]);
  const a=Math.min(1,Math.max(0,(d-14)/34));
  alpha[i]=result[k+3]=Math.round(255*a);
  if(alpha[i]>0&&alpha[i]<255)for(let c=0;c<3;c++)result[k+c]=byte((rgb[k+c]-(1-a)*key[c])/a);
  const different=[0,1,2].some(c=>rgb[k+c]!==result[k+c]);
  if(alpha[i]===255){matte.opaque++;matte.opaqueRGBChanges+=different;}
  else if(!alpha[i]){matte.clear++;matte.hiddenRGBChanges+=different;}
  else{
    matte.partial++;matte.partialRGBChanges+=different;
    for(let c=0;c<3;c++)matte.partialMaxReblendError=Math.max(matte.partialMaxReblendError,Math.abs(rgb[k+c]-byte((result[k+c]*alpha[i]+key[c]*(255-alpha[i]))/255)));
  }
}
matte.alphaChanges=matte.clear+matte.partial;
function bounds(data,threshold=1){
  let left=w,top=h,right=0,bottom=0,count=0;
  for(let i=0;i<size;i++)if(data[i]>=threshold){
    const x=i%w,y=Math.floor(i/w);
    left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);count++;
  }
  return {rect:[left,top,right,bottom],count};
}
const crop=girl.bounds,standing=bounds(alpha,128).rect;
assert.deepEqual(standing,[crop.left,crop.top,crop.left+crop.width,crop.top+crop.height]);
function savePNG(f,data,gray=false){
  const options=gray?{colorType:0,inputColorType:0,inputHasAlpha:false}:{};
  fs.writeFileSync(f,PNG.sync.write({width:w,height:h,data},options));
}
savePNG('neutral/registered.png',result);
function inside(poly,x,y){
  let hit=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j];
    if((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a) hit=!hit;
  }
  return hit;
}
const eyes={
  right:{search:[[419,488],[426,470],[441,453],[458,445],[476,441],[496,444],[515,453],[527,469],[533,488],[535,505],[529,523],[515,534],[485,538],[450,537],[431,527],[419,508]],glintBox:[490,468,512,489],cheekBox:[424,529,511,596]},
  left:{search:[[615,462],[619,443],[629,430],[645,421],[666,418],[683,423],[694,436],[697,448],[703,448],[701,460],[690,482],[686,499],[675,509],[647,513],[624,507],[616,490]],glintBox:[642,448,662,472],cheekBox:[641,502,717,566]}
};
function eyeMask(spec){
  const seeds=Buffer.alloc(size);
  const xs=spec.search.map(p=>p[0]),ys=spec.search.map(p=>p[1]);
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
  for(let y=t;y<=b;y++)for(let x=l;x<=r;x++)if(inside(spec.search,x+.5,y+.5)){
    const R=at(x,y,0),G=at(x,y,1),B=at(x,y,2);
    if(R<224 || (B>=172 && G>=205 && R-G<50))seeds[ix(x,y)]=1;
  }
  // Keep the connected eye, excluding isolated pale skin samples in the search window.
  let largest=[];
  for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
    const i=ix(x,y);if(!seeds[i])continue;
    const comp=[i];seeds[i]=0;
    for(let j=0;j<comp.length;j++)for(const off of [-1,1,-w,w,-w-1,-w+1,w-1,w+1]){
      const n=comp[j]+off;if(!seeds[n])continue;seeds[n]=0;comp.push(n);
    }
    if(comp.length>largest.length)largest=comp;
  }
  const core=Buffer.alloc(size);
  for(const i of largest)core[i]=255;
  for(let y=t;y<=b;y++){
    let a=r+1,z=l-1;
    for(let x=l;x<=r;x++)if(core[ix(x,y)]){a=Math.min(a,x);z=Math.max(z,x);}
    for(let x=a;x<=z;x++)core[ix(x,y)]=255;
  }
  const mask=Buffer.from(core);
  const [cl,ct,cr,cb]=spec.cheekBox;
  const blush=(x,y)=>x>=cl&&x<cr&&y>=ct&&y<cb&&at(x,y,0)>=245&&at(x,y,1)<183;
  for(let y=t-4;y<=b+4;y++)for(let x=l-4;x<=r+4;x++){
    const i=ix(x,y);if(core[i])continue;
    // Short continuous rim around the lash. Taper early when cheek pigment approaches.
    let dist=5;
    for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++)if(core[i+dy*w+dx])dist=Math.min(dist,Math.hypot(dx,dy));
    if(dist>=3.5)continue;
    let clearance=3;
    for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(blush(x+dx,y+dy))clearance=Math.min(clearance,Math.hypot(dx,dy));
    mask[i]=byte(255*Math.min(1,(3.5-dist)/2.5)*Math.min(1,clearance/2.5));
  }
  const [x1,y1,x2,y2]=spec.glintBox;let sx=0,sy=0,n=0;
  for(let y=y1;y<y2;y++)for(let x=x1;x<x2;x++)
    if(at(x,y,0)>230&&at(x,y,1)>191&&at(x,y,2)>145&&core[ix(x,y)]){
      sx+=x;sy+=y;n++;
    }
  assert(n>20);
  const paint=bounds(core),[a,c,z,d]=paint.rect;
  Object.assign(spec,{paint,paintBoxCentre:[(a+z-1)/2,(c+d-1)/2],catchlight:[sx/n,sy/n],glintPixels:n,support:bounds(mask),solid:bounds(mask,255)});
  return mask;
}
const right=eyeMask(eyes.right),left=eyeMask(eyes.left);
const combined=Buffer.from(right.map((v,i)=>Math.max(v,left[i])));
savePNG('masks/right.png',right,true);savePNG('masks/left.png',left,true);savePNG('masks/eyes.png',combined,true);
const mouthInk=Buffer.alloc(size);
for(let y=545;y<589;y++)for(let x=546;x<628;x++){
  if(at(x,y,1)<160 && at(x,y,0)-at(x,y,1)>65)mouthInk[ix(x,y)]=255;
}
const mouthPaint=bounds(mouthInk);
(async()=>{
  const mouthPath='M 546 562 C 547 555 554 551 564 553 C 577 556 598 553 608 547 C 615 542 625 541 627 548 C 631 562 619 581 601 587 C 582 594 564 590 554 580 Q 545 571 546 562 Z';
  const tile=await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="408" height="248" viewBox="537 536 102 62"><rect x="537" y="536" width="102" height="62"/><path d="'+mouthPath+'" fill="white"/></svg>')).resize(102,62).blur(.85).greyscale().raw().toBuffer();
  const mouth=Buffer.alloc(size);
  for(let y=0;y<62;y++)tile.copy(mouth,ix(537,536+y),y*102,(y+1)*102);
  savePNG('masks/mouth.png',mouth,true);
  for(let i=0;i<size;i++){
    if(mouthInk[i])assert.equal(mouth[i],255,'smile pigment outside full coverage');
    assert(!(right[i]&&left[i]) && !(mouth[i]&&combined[i]));
    if(mouth[i]||combined[i])assert.equal(alpha[i],255);
  }
  const [l,t,r,b]=mouthPaint.rect;
  const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
  const meta={canonical:girl.source,canvas:[w,h],coordinateSystem:'Top-left native pixels, x right, y down. Rectangles [left,top,rightExclusive,bottomExclusive]. Landmarks in pixel indices. Sole is a pixel-edge anchor.',
    standing,visibleFaceEstimate:[392,296,718,638],faceEstimateMeaning:'Approximate exposed facial oval from fringe/temple to chin, excluding ears, hair and bow. Irregular outline inside this box.',
    sole:[(standing[0]+standing[2])/2,standing[3]],lastSoleRow:standing[3]-1,
    eyes,eyeBoxLineDegrees:angle(eyes.right.paintBoxCentre,eyes.left.paintBoxCentre),catchlightLineDegrees:angle(eyes.right.catchlight,eyes.left.catchlight),
    orientation:'Image-right eye is higher. Face is slightly turned toward image-right. Sclera is more exposed on the image-left side of the irises; gaze follows image-right. Angles describe the painting plane.',
    mouth:{paint:mouthPaint,centre:[(l+r-1)/2,(t+b-1)/2],support:bounds(mouth),solid:bounds(mouth,255),path:mouthPath},
    combinedEyeSupport:bounds(combined),key:girl.skyKeyRGB,matte,display:[206,176,132].map(height=>{const width=Math.round(crop.width*height/crop.height);return {height,width,scaleX:width/crop.width,scaleY:height/crop.height,soleLocal:[width/2,height]};})};
  fs.writeFileSync('evidence/registration.json',JSON.stringify(meta,null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1});
