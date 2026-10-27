const fs=require('node:fs'),path=require('node:path'),{sharp}=require('./art.cjs');
const root=path.resolve(__dirname,'..');
const {chromium}=require(path.resolve(root,'../../../../../../../app-momee/apps/web/node_modules/@playwright/test'));
(async()=>{
 const browser=await chromium.launch(),items=[],text=[],log=[];
 try{
  const p=await browser.newPage();await p.goto('about:blank');
  for(const [section,dir] of ['forward','reverse'].entries()){
   const data=fs.readFileSync('review/'+dir+'.webm').toString('base64');
   const frames=await p.evaluate(async({data,dir})=>{
     const v=document.createElement('video');v.muted=true;
     const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'video/webm'}));v.src=url;
     const cuts=dir==='forward'?[.45,.906]:[.423,.806];
     const requested=cuts.flatMap(t=>[-.067,-.034,0,.033,.066,.099].map(o=>t+o));
     const found=requested.map(()=>({error:Infinity}));
     const c=document.createElement('canvas');c.width=72;c.height=150;const g=c.getContext('2d');
     await new Promise((ok,fail)=>{
       const frame=(_,info)=>{
         const t=info.mediaTime;
         for(const [i,cx] of [140,420].entries())g.drawImage(v,cx-8,739,72,75,0,i*75,72,75);
         requested.forEach((at,i)=>{const error=Math.abs(t-at);if(error<found[i].error)found[i]={error,t,png:c.toDataURL()};});
         if(t>Math.max(...requested)+.06){v.pause();ok();}else v.requestVideoFrameCallback(frame);
       };
       v.onerror=fail;v.requestVideoFrameCallback(frame);v.play().catch(fail);
     });
     URL.revokeObjectURL(url);return found;
   },{data,dir});
   for(let j=0;j<2;j++){
     const y=78+(section*2+j)*182,names=dir==='forward'?['Release → midpoint','Midpoint → intermediate']:['Intermediate → midpoint','Midpoint → release'];
     text.push([14,y,names[j],17],[14,y+39,'C1b4b',15],[14,y+114,'C1b4c',15]);
     for(const [i,shot] of frames.slice(6*j,6*j+6).entries()){
       items.push({input:Buffer.from(shot.png.split(',')[1],'base64'),left:110+81*i,top:y+8});log.push({dir,exchange:j,seconds:shot.t});
     }
   }
  }
 }finally{await browser.close();}
 const width=610,height=802;
 text.push([14,28,'Lower sleeve at gameplay speed',23],[14,51,'Actual 191 px figure crops from the 1× recordings. Read each row left to right.',14]);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><g font-family="Helvetica,Arial" fill="#493c34">'+text.map(([x,y,s,z])=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'">'+s+'</text>').join('')+'</g></svg>';
 items.push({input:Buffer.from(svg),top:0,left:0});
 await sharp({create:{width,height,channels:3,background:'#faf6ec'}}).composite(items).png().toFile('review/normal-191.png');
 fs.writeFileSync('review/normal-191.json',JSON.stringify(log,null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1;});
