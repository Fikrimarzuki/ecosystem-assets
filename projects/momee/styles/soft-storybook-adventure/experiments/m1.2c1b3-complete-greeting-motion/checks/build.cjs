// Register painted arm cutouts against the same shoulder, elbow and wrist arc.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const legacy = require('../../m1.2c1b1-first-waving-animation/checks/art.cjs');
const plates = require('../../m1.2c1b0-static-greeting-pose/evidence/plates.cjs');
const {project, meta} = require('../../m1.2c1b2-intermediate-greeting-pose/evidence/source.cjs');
process.chdir(root);
const {PNG, sharp, source, blank, crop, read, over, assemble} = plates;
const midDir = '../m1.2c1b2-intermediate-greeting-pose';
const highDir = '../m1.2c1b0-static-greeting-pose';
const midReg = require(path.resolve(midDir,'evidence/registration.json'));
const highReg = require(path.resolve(highDir,'evidence/registration.json'));
const {shoulder, elbow, wrist} = meta.anchors;
const upper = [[shoulder,-7]], lower = [[elbow,-14], ...upper];
const poses = [
  [shoulder,project(elbow,upper),project(wrist,lower)],
  midReg.registeredAnchors,
  [shoulder,[760,724],[857,516]]
];
const donors = [
  {im:plates.arm([-7,-14,0]), xy:[0,0]},
  {im:read(midDir+'/artwork/intermediate-arm.png'), xy:midReg.bounds},
  {im:read(highDir+'/artwork/greeting-arm.png'), xy:highReg.armBounds}
];
const midKey = read(midDir+'/artwork/intermediate.png');
const rad = Math.PI/180, ease = p => p*p*(3-2*p);
const mix = (a,b,t) => a+(b-a)*t;
const dir = (a,b) => Math.atan2(b[1]-a[1],b[0]-a[0]);
const len = (a,b) => Math.hypot(b[0]-a[0],b[1]-a[1]);
const wristRoll = [0,-26,-19].map(n=>n*rad);
function geometry(id,t){
  const start=poses[id], end=poses[id+1], points=[shoulder], angles=[];
  for(let i=0;i<2;i++){
    const a=mix(dir(start[i],start[i+1]),dir(end[i],end[i+1]),t);
    const l=mix(len(start[i],start[i+1]),len(end[i],end[i+1]),t);
    points.push([points[i][0]+l*Math.cos(a),points[i][1]+l*Math.sin(a)]);angles.push(a);
  }
  angles.push(angles[1]+mix(wristRoll[id],wristRoll[id+1],t));
  return {points,angles};
}
// Each painted region rotates rigidly. Only the short elbow and cuff overlaps
// interpolate inverse coordinates. One donor supplies every pixel in a frame.
// A tightly bent arm can inverse-map a few disconnected edge samples from
// the far side of the elbow. Retain the shoulder-connected paint and its AA.
function keepAttached(im){
  const x0=592,y0=344,w=544,h=776,seen=new Uint8Array(w*h),queue=new Int32Array(w*h);
  const start=(563-y0)*w+658-x0;
  let head=0,end=1;queue[0]=start;seen[start]=1;
  while(head<end){
    const id=queue[head++],y=Math.floor(id/w),x=id%w;
    for(let sy=Math.max(0,y-1);sy<=Math.min(h-1,y+1);sy++){
      for(let sx=Math.max(0,x-1);sx<=Math.min(w-1,x+1);sx++){
        const j=sy*w+sx;
        if(seen[j])continue;
        const alpha=im.data[4*((sy+y0)*im.width+sx+x0)+3];
        if(!alpha)continue;
        seen[j]=1;if(alpha>=4)queue[end++]=j;
      }
    }
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!seen[y*w+x]){
    const i=4*((y+y0)*im.width+x+x0);
    if(im.data[i+3])im.data.fill(0,i,i+4);
  }
  return im;
}
function sampleArm(leg,t,donor){
  const {points,angles} = geometry(leg,t), src=poses[donor];
  const {im,xy:[left,top]}=donors[donor];
  const srcAngles=[dir(src[0],src[1]),dir(src[1],src[2])];
  srcAngles.push(srcAngles[1]+wristRoll[donor]);
  const mappings=angles.map((a,i)=>{
    const c=Math.cos(srcAngles[i]-a),s=Math.sin(srcAngles[i]-a);
    // Forearm length differs by 8 native px between the two painted registrations.
    // Distribute that small offset through the sleeve only; hand and upper stay rigid.
    const along=i===2?0:len(src[i],src[i+1])/len(points[i],points[i+1])-1;
    const ax=Math.cos(a)*along, ay=Math.sin(a)*along;
    const dx=Math.cos(srcAngles[i]),dy=Math.sin(srcAngles[i]);
    const xx=c+ax*dx,xy=-s+ay*dx,yx=s+ax*dy,yy=c+ay*dy;
    return [xx,xy,src[i][0]-xx*points[i][0]-xy*points[i][1]-left,
            yx,yy,src[i][1]-yx*points[i][0]-yy*points[i][1]-top];
  });
  const elbowAxis=(angles[0]+angles[1])/2, ex=Math.cos(elbowAxis),ey=Math.sin(elbowAxis);
  const wx=Math.cos(angles[1]),wy=Math.sin(angles[1]);
  const out=blank(1152,1576);
  for(let y=348;y<1116;y++)for(let x=597;x<1136;x++){
    const elbowSide=(x-points[1][0])*ex+(y-points[1][1])*ey;
    const cuffSide=(x-points[2][0])*wx+(y-points[2][1])*wy;
    const e=ease(Math.max(0,Math.min(1,(elbowSide+32)/64)));
    const w=e*ease(Math.max(0,Math.min(1,(cuffSide+44)/38)));
    const weights=[1-e,e-w,w];
    let u=0,v=0;
    for(let k=0;k<3;k++)if(weights[k]){
      const [a,b,c,d,f,g]=mappings[k];u+=weights[k]*(a*x+b*y+c);v+=weights[k]*(d*x+f*y+g);
    }
    if(u < -1 || v < -1 || u>=im.width || v>=im.height)continue;
    let alpha=0,r=0,g=0,b=0;
    const ix=Math.floor(u),iy=Math.floor(v);
    for(let sy=iy;sy<=iy+1;sy++)for(let sx=ix;sx<=ix+1;sx++){
      if(sx<0||sy<0||sx>=im.width||sy>=im.height)continue;
      const i=4*(sy*im.width+sx),weight=(1-Math.abs(sx-u))*(1-Math.abs(sy-v))*im.data[i+3];
      alpha+=weight;r+=weight*im.data[i];g+=weight*im.data[i+1];b+=weight*im.data[i+2];
    }
    if(alpha>=.5)over(out,(y*out.width+x)*4,Math.round(r/alpha),Math.round(g/alpha),Math.round(b/alpha),Math.round(alpha));
  }
  return keepAttached(out);
}
function composite(arm){
  const core=assemble(crop(arm,0,0,1024,1576));
  PNG.bitblt(core,arm,0,0,1024,1576,0,0);return arm;
}
const density=.5, viewport=[128,64,1024,1446], patch=[592,344,544,776];
function padded(im,rect){
  const [x,y,w,h]=rect,out=blank(w,h);
  PNG.bitblt(im,out,x,y,Math.min(w,im.width-x),h,0,0);return out;
}
async function half(im,rect){
  const tile=padded(im,rect);
  const raw=await sharp(tile.data,{raw:{width:tile.width,height:tile.height,channels:4}})
    .resize(tile.width/2,tile.height/2,{fit:'fill'}).raw().toBuffer();
  const out=blank(tile.width/2,tile.height/2);raw.copy(out.data);return out;
}
const steps=48,columns=8,rows=4, perSheet=columns*rows, cells=[], geometryLog=[];
async function add(im,label,points){
  const tile=crop(await half(im,viewport),232,140,272,388),n=cells.length;
  cells.push(tile);geometryLog.push({n,label,points});
}
async function main(){
  assert(legacy.release(0).data.equals(source.data));
  assert(legacy.release(1).data.equals(plates.smallRelease().data));
  const neutral=await half(source,viewport);
  plates.write(neutral,'media/neutral.png');
  for(let i=0;i<=steps;i++)await add(legacy.release(i/steps),'release',null);
  for(let leg=0;leg<2;leg++)for(let i=1;i<=steps;i++){
    const t=i/steps, d=leg+Number(i>=steps/2);
    const image=i===steps?(leg===0?midKey:legacy.greeting):composite(sampleArm(leg,t,d));
    await add(image,['release to intermediate','intermediate to greeting'][leg],geometry(leg,t).points);
  }
  for(let i=-11;i<=11;i++)await add(legacy.wave(i/2),'wrist '+i/2,poses[2]);
  for(let first=0;first<cells.length;first+=perSheet){
    const tiles=cells.slice(first,first+perSheet),{width:w,height:h}=tiles[0];
    const sheet=blank(columns*w,Math.ceil(tiles.length/columns)*h);
    tiles.forEach((tile,i)=>PNG.bitblt(tile,sheet,0,0,w,h,(i%columns)*w,Math.floor(i/columns)*h));
    plates.write(sheet,'media/arm-'+Math.floor(first/perSheet)+'.png');
  }
  const keys=[source,plates.smallRelease(),midKey,legacy.greeting];
  const topChecks=[];
  for(const [i,key] of keys.entries()){
    const ref=await half(key,viewport), rebuilt=crop(neutral,0,0,neutral.width,neutral.height);
    const tile=cells[i*steps];PNG.bitblt(tile,rebuilt,0,0,tile.width,tile.height,232,140);
    let displayedDifferences=0, max=0;
    for(let j=0;j<ref.data.length;j+=4){
      const diff=Math.max(...[0,1,2,3].map(c=>Math.abs(ref.data[j+c]-rebuilt.data[j+c])));
      if(diff){displayedDifferences++;max=Math.max(max,diff);}
    }
    topChecks.push({i,displayedDifferences,maxChannelDelta:max});
    assert.equal(displayedDifferences,0);
  }
  fs.writeFileSync('review/registration.json',JSON.stringify({viewport,patch,density,poses,steps,topChecks,frames:geometryLog},null,2)+'\n');
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
module.exports={geometry,poses,sampleArm,sharp,PNG,root};

