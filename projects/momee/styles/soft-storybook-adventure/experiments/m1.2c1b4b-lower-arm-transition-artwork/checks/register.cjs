// Original C1a shoulder, localized registered gouache sleeve and hand.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {geometry,sampleArm}=require('../../m1.2c1b3-complete-greeting-motion/checks/build.cjs');
const {PNG,blank,crop,read,write,assemble,index,source}=require('../../m1.2c1b0-static-greeting-pose/evidence/plates.cjs');
process.chdir(path.resolve(__dirname,'..'));
const original=read('originals/edit-02.png'),prox=sampleArm(0,.5,0),pose=geometry(0,.5);
const [[sx,sy],[ex,ey],[wx,wy]]=pose.points;
const sourceElbow=[355,624],sourceWrist=[818,886];
const angle=Math.atan2(262,463)-pose.angles[1],scale=Math.hypot(463,262)/Math.hypot(wx-ex,wy-ey);
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const mix=(a,b,f)=>a+(b-a)*f;
function color(im,x,y){
 const out=[0,0,0,0],ix=Math.floor(x),iy=Math.floor(y);
 for(let dy=0;dy<=1;dy++)for(let dx=0;dx<=1;dx++){
  const xx=ix+dx,yy=iy+dy;if(xx<0||xx>=im.width||yy<0||yy>=im.height)continue;
  const i=index(im,xx,yy),w=im.data[i+3]*(1-Math.abs(x-xx))*(1-Math.abs(y-yy));
  for(let k=0;k<3;k++)out[k]+=w*im.data[i+k];out[3]+=w;
 }
 return out;
}
function put(im,x,y,sum){
 const i=index(im,x,y);if(sum[3]<.5)return;
 for(let k=0;k<3;k++)im.data[i+k]=Math.round(sum[k]/sum[3]);im.data[i+3]=Math.min(255,Math.round(sum[3]));
}
const incoming=blank(1088,1576);
for(let y=540;y<980;y++)for(let x=608;x<1070;x++){
 const d=(x-wx)*Math.cos(pose.angles[1])+(y-wy)*Math.sin(pose.angles[1]);
 const f=ease((d+44)/44),a=angle+f*22*Math.PI/180,k=mix(scale,2.65,f),sum=[0,0,0,0];
 // Rigid palm registration merges into the painted cuff. Antialias downsampling.
 for(const ox of [-.3,0,.3])for(const oy of [-.3,0,.3]){
  const dx=x+ox-wx,dy=y+oy-wy;
  const v=color(original,818+k*(Math.cos(a)*dx-Math.sin(a)*dy),886+k*(Math.sin(a)*dx+Math.cos(a)*dy));
  for(let j=0;j<4;j++)sum[j]+=v[j]/9;
 }
 put(incoming,x,y,sum);
}
function span(im,y){
 let l=900,r=600;for(let x=600;x<830;x++)if(im.data[index(im,x,y)+3]>=128){l=Math.min(l,x);r=Math.max(r,x);}
 return [l,r];
}
const arm=blank(1088,1576);
for(let y=510;y<980;y++){
 const blend=ease((y-624)/66);
 const [l,r]=span(prox,y),[il,ir]=span(incoming,y);
 for(let x=600;x<1070;x++){
  if(y<=624){const i=index(prox,x,y);prox.data.copy(arm.data,index(arm,x,y),i,i+4);continue;}
  if(y>=690){const i=index(incoming,x,y);incoming.data.copy(arm.data,index(arm,x,y),i,i+4);continue;}
  const low=mix(l,il,blend),high=mix(r,ir,blend),u=(x-low)/(high-low);
  const a=color(prox,l+u*(r-l),y),b=color(incoming,il+u*(ir-il),y);
  put(arm,x,y,a.map((v,j)=>mix(v,b[j],blend)));
 }
}
// Fit the lower cloth silhouette to the measured halfway outline, retaining
// the generated folds. The native elbow core, cuff and hand stay in place.
const beforeFit=crop(arm,0,0,arm.width,arm.height);
const narrow=sampleArm(0,.5,1),ax=Math.cos(pose.angles[1]),ay=Math.sin(pose.angles[1]);
function clothEdges(im,d){
 let lo=0,hi=0;
 for(let k=-100;k<=100;k++){
   const x=Math.round(ex+d*ax-k*ay),y=Math.round(ey+d*ay+k*ax);
   if(im.data[index(im,x,y)+3]>=128){lo=Math.min(k,lo);hi=Math.max(k,hi);}
 }
 return [lo,hi];
}
const profiles=[];
for(let d=0;d<=220;d++){
 const wide=clothEdges(prox,d),thin=clothEdges(narrow,d),old=clothEdges(beforeFit,d);
 profiles.push([old[0],old[1],(wide[0]+thin[0])/2,(wide[1]+thin[1])/2]);
}
for(let y=672;y<920;y++)for(let x=640;x<935;x++){
 const dx=x-ex,dy=y-ey,d=dx*ax+dy*ay,k=-dx*ay+dy*ax;
 if(d<=4||d>=207||Math.abs(k)>88)continue;
 const f=ease((d-4)/47)*ease((207-d)/24),j=Math.floor(d);
 // Average neighbouring scanlines to suppress grid quantization of the contour.
 const profile=[0,0,0,0];
 for(let off=-3;off<=3;off++)for(let c=0;c<4;c++)profile[c]+=profiles[j+off][c]/7;
 const [a,b,ta,tb]=profile,lo=mix(a,ta,f),hi=mix(b,tb,f);
 const sourceK=a+(k-lo)*(b-a)/(hi-lo);
 const sum=color(beforeFit,ex+d*ax-sourceK*ay,ey+d*ay+sourceK*ax);
 const pos=index(arm,x,y);arm.data.fill(0,pos,pos+4);put(arm,x,y,sum);
}
// Keep connected paint and its soft perimeter, removing isolated sampled matte.
const seen=new Uint8Array(arm.width*arm.height),queue=new Int32Array(seen.length);
let head=0,tail=1;queue[0]=sy*arm.width+sx;seen[queue[0]]=1;
while(head<tail){
 const p=queue[head++];for(const dy of [-1,0,1])for(const dx of [-1,0,1]){
  const j=p+dy*arm.width+dx,a=arm.data[4*j+3];
  if(!seen[j]&&a){seen[j]=1;if(a>=6)queue[tail++]=j;}
 }
}
let left=1088,top=1576,right=0,bottom=0,removed=0;
for(let y=510;y<980;y++)for(let x=600;x<1070;x++){
 const j=y*arm.width+x;if(!arm.data[4*j+3])continue;
 if(y>624&&!seen[j]){arm.data.fill(0,j*4,j*4+4);removed++;continue;}
 left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
}
const bounds=[left,top,right-left+1,bottom-top+1];
function compose(limb){
 const out=blank(1088,1576),core=assemble(crop(limb,0,0,1024,1576));
 PNG.bitblt(core,out,0,0,1024,1576,0,0);PNG.bitblt(limb,out,1024,0,64,1576,1024,0);return out;
}
write(crop(arm,...bounds),'artwork/lower-transition-arm.png');write(compose(arm),'artwork/lower-transition.png');
const reopened=blank(1088,1576),cut=read('artwork/lower-transition-arm.png');
PNG.bitblt(cut,reopened,0,0,cut.width,cut.height,left,top);
assert(compose(reopened).data.equals(read('artwork/lower-transition.png').data));
const ca=read('../m1.2c1a-arm-preparation/neutral.png');assert(ca.data.equals(source.data));
let protectedDifferences=0;const assembled=compose(arm),back=compose(blank(1088,1576));
for(let j=0;j<arm.width*arm.height;j++)if(!arm.data[j*4+3]&&!assembled.data.subarray(j*4,j*4+4).equals(back.data.subarray(j*4,j*4+4)))protectedDifferences++;
assert.equal(protectedDifferences,0);
// Compare directly with B0 outside the old and new arm ownership.
const {parts}=require('../../m1.2c1a-arm-preparation/evidence/measurements.json');
const oldOwnership=new Uint8Array(1088*1576);
for(const id of ['upper','lower','hand','contact']){
 const part=parts[id],im=read('../m1.2c1a-arm-preparation/'+part.file);
 for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++)if(im.data[index(im,x,y)+3])
   oldOwnership[(y+part.top)*1088+x+part.left]=1;
}
let outsideBothArms=0;
for(let y=0;y<1576;y++)for(let x=0;x<1088;x++){
 const j=y*1088+x;if(oldOwnership[j]||arm.data[4*j+3])continue;
 for(let k=0;k<4;k++)if(assembled.data[4*j+k]!== (x<1024?source.data[index(source,x,y)+k]:0)){outsideBothArms++;break;}
}
assert.equal(outsideBothArms,0);
fs.writeFileSync('evidence/registration.json',JSON.stringify({bounds,points:pose.points,forearmDegrees:pose.angles[1]*180/Math.PI,
 sourceElbow,sourceWrist,nativePerDonorPixel:1/scale,handScale:1/2.65,handRotationDegrees:-22,removed,protectedDifferences,outsideBothArms,
 unchangedProximalThroughY:624,blendEndsAtY:690,neutralEqualsB0:true,cutoutReadback:true},null,2)+'\n');
