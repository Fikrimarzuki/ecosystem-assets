const {createRequire}=require('node:module');
const fs=require('node:fs'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const app=path.resolve('../../../../../../../app-momee');
const sharp=createRequire(require.resolve(path.join(app,'apps/web/node_modules/next/package.json')))('sharp');
const info=require('./verification.json');
const old='../m1.1i-b-facial-animation';
const room='../../../../review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png';
const rgba=async input=>sharp(input).ensureAlpha().raw().toBuffer();
const crop=(input,x,y,w,h)=>sharp(input).extract({left:x,top:y,width:w,height:h}).png().toBuffer();
const resize=(input,w,h)=>sharp(input).resize(w,h,{fit:'fill'}).png().toBuffer();
const tile=(w,h,color)=>sharp({create:{width:w,height:h,channels:3,background:color}}).png().toBuffer();
const paper='#faf6ef';
class Sheet{
  constructor(w,h,title,sub){this.w=w;this.h=h;this.text=[];this.images=[];
    this.label(title,24,42,29);this.label(sub,25,71,15);}
  label(t,x,y,size=15,fill='#453931'){this.text.push(`<text x="${x}" y="${y}" font-family="Helvetica Neue,Arial,sans-serif" font-size="${size}" fill="${fill}">${t}</text>`);}
  put(input,left,top){this.images.push({input,left,top});}
  async save(name){
    const overlay=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}">${this.text.join('')}</svg>`);
    await sharp(await tile(this.w,this.h,paper)).composite([...this.images,{input:overlay,top:0,left:0}]).png().toFile('review/'+name+'.png');
  }
}
const groups=['#784937','#e7ac7e','#d47870','#8887a7','#557fa0','#b593c4','#74acca','#c99d53','#a29e6d','#77a188','#bb7f51','#9f6657'];
const anchors={ground:[495,1509],neck:[514,480],shoulderL:[363,558],shoulderR:[658,558],elbowL:[329,755],elbowR:[689,755],wristL:[282,968],wristR:[727,968],hipL:[442,870],hipR:[584,870],kneeL:[416,1159],kneeR:[615,1160],ankleL:[380,1425],ankleR:[596,1425],hairPart:[592,173]};
async function bodySheets(){
  const subject=await crop('composite.png',191,63,637,1448);
  const s=new Sheet(1000,554,'Silhouette and background removal','Same reopened neutral composite on cream, charcoal and the existing Momee bedroom artwork.');
  const roomPlate=await sharp(room).resize(320,400,{fit:'cover',position:'centre'}).png().toBuffer();
  for(const [i,bg] of [await tile(320,400,'#fff8ea'),await tile(320,400,'#292528'),roomPlate].entries()){
    const x=12+i*328;s.put(bg,x,98);s.put(await resize(subject,163,370),x+79,116);s.label(['Light','Dark','Bedroom'][i],x+8,528,18);
  }
  await s.save('backgrounds');
  const detail=new Sheet(1040,541,'Edge detail','Crown, viewer-left fingers and sneaker from the composite. Two display pixels per native source pixel.');
  const cases=[[363,95,150,81],[233,1011,105,80],[257,1441,151,76]];
  for(const [r,bg] of ['#fff8ea','#292528'].entries()){
    for(const [i,[x,y,w,h]] of cases.entries()){
      const cut=await crop('composite.png',x,y,w,h);
      const buf=await sharp(cut).flatten({background:bg}).resize(w*2,h*2,{kernel:'nearest'}).png().toBuffer();
      detail.put(buf,[24,392,704][i],99+r*195);detail.label(['Dry-brush edge','Finger gap','Sole edge'][i],[24,392,704][i],278+r*195);
    }
  }
  await detail.save('edge-detail');
  const game=new Sheet(845,466,'Standing figure at gameplay scale','Crown-to-sole heights at 100% display. The 290-unit adult uses the three established camera zooms.');
  for(const [i,h] of [299,255,191].entries()){
    const cx=146+i*277,w=Math.round(h*637/1448);game.put(await resize(subject,w,h),cx-Math.floor(w/2),394-h);
    game.label(['Desktop · 299 px','Phone portrait · 255 px','Landscape dialogue · 191 px'][i],20+i*277,433,17);
  }
  await game.save('gameplay');
  const board=new Sheet(995,740,'Layer ownership and proposed pivots','Viewer-left and viewer-right throughout. Dots are anatomical estimates in the source canvas.');
  const components=[];
  for(const [idx,p] of info.parts.entries()){
    const raw=await rgba(p.file),colour=groups[idx].slice(1).match(/../g).map(h=>parseInt(h,16));
    for(let i=0;i<raw.length;i+=4)for(let c=0;c<3;c++)raw[i+c]=colour[c];
    const paint=await sharp(raw,{raw:{width:p.size[0],height:p.size[1],channels:4}}).png().toBuffer();
    components.push({input:paint,left:p.xy[0],top:p.xy[1]});
  }
  const full=await sharp({create:{width:1024,height:1576,channels:4,background:'#00000000'}}).composite(components).png().toBuffer();
  board.put(await resize(full,394,606),30,96);
  board.put(await resize('composite.png',394,606),503,96);
  for(const [i,p] of info.parts.entries()){
    board.text.push(`<circle cx="375" cy="${150+35*i}" r="6" fill="${groups[i]}"/>`);
    board.label(p.name,388,155+35*i,15);
  }
  for(const [name,[x,y]] of Object.entries(anchors)){
    const xx=503+x*394/1024,yy=96+y*606/1576;
    board.text.push(`<circle cx="${xx}" cy="${yy}" r="3.7" fill="#47352e" stroke="white" stroke-width="1.4"/>`);
    if(!name.endsWith('L'))board.label(name,Math.round(xx+9),Math.round(yy+4),13);
  }
  await board.save('ownership-and-pivots');
  fs.writeFileSync('evidence/anchors.json',JSON.stringify({canvas:[1024,1576],units:'source pixels, top-left origin; L/R are viewer sides; approximate, untested',anchors},null,2)+'\n');
}
async function faceStudy(){
  const {width:w,height:h}=await sharp('transparent.png').metadata();
  const map={left:170,top:55,width:684,height:855};
  async function mapped(file,mask=false){
    const resized=sharp(file).resize(map.width,map.height,{fit:'fill',kernel:mask?'linear':'lanczos3'});
    if(mask)return resized.greyscale().raw().toBuffer();
    return resized.ensureAlpha().raw().toBuffer();
  }
  const base=await rgba('transparent.png');
  const neutral=await mapped(old+'/b0/neutral/composite.png');
  const study=new Sheet(1170,777,'Facial reuse on Candidate B','Static diagnostic crops only. All four columns use the same scale within each row. Contours show the permitted area.');
  for(const [i,t] of ['B with mask outline','B neutral','Direct donor paint','Donor change on B'].entries())study.label(t,20+i*290,104,16);
  const report={mapping:map,alignments:{},trials:{}};
  const plateRegions={eyeL:[400,284,86,86],eyeR:[554,286,86,85],nose:[501,354,42,32],mouth:[480,387,76,36],brow:[566,241,74,44]};
  for(const [key,[x,y,rw,rh]] of Object.entries(plateRegions)){
    let best={mae:Infinity};
    for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++){
      let err=0;for(let v=y;v<y+rh;v++)for(let u=x;u<x+rw;u++){
        const n=((v-map.top)*684+u-map.left)*4,b=((v+dy)*w+u+dx)*4;
        for(let c=0;c<3;c++)err+=Math.abs(base[b+c]-neutral[n+c]);
      }
      const mae=err/(rw*rh*3);if(mae<best.mae)best={dx,dy,mae};
    }
    report.alignments[key]=best;
  }
  for(const [row,key] of ['blink','mouth-small','mouth-wide'].entries()){
    const donor=await mapped(old+'/b1/candidates/'+key+'.png');
    const mask=await mapped(old+'/b0/masks/'+key+'.png',true);
    const [x0,y0,cw,ch]=row===0?[385,278,260,99]:[460,364,120,75];
    const buffers=Array.from({length:4},()=>Buffer.alloc(cw*ch*4));
    let coreErr=0,coreSamples=0,featherNullError=0,featherCount=0,clips=0,clipPixels=0;
    const seam=[[],[],[]],skin=[];
    for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
      const p=(y*cw+x)*4,b=((y+y0)*w+x+x0)*4,m=(y+y0-map.top)*684+x+x0-map.left,v=mask[m];
      const boundary=v>40 && [-1,1,-684,684].some(d=>mask[m+d]<=40);
      let clipped=false;
      for(let c=0;c<3;c++){
        const B=base[b+c],N=neutral[4*m+c],E=donor[4*m+c],delta=E-N;
        buffers[0][p+c]=boundary?[0,100,120][c]:B;
        buffers[1][p+c]=B;
        buffers[2][p+c]=Math.round(B+(E-B)*v/255);
        // B1 already has a feathered change. Limit its mapped difference to mask support.
        const t=B+(v?delta:0);
        buffers[3][p+c]=Math.max(0,Math.min(255,t));
        if(v===255){coreErr+=Math.abs(B-N);coreSamples++;}
        if(v>0&&v<255){featherNullError+=Math.abs(Math.round(B+(N-B)*v/255)-B);featherCount++;}
        if(t>255||t<0){clips++;clipped=true;}
      }
      if(clipped)clipPixels++;
      for(const buf of buffers)buf[p+3]=255;
      if(v>=64 && v<=200 && x>0 && y>0){
        for(let j=1;j<=3;j++)seam[j-1].push(Math.max(...[0,1,2].map(c=>Math.abs(buffers[j][p+c]-buffers[j][p-4+c]))));
      }
      // High-frequency luma variation on feather skin, a paired measure at the same coordinates.
      if(x>0&&y>0&&v>=16&&v<=230 && base[b]>220 && base[b+1]>155){
        const hp=buf=>{const L=i=>.2126*buf[i]+.7152*buf[i+1]+.0722*buf[i+2];return L(p)-(L(p-4)+L(p-4*cw))/2;};
        skin.push(buffers.slice(1).map(hp));
      }
    }
    const y=127+row*211;
    study.label(['Blink','Small-open','Wide-open'][row],19,y+19,16);
    for(let j=0;j<4;j++){
      const bw=row===0?273:240,bh=Math.round(ch*bw/cw);
      const buf=await sharp(buffers[j],{raw:{width:cw,height:ch,channels:4}}).resize(bw,bh,{kernel:'nearest'}).png().toBuffer();
      study.put(buf,16+j*290,y+29);
    }
    const p95=a=>a.sort((a,b)=>a-b)[Math.floor(a.length*.95)];
    report.trials[key]={coreNeutralChannelMAE:coreErr/coreSamples,featherNeutralTransplantMAE:featherNullError/featherCount,
      clippedResidualChannels:clips,clippedResidualPixels:clipPixels,featherHorizontalStepP95_B_direct_delta:seam.map(p95),
      featherSkinRMS_B_direct_delta:[0,1,2].map(i=>Math.sqrt(skin.reduce((sum,a)=>sum+a[i]**2,0)/skin.length)),skinSamples:skin.length};
  }
  await study.save('facial-reuse');
  fs.writeFileSync('evidence/facial-reuse.json',JSON.stringify(report,null,2)+'\n');
}
(async()=>{await bodySheets();await faceStudy();})().catch(e=>{console.error(e);process.exitCode=1;});
