// Register one generated distal sleeve and hand to the C1a shoulder, elbow and wrist.
const assert=require('node:assert/strict');
const s=require('./source.cjs');
const {fs,PNG,blank,index,crop,read,write,proximal,project,sm,em,meta,assemble,source}=s;
const W=1088,H=1576;
const donor=read('originals/edit-02.png');
const native=[meta.anchors.shoulder,project(meta.anchors.elbow,sm),project(meta.anchors.wrist,em)];
// The shoulder centre, inside of the round elbow, and slanted wrist entry on edit 02.
const points=[[166,345],[336,781],[853,709]];
const ease=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const lerp=(a,b,t)=>a+(b-a)*t;
function clean(im){
  const n=im.width*im.height, labels=new Int32Array(n),queue=new Int32Array(n);
  let label=0,largest=0,main=0;
  for(let i=0;i<n;i++){
    if(labels[i]||im.data[i*4+3]<8)continue;
    labels[i]=++label;queue[0]=i;let count=1;
    for(let k=0;k<count;k++){
      const pos=queue[k],x=pos%im.width,y=Math.floor(pos/im.width);
      for(let yy=Math.max(0,y-1);yy<=Math.min(im.height-1,y+1);yy++)
        for(let xx=Math.max(0,x-1);xx<=Math.min(im.width-1,x+1);xx++){
          const j=yy*im.width+xx;if(labels[j]||im.data[4*j+3]<8)continue;labels[j]=label;queue[count++]=j;
        }
    }
    if(count>largest){largest=count;main=label}
  }
  for(let j=0;j<n;j++)if(labels[j]!==main&&im.data[4*j+3]){
    const x=j%im.width,y=Math.floor(j/im.width);let near=false;
    for(let b=Math.max(0,y-1);b<=Math.min(im.height-1,y+1);b++)for(let a=Math.max(0,x-1);a<=Math.min(im.width-1,x+1);a++)
      if(labels[b*im.width+a]===main)near=true;
    if(!near)im.data.fill(0,4*j,4*j+4);
  }
}
clean(donor);
const [[ax,ay],[bx,by],[cx,cy]]=native;
const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
function map(x,y){
  const u=((x-ax)*(cy-ay)-(cx-ax)*(y-ay))/det,v=((bx-ax)*(y-ay)-(by-ay)*(x-ax))/det;
  const p=points[0].map((val,i)=>val+u*(points[1][i]-val)+v*(points[2][i]-val));
  // The hand receives a uniform scale. The change of registration falls inside the sleeve.
  const t=ease(cx-55,cx-14,x), angle=3*Math.PI/180;
  const dx=x-cx,dy=y-cy,k=.353;
  return [lerp(p[0],points[2][0]+(dx*Math.cos(angle)+dy*Math.sin(angle))/k,t),
          lerp(p[1],points[2][1]+(-dx*Math.sin(angle)+dy*Math.cos(angle))/k,t)];
}
function sampleFrom(im,x,y,out,weight=1){
  const x0=Math.floor(x),y0=Math.floor(y);
  for(let yy=y0;yy<=y0+1;yy++)for(let xx=x0;xx<=x0+1;xx++){
    if(xx<0||yy<0||xx>=im.width||yy>=im.height)continue;
    const i=index(im,xx,yy),a=im.data[i+3]*weight*(1-Math.abs(x-xx))*(1-Math.abs(y-yy));
    out[3]+=a;for(let c=0;c<3;c++)out[c]+=im.data[i+c]*a;
  }
}
function put(im,i,sum){
  if(sum[3]<.5)return;
  for(let c=0;c<3;c++)im.data[i+c]=Math.round(sum[c]/sum[3]);
  im.data[i+3]=Math.round(sum[3]);
}
const registered=blank(W,H);
for(let y=525;y<820;y++)for(let x=605;x<W;x++){
  const rgba=[0,0,0,0];
  for(const dy of [-1/3,0,1/3])for(const dx of [-1/3,0,1/3]){
    const [u,v]=map(x+dx,y+dy);sampleFrom(donor,u,v,rgba,1/9);
  }put(registered,index(registered,x,y),rgba);
}
function edges(im,y){
  const xs=[];for(let x=620;x<785;x++)if(im.data[index(im,x,y)+3]>=128)xs.push(x);
  assert(xs.length>0);return [xs[0],xs.at(-1)];
}
const arm=blank(W,H);
for(let y=525;y<820;y++){
  const blendZone=y>=610&&y<=674;
  const a=blendZone?edges(proximal,y):[],b=blendZone?edges(registered,y):[];
  for(let x=605;x<W;x++){
    const f=Math.max(ease(610,649,y),ease(760,784,x));
    let xx=x;
    if(blendZone&&x<784){
      const aligned=b[0]+(x-a[0])*(b[1]-b[0])/(a[1]-a[0]);
      xx=lerp(aligned,x,Math.max(ease(641,674,y),ease(760,784,x)));
    }
    const rgba=[0,0,0,0];sampleFrom(proximal,x,y,rgba,1-f);sampleFrom(registered,xx,y,rgba,f);
    put(arm,index(arm,x,y),rgba);
  }
}
// Ease the inside sleeve contour across the two different upper-sleeve widths.
const joined=crop(arm,0,0,W,H);
for(let y=626;y<=698;y++){
  const [oldLeft,right]=edges(joined,y);
  const left=668+4*((y-626)/72)**2;
  for(let x=642;x<right;x++){
    const xx=oldLeft+(x-left)*(right-oldLeft)/(right-left);
    const rgba=[0,0,0,0],i=index(arm,x,y);
    sampleFrom(joined,xx,y,rgba);arm.data.fill(0,i,i+4);put(arm,i,rgba);
  }
}
let l=W,t=H,r=0,b=0;for(let y=525;y<820;y++)for(let x=605;x<W;x++)if(arm.data[index(arm,x,y)+3]){
  l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
}
assert(r<W-3&&t>525&&b<818);
const bounds=[l,t,r-l+1,b-t+1];
function composite(limb){
  const out=blank(W,H), core=assemble(crop(limb,0,0,1024,H));
  PNG.bitblt(core,out,0,0,1024,H,0,0);PNG.bitblt(limb,out,1024,0,W-1024,H,1024,0);return out;
}
write(crop(arm,...bounds),'artwork/intermediate-arm.png');
write(composite(arm),'artwork/intermediate.png');
const reopened=read('artwork/intermediate-arm.png'), placed=blank(W,H);
PNG.bitblt(reopened,placed,0,0,reopened.width,reopened.height,l,t);
const final=read('artwork/intermediate.png');assert(composite(placed).data.equals(final.data));
const originalMask=new Uint8Array(1024*H);
for(const id of ['upper','lower','hand','contact']){
  const p=s.part(id);for(let y=0;y<p.height;y++)for(let x=0;x<p.width;x++)if(p.tile.data[index(p.tile,x,y)+3])
    originalMask[(p.top+y)*1024+p.left+x]=1;
}
const zero=Buffer.alloc(4);let outside=0,shoulderChanges=0,beyondCanvas=0;
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=index(final,x,y),j=index(source,x,y);
  if(x>=1024 && final.data[i+3])beyondCanvas++;
  if(x<760&&y<=610&&!arm.data.subarray(i,i+4).equals(proximal.data.subarray(j,j+4)))shoulderChanges++;
  if(arm.data[i+3]||(x<1024&&originalMask[j/4]))continue;
  if(!final.data.subarray(i,i+4).equals(x<1024?source.data.subarray(j,j+4):zero))outside++;
}
assert.equal(outside,0);assert.equal(shoulderChanges,0);
function span(x){
  const ys=[];for(let y=620;y<=810;y++)if(arm.data[index(arm,x,y)+3]>=128)ys.push(y);
  assert(ys.length&&ys.at(-1)-ys[0]+1===ys.length,'broken wrist at '+x);return ys.length;
}
const widths=Array.from({length:36},(_,i)=>span(928+i));
const jointDistances=native.slice(1).map(([x,y],i)=>Math.hypot(x-native[i][0],y-native[i][1]));
const ref=s.meta.anchors;
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const measured={canvas:[W,H],sourceCanvas:[1024,H],bounds,sourceAnchors:points,registeredAnchors:native,
  neutralBoneLengths:[length(ref.shoulder,ref.elbow),length(ref.elbow,ref.wrist)],registeredBoneLengths:jointDistances,
  forearmDegreesFromHorizontal:Math.atan2(cy-by,cx-bx)*180/Math.PI,
  handUniformScale:.353,handRotationDegrees:3,outsideArmChangedPixels:outside,protectedShoulderDifferences:shoulderChanges,
  nontransparentPixelsInRightMargin:beyondCanvas,cutoutReadbackExact:true,wristSpan:{x:[928,963],min:Math.min(...widths),max:Math.max(...widths)}};
fs.writeFileSync('evidence/registration.json',JSON.stringify(measured,null,2)+'\n');
