const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'), workspace=path.resolve(root,'../../../../../../..');
const {chromium}=require(path.join(workspace,'app-momee/apps/web/node_modules/@playwright/test'));
const room=path.resolve(root,'../../../../review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png');
const url=f=>'http://local-study.test/'+path.relative(workspace,f);
const out=(name,uri)=>fs.writeFileSync(path.join(root,'review',name),Buffer.from(uri.split(',')[1],'base64'));
const rects=JSON.parse(fs.readFileSync(path.join(root,'review/registration.json')));
async function run(){
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:980,height:760},deviceScaleFactor:1});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForFunction(()=>window.greetingReview);
  const allowed=new Set([...['index.html','src/motion.js','src/preview.js','media/neutral.png',
    '../m1.2c0-full-body-motion-prototype/src/preview.css','../m1.2c0-full-body-motion-prototype/src/timeline.js',
    '../m1.2c1b1-first-waving-animation/src/timeline.js','../m1.2c1b1-first-waving-animation/media/expressions.png',
    ...Array.from({length:6},(_,i)=>'media/arm-'+i+'.png')].map(f=>path.resolve(root,f)),room,
    path.join(workspace,'app-momee/apps/web/node_modules/phaser/dist/phaser.min.js')]);
  await p.route('**/*',r=>{
    const u=new URL(r.request().url()),f=path.resolve(workspace,'.'+u.pathname);
    return u.origin==='http://local-study.test'&&allowed.has(f)?r.fulfill({path:f}):r.abort();
  });
  await p.goto(url(path.join(root,'index.html')));await p.waitForFunction(()=>window.greetingReview);
  const qa={phaser:await p.evaluate(()=>Phaser.VERSION),browser:browser.version(),directFile:true,runs:{},keys:rects.topChecks};
  // The Phaser post-render event pairs every measurement with the actual painted frame.
  // The three figures share a texture, but each is separately sampled at its display size.
  for(const [mode,ground,file] of [['full','cream','full-greeting.webm'],['reverse','charcoal','reverse.webm'],['combined','bedroom',null]]){
   await p.selectOption('#ground',ground);
   const result=await p.evaluate(async({mode,ground,record,roomUrl})=>{
    const stage=document.querySelector('#stage'),view=stage.querySelector('canvas'),w=stage.clientWidth,h=stage.clientHeight;
    const cv=document.createElement('canvas');cv.width=w;cv.height=h+44;
    const g=cv.getContext('2d'),pixels=document.createElement('canvas');pixels.width=w;pixels.height=h;
    const pg=pixels.getContext('2d',{willReadFrequently:true});
    const room=new Image();room.src=roomUrl;await room.decode();
    const stream=record?cv.captureStream(30):null,rec=stream?new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:3000000}):null;
    const chunks=[];let stopped;if(rec){rec.ondataavailable=e=>chunks.push(e.data);stopped=new Promise(ok=>rec.onstop=ok);rec.start();}
    const starts=GreetingMotion.ranges[mode],figs=greetingReview.anchors,sizes=[299,255,191];
    const soles=figs.map(()=>[new Set(),new Set()]),faces=new Set(),tiles=new Set(),peaks=[],shots=[];
    let n=0,first,last,atPeak=false,prev=0;
    const m=document.getElementById('mode');m.value=mode;m.dispatchEvent(new Event('change'));
    await new Promise(resolve=>{
      const cb=()=>{
        const pose=greetingReview.pose;pg.clearRect(0,0,w,h);pg.drawImage(view,0,0,w,h);
        const d=pg.getImageData(0,0,w,h).data;if(!first)first=d;last=d;n++;
        faces.add(pose.face);tiles.add(pose.tile);
        if(pose.angle!==prev){peaks.push(pose.angle);prev=pose.angle;}
        figs.forEach(([cx,base],i)=>{
          for(const [j,[lo,hi]] of [[285,404],[563,700]].entries()){
            const sr=sizes[i]/1446;let bot=-1;
            for(let y=base+2;y>base-10&&bot<0;y--)for(let x=Math.ceil(cx+(lo-640)*sr);x<cx+(hi-640)*sr;x++)
              if(d[4*(y*w+x)+3]>120){bot=y;break;}
            soles[i][j].add(bot);
          }
        });
        g.fillStyle='#fbf6e9';g.fillRect(0,0,w,44);g.fillStyle='#4b3a30';g.font='19px Georgia';g.fillText((mode==='reverse'?'Return to rest':'Mom’s greeting')+'   ·   '+pose.stage,16,28);
        g.fillStyle=ground==='charcoal'?'#303238':'#f6ecdc';g.fillRect(0,44,w,h);
        if(ground==='bedroom'){
          const scale=Math.max(w/room.width,h/room.height);
          g.save();g.beginPath();g.rect(0,44,w,h);g.clip();g.drawImage(room,(w-room.width*scale)/2,44+(h-room.height*scale)/2,room.width*scale,room.height*scale);g.restore();
        }
        g.drawImage(view,0,44,w,h);
        g.fillStyle=ground==='charcoal'?'white':'#41342a';g.font='14px sans-serif';g.textAlign='center';
        figs.forEach(([x,y],i)=>g.fillText(sizes[i]+' px',x,y+44+24));g.textAlign='left';
        if(!atPeak&&((mode==='reverse'&&pose.tile===96)||(mode!=='reverse'&&pose.angle===5.5))){shots.push(cv.toDataURL());atPeak=true;}
        if(pose.ended){greetingReview.game.events.off('postrender',cb);resolve();}
      };greetingReview.game.events.on('postrender',cb);
    });
    let changed=0;for(let i=0;i<first.length;i+=4)if(first[i]!==last[i]||first[i+1]!==last[i+1]||first[i+2]!==last[i+2]||first[i+3]!==last[i+3])changed++;
    let video=null;if(rec){rec.stop();await stopped;stream.getTracks().forEach(t=>t.stop());
      video=await new Promise(ok=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});}
    return {review:{presentations:n,tiles:tiles.size,faces:[...faces],angleTrace:peaks,firstLastChangedPixels:changed,
      soles:soles.map(pair=>pair.map(set=>[...set])),start:starts[0],end:starts[1]},video,shot:shots[0]};
   },{mode,ground,record:Boolean(file),roomUrl:url(room)});
   qa.runs[mode]=result.review;if(file)out(file,result.video);
   if(result.shot)out('playback-'+ground+'.png',result.shot);
   assert(result.review.presentations>85);
   if(mode!=='reverse')assert.equal(result.review.firstLastChangedPixels,0);
   for(const pair of result.review.soles)for(const rows of pair)assert(rows.length===1&&rows[0]>0);
  }
  await p.selectOption('#mode','full');
  qa.performanceMs=await p.evaluate(async()=>{
    const times=[];let last=performance.now();
    await new Promise(ok=>{const cb=()=>{const now=performance.now();times.push(now-last);last=now;
      if(times.length>=440){greetingReview.game.events.off('postrender',cb);ok();}};greetingReview.game.events.on('postrender',cb);});
    const v=times.slice(1).sort((a,b)=>a-b);
    return {samples:v.length,median:v[Math.floor(v.length*.5)],p95:v[Math.floor(v.length*.95)],max:v.at(-1),over25ms:v.filter(t=>t>25).length};
  });
  await p.selectOption('#mode','upper');await p.selectOption('#speed','.25');
  await p.click('#pause');const a=await p.evaluate(()=>greetingReview.pose.time);await p.waitForTimeout(130);
  assert.equal(a,await p.evaluate(()=>greetingReview.pose.time));await p.click('#pause');await p.waitForTimeout(150);
  const advance=await p.evaluate(()=>greetingReview.pose.time)-a;assert(advance>12&&advance<95);
  await p.selectOption('#mode','wave');await p.selectOption('#speed','1');await p.click('#replay');
  assert((await p.evaluate(()=>greetingReview.pose.time))<3100);
  for(const mode of ['release','lower','supported']){
   await p.selectOption('#mode',mode);await p.waitForFunction(()=>greetingReview.pose.ended);
  }
  await p.setViewportSize({width:390,height:840});await p.waitForTimeout(100);
  qa.mobileAnchors=await p.evaluate(()=>greetingReview.anchors);qa.speedPauseReplay=true;qa.errors=errors;
  assert.equal(errors.length,0);
  fs.writeFileSync(path.join(root,'review/playback.json'),JSON.stringify(qa,null,2)+'\n');
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
