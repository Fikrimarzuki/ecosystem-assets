const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{sharp,root}=require('./build.cjs');
const {chromium}=require(path.resolve(root,'../../../../../../../app-momee/apps/web/node_modules/@playwright/test'));
const decode=s=>Buffer.from(s.split(',')[1],'base64');
async function sheet(name,title,cols,rows,cellW,cellH,items,subtitle){
 const width=32+cols*cellW,height=92+rows*(cellH+34),layers=[];
 const texts=[['18','33',title,23],['18','60',subtitle,15]];
 for(const [i,{input,caption}] of items.entries()){
  const x=16+(i%cols)*cellW,y=84+Math.floor(i/cols)*(cellH+34);
  layers.push({input,left:x,top:y+22});texts.push([x,y+15,caption,13]);
 }
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><g font-family="Helvetica,Arial" fill="#493a30">'+texts.map(([x,y,s,z])=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'">'+s+'</text>').join('')+'</g></svg>';
 layers.push({input:Buffer.from(svg),left:0,top:0});
 await sharp({create:{width,height,channels:3,background:'#faf6ec'}}).composite(layers).png().toFile('review/'+name+'.png');
}
async function main(){
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:980,height:760},deviceScaleFactor:1});
  await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForFunction(()=>window.greetingReview);
  const keys=[0,48,71,72,96,119,120,144],items=[];
  const marks=await p.evaluate(keys=>{
    const stamps={};for(let t=0;t<=3000;t++){
      const {tile}=GreetingMotion.sample('full',t);if(keys.includes(tile)&&!(tile in stamps))stamps[tile]=t;
    }
    const down={};for(let t=4880;t<=7200;t++){
      const {tile}=GreetingMotion.sample('full',t);if(keys.includes(tile)&&!(tile in down))down[tile]=t;
    }
    return {up:stamps,down};
  },keys);
  for(const ground of ['cream','charcoal','bedroom']){
    await p.selectOption('#ground',ground);
    for(const k of keys){
      await p.evaluate(t=>{const slider=document.getElementById('scrub');slider.value=t;slider.dispatchEvent(new Event('input'));},marks.up[k]);
      await p.evaluate(()=>new Promise(ok=>greetingReview.game.events.once('postrender',ok)));
      const a=await p.evaluate(()=>greetingReview.anchors[2]);
      const box=await p.locator('#stage').boundingBox();
      const input=await p.screenshot({clip:{x:Math.round(box.x+a[0]-66),y:Math.round(box.y+a[1]-194),width:138,height:196}});
      const labels=['Rest','Release','Lower · before','Lower · after','Intermediate','Upper · before','Upper · after','Raised'];
      items.push({input,caption:labels[keys.indexOf(k)]});
    }
  }
  await sheet('gameplay-191','Greeting at 191 px',8,3,144,196,items,'Actual display pixels. Rows show cream, charcoal and bedroom. Each adjacent exchange advances by one sampled arm position.');
  const evidence={};
  for(const [name,mode] of [['full-greeting','full'],['reverse','reverse']]){
    const base64=fs.readFileSync('review/'+name+'.webm').toString('base64');
    const times=mode==='full'?[marks.up[72],marks.up[120]]:[marks.down[119]-4660,marks.down[71]-4660];
    const targets=times.flatMap(t=>[-160,-100,-50,0,50,100,160].map(delta=>t+delta));
    const video=await p.evaluate(async({base64,targets})=>{
      const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(base64),s=>s.charCodeAt(0))],{type:'video/webm'}));
      const v=document.createElement('video');v.src=url;v.muted=true;document.body.append(v);
      const canvas=document.createElement('canvas');canvas.width=122;canvas.height=169;
      const g=canvas.getContext('2d'), shots=new Array(targets.length),diffs=new Array(targets.length).fill(Infinity);
      let n=0,last=0,first=Infinity;
      const done=new Promise((ok,fail)=>{v.onended=ok;v.onerror=()=>fail(Error('decode failed'));});
      function frame(_,info){
        n++;const ms=info.mediaTime*1000;first=Math.min(first,ms);last=ms;
        if(targets.some((t,i)=>Math.abs(t-ms)<diffs[i])){
          const cx=Math.round(v.videoWidth/6),base=366;
          g.drawImage(v,cx-12,base-243,122,169,0,0,122,169);
          targets.forEach((t,i)=>{const d=Math.abs(t-ms);if(d<diffs[i]){diffs[i]=d;shots[i]={ms,png:canvas.toDataURL()};}});
        }
        if(!v.ended)v.requestVideoFrameCallback(frame);
      }
      v.requestVideoFrameCallback(frame);await v.play();await done;v.remove();URL.revokeObjectURL(url);
      return {shots,n,last,first};
    },{base64,targets});
    assert(video.n>60);const frames=[];
    for(const shot of video.shots){
      const input=await sharp(decode(shot.png)).resize(146,203,{fit:'fill'}).png().toBuffer();
      frames.push({input,caption:(shot.ms/1000).toFixed(2)+' s'});
    }
    await sheet('transitions-'+mode,mode==='full'?'Lift · frames from the greeting recording':'Lowering · frames from the return recording',
      7,2,152,203,frames,mode==='full'?'First row shows release to intermediate. Second row shows intermediate to raised. Read each row from left to right.':
        'First row shows raised to intermediate. Second row shows intermediate to release. Read each row from left to right.');
    evidence[name]={decodedFrames:video.n,firstMs:video.first,lastMs:video.last,sampleTimesMs:video.shots.map(s=>s.ms),nominalExchangesMs:times};
  }
  fs.writeFileSync('review/recording-check.json',JSON.stringify({marks,evidence},null,2)+'\n');
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
