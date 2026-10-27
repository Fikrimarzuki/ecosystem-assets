// Read the first, normal-speed pass of the delivered and historical VP9 films.
const fs=require('node:fs'),path=require('node:path');
const {sharp}=require('../../m1.2c1b3-complete-greeting-motion/checks/build.cjs');
const root=path.resolve(__dirname,'..');process.chdir(root);
const {chromium}=require(path.resolve(root,'../../../../../../../app-momee/apps/web/node_modules/@playwright/test'));
async function main(){
 const browser=await chromium.launch(),p=await browser.newPage();
 const images=[],labels=[],report=[];
 try{
  await p.goto('about:blank');
  for(const direction of ['forward','reverse'])for(const prior of [true,false]){
   const file=path.resolve(prior?'../m1.2c1b4a-lower-arm-transition-refinement/review':'review',direction+'.webm');
   const cuts=prior?[direction==='forward'?.827:.49]:direction==='forward'?[.45,.906]:[.423,.806];
   const result=await p.evaluate(async({data,cuts})=>{
     const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'video/webm'}));
     const v=document.createElement('video');v.src=url;v.muted=true;
     const c=document.createElement('canvas');c.width=72;c.height=84;const g=c.getContext('2d');
     const requested=cuts.flatMap(t=>[-.099,-.066,-.033,0,.033,.066].map(delta=>t+delta));
     const found=requested.map(()=>({distance:Infinity}));let frames=0;
     await new Promise((resolve,reject)=>{
       function frame(_,info){
         const time=info.mediaTime;frames++;
         g.drawImage(v,692,738,72,84,0,0,72,84);
         requested.forEach((target,i)=>{const d=Math.abs(time-target);if(d<found[i].distance)found[i]={distance:d,time,png:c.toDataURL()};});
         if(time>Math.max(...requested)+.05){v.pause();resolve();}else v.requestVideoFrameCallback(frame);
       }
       v.onerror=()=>reject(Error('Decode error'));v.requestVideoFrameCallback(frame);v.play().catch(reject);
     });
     URL.revokeObjectURL(url);return {found,frames};
   },{data:fs.readFileSync(file).toString('base64'),cuts});
   for(let j=0;j<cuts.length;j++){
     const row=labels.length,samples=result.found.slice(j*6,j*6+6);
     labels.push((direction==='forward'?'Lift':'Return')+' · '+(prior?'C1b4a sleeve exchange':(direction==='forward'?['release → new','new → intermediate']:['intermediate → new','new → release'])[j]));
     for(const [i,s] of samples.entries()){
       const png=Buffer.from(s.png.split(',')[1],'base64');
       images.push({input:await sharp(png).resize(108,126,{kernel:'nearest'}).png().toBuffer(),left:16+117*i,top:87+row*160});
     }
     report.push({direction,prior,times:samples.map(s=>s.time),observedPresentations:result.frames});
   }
  }
 }finally{await browser.close();}
 const width=726,height=1036,lines=['<text x="16" y="31" font-size="23">Lower arm at normal speed · 191 px figure</text>','<text x="16" y="55" font-size="14">Recorded hand and sleeve crops at 1.5×. Each row runs left to right over roughly 0.17 s.</text>'];
 labels.forEach((s,i)=>lines.push('<text x="16" y="'+(81+160*i)+'" font-size="15">'+s+'</text>'));
 images.push({input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><g fill="#493a30" font-family="Helvetica,Arial">'+lines.join('')+'</g></svg>'),left:0,top:0});
 await sharp({create:{width,height,channels:3,background:'#faf6ec'}}).composite(images).png().toFile('review/normal-191.png');
 fs.writeFileSync('review/normal-191.json',JSON.stringify(report,null,2)+'\n');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
