const fs=require('node:fs'),assert=require('node:assert/strict');
const {painted,geometry,sampleArm,tile,span,diagnostic,read,blank,write,crop,sharp,PNG}=require('./art.cjs');
const {apply,ease,stations,band,widthLimit,shiftLimit}=require('./deform.cjs');
const b4='../m1.2c1b4b-lower-arm-transition-artwork',sheets=[0,1].map(i=>read(b4+'/media/painted-'+i+'.png'));
const baselineTile=i=>crop(sheets[Math.floor(i/32)],i%8*272,Math.floor(i%32/8)*388,272,388);
const fractions=[.1,.25,.5,.65,.75,.9],keys=[0,24,48];
function donors(step){
 const t=step/48;
 if(step===0)return [sampleArm(0,0,0)];
 if(step===24)return [painted(.5)];
 if(step===48)return [sampleArm(0,1,1)];
 const leg=step<24?0:1,p=(step-24*leg)/24;
 const first=leg===0?sampleArm(0,t,0):painted(t),second=leg===0?painted(t):sampleArm(0,t,1);
 return p<.5?[first,second,ease(p)]:[second,first,1-ease(p)];
}
async function main(){
 const rows=[],cells=[],exchanges=[];
 const denseStations=Array.from({length:44},(_,i)=>(8+2*i)/100);
 for(let step=0;step<=48;step++){
   const [base,other,weight]=donors(step);
   const {output,changes}=other?apply(base,other,step,weight):{output:base,changes:null};
   const {points,angles}=geometry(0,step/48),measure=im=>fractions.map(f=>span(im,points[1],angles[1],f).width);
   const probe=await diagnostic(step,'baseline vs deformed',base,output);
   assert(Object.values(probe.attached[1]).every(Boolean));assert.equal(probe.wristRuns[1][1],1);
   // Verify protected areas independently of the warp's inner sampling loop.
   let protectedDifferences=0;const ax=Math.cos(angles[1]),ay=Math.sin(angles[1]);
   for(let y=0;y<base.height;y++)for(let x=0;x<base.width;x++){
     const d=(x-points[1][0])*ax+(y-points[1][1])*ay;
     if(d>band[0]&&d<band[3])continue;
     const j=4*(y*base.width+x);
     if(base.data.readUInt32LE(j)!==output.data.readUInt32LE(j))protectedDifferences++;
   }
   assert.equal(protectedDifferences,0);
   const dense=im=>denseStations.map(f=>span(im,points[1],angles[1],f).width);
   const original=baselineTile(step),cell=keys.includes(step)?original:await tile(output);
   if(!keys.includes(step))assert((await tile(base)).data.equals(original.data),'baseline reproduction '+step);
   cells.push(cell);
   rows.push({step,baseline:measure(base),deformed:measure(output),denseBaseline:dense(base),denseDeformed:dense(output),changes,protectedDifferences,
     attached:probe.attached[1],wristRuns:probe.wristRuns[1]});
   if([11,12,35,36].includes(step)){
     for(const [name,im] of [['baseline',base],['deformed',output]])
       write(crop(im,600,525,490,505),'review/'+name+'-'+step+'.png');
   }
   if(step===12||step===36){
     const pre=apply(other,base,step,.5).output;
     exchanges.push({baseline:await diagnostic(step,'baseline exchange',other,base),
       deformed:await diagnostic(step,'deformed exchange',pre,output)});
   }
 }
 const nativeNeutral=read('../m1.2b0-full-body-layer-preparation/composite.png');
 assert(nativeNeutral.data.equals(read('../m1.2c1a-arm-preparation/neutral.png').data));
 for(let i=0;i<49;i+=32){
   const batch=cells.slice(i,i+32),sheet=blank(2176,Math.ceil(batch.length/8)*388);
   batch.forEach((im,j)=>PNG.bitblt(im,sheet,0,0,272,388,j%8*272,Math.floor(j/8)*388));
   const file='media/sleeve-'+Math.floor(i/32)+'.png';write(sheet,file);const saved=read(file);
   for(let j=0;j<batch.length;j++)if(keys.includes(i+j))assert(crop(saved,j%8*272,Math.floor(j/8)*388,272,388).data.equals(baselineTile(i+j).data));
 }
 const maxima={};
 for(const name of ['baseline','deformed'])maxima[name]=fractions.map((_,j)=>Math.max(...rows.slice(1).map((r,i)=>Math.abs(r[name][j]-rows[i][name][j]))));
 fs.writeFileSync('review/geometry.json',JSON.stringify({stations,band,widthLimit,shiftLimit,fractions,denseStations,maxima,rows,exchanges,identicalKeyTiles:keys,neutralEqualsB0:true},null,2)+'\n');
 console.log(maxima);
}
main().catch(e=>{console.error(e);process.exitCode=1;});
