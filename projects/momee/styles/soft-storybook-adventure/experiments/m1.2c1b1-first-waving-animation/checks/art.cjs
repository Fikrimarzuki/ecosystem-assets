// Offline geometry sampling. The imported C1b0 functions only read prior artwork.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const here=path.resolve(__dirname,'..'), prior='../m1.2c1b0-static-greeting-pose';
const {PNG,blank,crop,draw,source,read,sharp,smallRelease,assemble,index,over}=require(path.resolve(here,prior,'evidence/plates.cjs'));
process.chdir(here);
const c1a='../m1.2c1a-arm-preparation/',b0='../m1.2b0-full-body-layer-preparation/';
const meta=require(path.resolve(c1a+'evidence/measurements.json')), parts={};
for(const [id,p] of Object.entries(meta.parts))if(p.file)parts[id]={...p,tile:read(c1a+p.file)};
const shirt={...meta.parts.shirt,tile:read(b0+'layers/blouse.png')};
const bg=assemble(blank()),greeting=read(prior+'/artwork/greeting.png');
const greetingTile=read(prior+'/artwork/greeting-arm.png'),[gx,gy]=require(path.resolve(prior,'evidence/registration.json')).armBounds;
const copy=(src,w=src.width)=>{const im=blank(w,src.height);PNG.bitblt(src,im,0,0,src.width,src.height,0,0);return im};
function join(ids,x,y,w,h){const frame=blank();for(const id of ids)draw(frame,parts[id]);return {tile:crop(frame,x,y,w,h),left:x,top:y}}
const upper=join(['cap','upper','elbow'],620,530,125,278),hand=join(['wrist','hand'],690,940,82,170);
const {shoulder,elbow,wrist}=meta.anchors;
function bend(s,e,w,contact=0,trial=false){
  const sm=[[shoulder,s]],em=[[elbow,e],...sm],wm=[[wrist,w],...em];
  const result=copy(bg,trial?1168:1024);
  const shadow=parts.contact;
  if(contact>0)for(let y=0;y<shadow.height;y++)for(let x=0;x<shadow.width;x++){
    const i=index(shadow.tile,x,y),j=index(result,x+shadow.left,y+shadow.top),d=shadow.tile.data;
    over(result,j,d[i],d[i+1],d[i+2],Math.round(d[i+3]*contact));
  }
  draw(result,upper,sm);
  for(let y=0;y<shirt.height;y++)for(let x=0;x<shirt.width;x++){
    const i=index(shirt.tile,x,y);if(!shirt.tile.data[i+3])continue;
    const xx=x+shirt.left,yy=y+shirt.top,j=index(bg,xx,yy);
    bg.data.copy(result.data,index(result,xx,yy),j,j+4);
  }
  draw(result,hand,wm);draw(result,parts.lower,em);return result;
}
function release(p){return bend(-7*p,-14*p,0,1-p);}
const ease=p=>p*p*(3-2*p);
const wristCentre=[857,516];
function wave(degrees){
  if(!degrees)return copy(greeting);
  const posed=blank(),maxAngle=degrees*Math.PI/180;
  // Palm is rigid above the cuff. The small rotation unwinds inside the cuff,
  // which gives continuous coverage without an exposed cut or invented wrist.
  for(let y=gy-18;y<gy+greetingTile.height+1;y++)for(let x=gx-22;x<gx+greetingTile.width+22;x++){
    const local=(x>753?maxAngle:0)*(1-ease(Math.max(0,Math.min(1,(y-503)/51))));
    const cos=Math.cos(local),sin=Math.sin(local),dx=x-wristCentre[0],dy=y-wristCentre[1];
    const u=wristCentre[0]+dx*cos+dy*sin-gx,v=wristCentre[1]-dx*sin+dy*cos-gy;
    const a=Math.floor(u),b=Math.floor(v);let alpha=0,r=0,g=0,blue=0;
    for(let sy=b;sy<=b+1;sy++)for(let sx=a;sx<=a+1;sx++){
      if(sx<0||sy<0||sx>=greetingTile.width||sy>=greetingTile.height)continue;
      const d=greetingTile.data,i=index(greetingTile,sx,sy),k=(1-Math.abs(sx-u))*(1-Math.abs(sy-v))*d[i+3];
      alpha+=k;r+=k*d[i];g+=k*d[i+1];blue+=k*d[i+2];
    }
    if(alpha>=.5)over(posed,index(posed,x,y),Math.round(r/alpha),Math.round(g/alpha),Math.round(blue/alpha),Math.round(alpha));
  }
  return assemble(posed);
}
// Probe a complete lift with the resting segments and aligned anchors.
// This is only used in the diagnostic film and contact sheet.
function trial(p){
  if(p<.2)return release(p/.2);
  const q=(p-.2)/.8;
  return bend(-7-19*q,-14-105*q,-19*q,0,true);
}
const encode=im=>PNG.sync.write(im);
const resize=async (im,w,h)=>sharp(encode(im)).resize(w,h,{fit:'fill'}).png().toBuffer();
const stats={};
async function atlas(frames,w,h,cols,file){
  await sharp({create:{width:w*cols,height:h*Math.ceil(frames.length/cols),channels:4,background:'#00000000'}})
    .composite(frames.map((input,i)=>({input,left:i%cols*w,top:Math.floor(i/cols)*h}))).png().toFile(file);
}
const viewport=[160,64,864,1446],patch=[222,143,171,383]; // half-scale coordinates
async function view(im){return PNG.sync.read(await resize(crop(im,...viewport),432,723));}
async function tile(im){return encode(crop(await view(im),...patch));}
async function main(){
  assert(release(0).data.equals(source.data),'neutral reassembly');
  const approved=smallRelease(); process.chdir(here);
  assert(release(1).data.equals(approved.data),'release reassembly');
  const neutral=await view(source);fs.writeFileSync('media/neutral.png',encode(neutral));
  const frames=[];
  for(let i=0;i<=48;i++)frames.push(await tile(release(i/48)));
  for(let a=-12;a<=12;a++)frames.push(await tile(wave(a/2)));
  await atlas(frames,patch[2],patch[3],10,'media/arm-poses.png');
  const expr=[];
  for(const [phase,f] of [['b1a','blink'],['b1b','mouth-small'],['b1b','mouth-wide']]){
    const im=await view(read('../m1.2b1-full-body-facial-adaptation/'+phase+'/'+f+'.png'));
    expr.push(encode(crop(im,115,98,134,94)));
  }
  await atlas(expr,134,94,3,'media/expressions.png');
  const pilot=[];
  for(let i=0;i<=32;i++){
    const frame=trial(i/32),cut=crop(frame,590,350,Math.min(520,frame.width-590),761);
    const extended=blank(520,761);PNG.bitblt(cut,extended,0,0,cut.width,cut.height,0,0);
    pilot.push(await resize(extended,260,381));
  }
  const g=blank(520,761); PNG.bitblt(greeting,g,590,350,434,761,0,0);
  pilot.push(await resize(g,260,381));await atlas(pilot,260,381,8,'review/lift-probe.png');
  const before=trial(1);let changed=0;
  for(let y=350;y<790;y++)for(let x=620;x<1024;x++){const i=index(before,x,y),j=index(greeting,x,y);if(!before.data.subarray(i,i+4).equals(greeting.data.subarray(j,j+4)))changed++;}
  const qa={neutralEqualsB0:true,releaseEqualsC1b0Sampler:true,overlaidSwitchChangedPixels:changed,patch,density:.5,wristCentre};
  for(const a of [-6,6]){
    const im=wave(a);let fixedDiff=0,brokenRows=0;
    for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++){
      if(y<554&&x>753)continue;
      const i=index(im,x,y);if(!im.data.subarray(i,i+4).equals(greeting.data.subarray(i,i+4)))fixedDiff++;
    }
    for(let y=501;y<=548;y++){let runs=0,on=false;for(let x=810;x<=937;x++){const i=index(im,x,y);
      const v=im.data[i+3]>=128;if(v&&!on)runs++;on=v;}if(runs!==1)brokenRows++;}
    qa[a]={fixedDiff,brokenRows};assert.equal(fixedDiff,0);assert.equal(brokenRows,0);
  }
  fs.writeFileSync('review/art-checks.json',JSON.stringify(qa,null,2)+'\n');
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
module.exports={release,wave,trial,greeting,source,crop,encode,resize,sharp,PNG,blank};
