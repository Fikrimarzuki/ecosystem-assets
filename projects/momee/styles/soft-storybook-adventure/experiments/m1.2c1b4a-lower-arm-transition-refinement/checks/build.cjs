const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {geometry,sampleArm}=require('../../m1.2c1b3-complete-greeting-motion/checks/build.cjs');
const {meta,sharp,PNG,read,blank,crop,draw,assemble,arm,write}=require('../../m1.2c1b2-intermediate-greeting-pose/evidence/source.cjs');
const root=path.resolve(__dirname,'..');process.chdir(root);
const b3='../m1.2c1b3-complete-greeting-motion';
const baselineSheets=[1,2,3].map(n=>read(b3+'/media/arm-'+n+'.png'));
const small=step=>{
  const n=step+48,cell=n%32;
  return crop(baselineSheets[Math.floor(n/32)-1],(cell%8)*272,Math.floor(cell/8)*388,272,388);
};
const {shoulder,elbow,wrist}=meta.anchors;
const piece=id=>{const m=meta.parts[id];return {...m,tile:read('../m1.2c1a-arm-preparation/'+m.file)};};
const forearm=piece('lower'),hand=piece('hand'),underlap=piece('wrist');
const intermediate=read('../m1.2c1b2-intermediate-greeting-pose/artwork/intermediate-arm.png');
const registration=require('../../m1.2c1b2-intermediate-greeting-pose/evidence/registration.json');
const target=geometry(0,1),midWrist=target.points[2];
const handCut=crop(intermediate,312,110,132,112);
// Trace on the cuff side of the existing wrist junction. The C1a cuff
// occludes this short overlap. Only painted source pixels enter the sample.
for(let y=0;y<handCut.height;y++)for(let x=0;x<handCut.width;x++){
  const boundary=315+Math.max(0,y+110-190)*.24;
  if(x+312<boundary)handCut.data.fill(0,4*(y*handCut.width+x),4*(y*handCut.width+x+1));
}
function rigid(t,opened){
  const s=-7-9*t,e=-14-48*t,w=-26*t,sm=[[shoulder,s]],em=[[elbow,e],...sm],wm=[[wrist,w],...em];
  const limb=blank(1152,1576),prox=arm([s,e,w],true);
  PNG.bitblt(prox,limb,0,0,1024,1576,0,0);
  draw(limb,underlap,wm);
  if(opened){
    const {points,angles}=geometry(0,t),p=points[2];
    const tile={tile:handCut,left:registration.bounds[0]+312+p[0]-midWrist[0],top:registration.bounds[1]+110+p[1]-midWrist[1]};
    draw(limb,tile,[[p,(angles[2]-target.angles[2])*180/Math.PI]]);
  }else draw(limb,hand,wm);
  draw(limb,forearm,em);
  return limb;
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
  for(const [step,id,kindA,kindB] of [[24,'C1b3 simultaneous','baseline','mid'],[18,'Trial B hand','rest','hybrid'],
    [32,'Trial B sleeve','hybrid','mid'],[48,'Trial A endpoint','rest','mid']]){
    const t=step/48;
    const get=k=>k==='mid'?sampleArm(0,t,1):k==='baseline'?sampleArm(0,t,0):rigid(t,k==='hybrid');
    const before=get(kindA),after=get(kindB);
    rows.push(await diagnostic(step,id,before,after));
    for(const [i,im] of [before,after].entries()){
      const region=crop(im,600,515,520,540);
      const src=PNG.sync.write(region);
      await sharp(src).resize(260,270).png().toFile('review/joint-'+step+'-'+i+'.png');
    }
  }
  const sheets={};
  for(const variant of ['rigid','split']){
    const cells=[];for(let i=0;i<=48;i++){
      if(i===0||i===48||(variant==='split'&&i>=32)){cells.push(small(i));continue;}
      cells.push(await tile(rigid(i/48,variant==='split'&&i>=18)));
    }
    assert(cells[0].data.equals(small(0).data)&&cells[48].data.equals(small(48).data));
    for(let start=0;start<49;start+=32){
      const group=cells.slice(start,start+32),sheet=blank(8*272,Math.ceil(group.length/8)*388);
      group.forEach((im,i)=>PNG.bitblt(im,sheet,0,0,272,388,(i%8)*272,Math.floor(i/8)*388));
      write(sheet,'media/'+variant+'-'+Math.floor(start/32)+'.png');
    }
    sheets[variant]=cells.length;
  }
  fs.writeFileSync('review/geometry.json',JSON.stringify({steps:48,commonEndpoints:true,fractions,threshold:128,rows,sheets},null,2)+'\n');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
