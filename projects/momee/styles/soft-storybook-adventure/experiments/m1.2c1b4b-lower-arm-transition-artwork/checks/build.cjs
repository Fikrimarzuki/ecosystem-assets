const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {geometry,sampleArm}=require('../../m1.2c1b3-complete-greeting-motion/checks/build.cjs');
const {sharp,PNG,read,blank,crop,assemble,write}=require('../../m1.2c1b2-intermediate-greeting-pose/evidence/source.cjs');
const root=path.resolve(__dirname,'..');process.chdir(root);
const b3='../m1.2c1b3-complete-greeting-motion';
const baselineSheets=[1,2,3].map(n=>read(b3+'/media/arm-'+n+'.png'));
const small=step=>{
  const n=step+48,cell=n%32;
  return crop(baselineSheets[Math.floor(n/32)-1],(cell%8)*272,Math.floor(cell/8)*388,272,388);
};

const registration=require('../evidence/registration.json');
const cut=read('artwork/lower-transition-arm.png');
const centre=geometry(0,.5);
function painted(t){
 const dest=geometry(0,t), world=blank(1152,1576);
 const [left,top]=registration.bounds;
 if(t===.5){PNG.bitblt(cut,world,0,0,cut.width,cut.height,left,top);return world;}
 const transforms=dest.points.map(([x,y],i)=>{
   const angle=centre.angles[i]-dest.angles[i],c=Math.cos(angle),s=Math.sin(angle);
   return [c,-s,centre.points[i][0]-left-c*x+s*y,s,c,centre.points[i][1]-top-s*x-c*y];
 });
 const axis=(dest.angles[0]+dest.angles[1])/2;
 const [elbow,wrist]=dest.points.slice(1);
 const ease=v=>{v=Math.max(0,Math.min(v,1));return v*v*(3-2*v);};
 for(let y=510;y<1050;y++)for(let x=605;x<1086;x++){
   const e=ease(((x-elbow[0])*Math.cos(axis)+(y-elbow[1])*Math.sin(axis)+32)/64);
   const w=e*ease(((x-wrist[0])*Math.cos(dest.angles[1])+(y-wrist[1])*Math.sin(dest.angles[1])+44)/38);
   const weights=[1-e,e-w,w];let u=0,v=0;
   for(let i=0;i<3;i++)if(weights[i]){
     const [a,b,c,d,f,g]=transforms[i];u+=weights[i]*(a*x+b*y+c);v+=weights[i]*(d*x+f*y+g);
   }
   if(u< -1||v< -1||u>=cut.width||v>=cut.height)continue;
   const ix=Math.floor(u),iy=Math.floor(v),sum=[0,0,0,0];
   for(let yy=iy;yy<=iy+1;yy++)for(let xx=ix;xx<=ix+1;xx++){
     if(xx<0||yy<0||xx>=cut.width||yy>=cut.height)continue;
     const j=(yy*cut.width+xx)*4,k=(1-Math.abs(xx-u))*(1-Math.abs(yy-v))*cut.data[j+3];
     sum[3]+=k;for(let z=0;z<3;z++)sum[z]+=k*cut.data[j+z];
   }
   if(sum[3]>=.5){const j=(y*world.width+x)*4;for(let z=0;z<3;z++)world.data[j+z]=Math.round(sum[z]/sum[3]);world.data[j+3]=Math.round(sum[3]);}
 }
 return world;
}
async function tile(limb){
  const core=assemble(crop(limb,0,0,1024,1576));PNG.bitblt(core,limb,0,0,1024,1576,0,0);
  const view=crop(limb,128,64,1024,1446);
  const raw=await sharp(view.data,{raw:{width:1024,height:1446,channels:4}}).resize(512,723,{fit:'fill'}).raw().toBuffer();
  const half=blank(512,723);raw.copy(half.data);return crop(half,232,140,272,388);
}
const fractions=[.10,.25,.50,.75,.90];
function span(im,origin,angle,fraction){
  const w=[Math.cos(angle),Math.sin(angle)],c=origin.map((p,i)=>p+221.26906697502932*fraction*w[i]);
  let filled=[],runs=0,was=false;
  for(let offset=-100;offset<=100;offset++){
    const x=Math.round(c[0]-w[1]*offset),y=Math.round(c[1]+w[0]*offset),on=im.data[4*(y*im.width+x)+3]>=128;
    if(on){filled.push(offset);if(!was)runs++;}was=on;
  }
  return {width:filled.length,runs,min:filled[0],max:filled.at(-1)};
}
async function diagnostic(step,which,from,to){
  const {points,angles}=geometry(0,step/48),[x,y]=points[2],a=angles[1];
  const sample=async im=>{
    const r=crop(im,600,515,520,540);
    return sharp(r.data,{raw:{width:r.width,height:r.height,channels:4}}).resize(69,71,{fit:'fill'}).raw().toBuffer();
  };
  const left=await sample(from),right=await sample(to);
  let handPixels=0,sleevePixels=0;
  for(let j=0;j<69*71;j++){
    if((left[j*4+3]>=128)===(right[j*4+3]>=128))continue;
    const xx=600+(j%69+.5)*520/69,yy=515+(Math.floor(j/69)+.5)*540/71;
    if((xx-x)*Math.cos(a)+(yy-y)*Math.sin(a)>0)handPixels++;else sleevePixels++;
  }
  const count=im=>fractions.map(q=>span(im,points[1],a,q).width);
  // Half-alpha flood fill between shoulder and the painted cores at elbow and wrist.
  function attachment(im){
    const visited=new Uint8Array(im.width*im.height),queue=new Int32Array(visited.length);
    const root=Math.round(points[0][0])+im.width*Math.round(points[0][1]);queue[0]=root;visited[root]=1;
    let head=0,end=1;
    while(head<end){
      const j=queue[head++];
      for(const delta of [-im.width,im.width,-1,1]){
        const k=j+delta;if(!visited[k]&&im.data[k*4+3]>=128){visited[k]=1;queue[end++]=k;}
      }
    }
    const reaches=p=>Boolean(visited[Math.round(p[1])*im.width+Math.round(p[0])]);
    const palm=[x+32*Math.cos(angles[2]),y+32*Math.sin(angles[2])];
    return {elbow:reaches(points[1]),wrist:reaches(points[2]),palm:reaches(palm)};
  }
  const attached=[from,to].map(attachment);
  const wristRuns=[from,to].map(im=>[-.04,0,.04].map(q=>span(im,points[1],a,1+q).runs));
  return {which,step,points,forearmDegrees:a*180/Math.PI,handPixels,sleevePixels,
    widthsBefore:count(from),widthsAfter:count(to),attached,wristRuns};
}
async function main(){
 const rows=[];
 for(const [step,label,left,right] of [[24,'Previous switch',0,1],[12,'Release to new pose',0,2],[36,'New pose to intermediate',2,1],[24,'Registered new pose',2,2]]){
   const p=step/48,get=i=>i===2?painted(p):sampleArm(0,p,i);
   const before=get(left),after=get(right);
   const row=await diagnostic(step,label,before,after);rows.push(row);
   assert(row.attached.every(j=>j.elbow&&j.wrist&&j.palm));
   for(const [i,im] of [before,after].entries()){
     const region=crop(im,600,515,520,540);
     write(region,'review/'+label.toLowerCase().replaceAll(' ','-')+'-'+i+'.png');
   }
 }
 const connectivity=[];
 for(let step=0;step<=48;step++){
   const t=step/48,im=step<12?sampleArm(0,t,0):step<36?painted(t):sampleArm(0,t,1);
   const probe=await diagnostic(step,'connectivity',im,im);
   assert(Object.values(probe.attached[0]).every(Boolean),'detached core at '+step);
   assert.equal(probe.wristRuns[0][1],1,'split wrist center at '+step);
   connectivity.push({step,attached:probe.attached[0],wristCenterRuns:probe.wristRuns[0][1]});
 }
 const cells=[];
 for(let i=0;i<=48;i++){
   if(i<12||i>=36){cells.push(small(i));continue;}
   cells.push(await tile(painted(i/48)));
 }
 for(let start=0;start<49;start+=32){
   const group=cells.slice(start,start+32),sheet=blank(2176,Math.ceil(group.length/8)*388);
   group.forEach((im,i)=>PNG.bitblt(im,sheet,0,0,272,388,(i%8)*272,Math.floor(i/8)*388));
   write(sheet,'media/painted-'+Math.floor(start/32)+'.png');
 }
 fs.writeFileSync('review/geometry.json',JSON.stringify({rows,fractions,steps:48,connectivity},null,2)+'\n');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
