// Verify the file entry point and the live Phaser canvas using the installed C0 browser tooling.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),workspace=path.resolve(root,'../../../../../../..');
const {chromium}=require(path.join(workspace,'app-momee/apps/web/node_modules/@playwright/test'));
const {sharp}=require('./art.cjs');
process.chdir(root);
const review=path.join(root,'review'),room=path.resolve(root,'../../../../review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png');
const origin='http://local-study.test/',url=f=>origin+path.relative(workspace,f);
const local=(file,data)=>fs.writeFileSync(path.join(review,file),Buffer.from(data.split(',')[1],'base64'));
async function main(){
  const browser=await chromium.launch();
  try{
    const p=await browser.newPage({viewport:{width:940,height:730},deviceScaleFactor:1});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL(path.join(root,'index.html')).href);
    await p.waitForFunction(()=>window.waveReview?.pose.t>=0);
    const allowed=new Set(['index.html','src/preview.js','src/timeline.js','media/neutral.png','media/expressions.png','media/arm-poses.png','review/lift-probe.png',
      '../m1.2c0-full-body-motion-prototype/src/preview.css','../m1.2c0-full-body-motion-prototype/src/timeline.js'].map(f=>path.resolve(root,f)).concat(room,path.join(workspace,'app-momee/apps/web/node_modules/phaser/dist/phaser.min.js')));
    await p.route('**/*',route=>{
      const u=new URL(route.request().url());const f=path.resolve(workspace,'.'+u.pathname);
      return u.origin===origin.slice(0,-1)&&allowed.has(f)?route.fulfill({path:f}):route.abort();
    });
    await p.goto(url(path.join(root,'index.html')));await p.waitForFunction(()=>window.waveReview);
    const result={phaser:await p.evaluate(()=>Phaser.VERSION),browser:browser.version(),directFile:true};
    // Render the unsuccessful lift in real time, including the actual exchange on
    // the way up and back. Only the diagnostic view shows this rejected motion.
    const trial=await p.evaluate(async url=>{
      const im=new Image();im.src=url;await im.decode();const cv=document.createElement('canvas');cv.width=260;cv.height=381;
      cv.style='position:fixed;left:0;top:0;z-index:20';document.body.append(cv);
      const g=cv.getContext('2d',{willReadFrequently:true}),snapshots=[],samples=[];
      const stream=cv.captureStream(30),rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9'}),chunks=[];rec.ondataavailable=e=>chunks.push(e.data);
      const stop=new Promise(ok=>rec.onstop=ok);rec.start();
      let start=null,last=-1,previous=null;
      await new Promise(resolve=>{function draw(t){
        if(start===null)start=t;const time=t-start;
        const n=time<1350?Math.round(32*Math.min(1,time/1100)):time<2050?33:Math.round(32*(1-Math.min(1,(time-2050)/1100)));
        g.fillStyle='#f6ecdc';g.fillRect(0,0,260,381);g.drawImage(im,(n%8)*260,Math.floor(n/8)*381,260,381,0,0,260,381);
        if(last!==n){const px=g.getImageData(0,0,260,381).data;let differences=0;if(previous)for(let i=0;i<px.length;i+=4)if(Math.abs(px[i]-previous[i])+Math.abs(px[i+1]-previous[i+1])+Math.abs(px[i+2]-previous[i+2])>40)differences++;
          samples.push({from:last,to:n,differences});previous=px;
          if([0,6,15,23,32,33].includes(n)&&!snapshots.some(s=>s.n===n))snapshots.push({n,png:cv.toDataURL()});last=n;}
        if(time>=3350)resolve();else requestAnimationFrame(draw);
      }requestAnimationFrame(draw)});
      rec.stop();await stop;stream.getTracks().forEach(t=>t.stop());cv.remove();
      const video=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});
      return {samples,snapshots,video};
    },url(path.join(review,'lift-probe.png')));
    local('lift-test.webm',trial.video);result.trial={framesSeen:trial.samples.length,exchanges:trial.samples.filter(s=>s.from===33||s.to===33)};
    const tileList=trial.snapshots.sort((a,b)=>a.n-b.n);
    const labels=['Rest','Small release','Early bend','Forearm turns','Resting hand raised','Approved greeting'];
    const text=(w,h,title,items)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><g fill="#47382e" font-family="Helvetica,Arial,sans-serif"><text x="16" y="32" font-size="22">'+title+'</text>'+items.map(([x,y,t])=>'<text x="'+x+'" y="'+y+'" font-size="15">'+t+'</text>').join('')+'</g></svg>');
    assert.equal(tileList.length,6);
    const sheets=tileList.map((s,i)=>({input:Buffer.from(s.png.split(',')[1],'base64'),left:16+260*i,top:77}));
    await sharp({create:{width:1592,height:473,channels:3,background:'#faf6ee'}}).composite([...sheets,{input:text(1592,473,'Lift feasibility · captured intermediate frames',labels.map((t,i)=>[16+260*i,64,t])),top:0,left:0}]).png().toFile('review/intermediate.png');
    // Live canvas inspection at all three sizes on all three grounds.
    result.runs={};
    for(const ground of ['cream','charcoal','bedroom']){
      await p.selectOption('#ground',ground);
      const run=await p.evaluate(async({ground,roomURL})=>{
        const recording=ground==='charcoal',mode=recording?'combined':'wave';
        document.querySelector('[data-mode="'+mode+'"]').click();
        const cvs=document.querySelector('#stage canvas'), stage=document.querySelector('#stage'),w=stage.clientWidth,h=stage.clientHeight;
        const read=document.createElement('canvas');read.width=w;read.height=h;const r=read.getContext('2d',{willReadFrequently:true});
        const capture=document.createElement('canvas');capture.width=w;capture.height=h+64;const c=capture.getContext('2d');
        const room=new Image();room.src=roomURL;await room.decode();
        const stream=recording?capture.captureStream(30):null,rec=stream?new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:2400000}):null;
        const chunks=[];let stopped;if(rec){rec.ondataavailable=e=>chunks.push(e.data);stopped=new Promise(ok=>rec.onstop=ok);rec.start();}
        const soles=[new Set(),new Set(),new Set()],tips=[[],[],[]],faces=new Set(),snapshots={},waits=[],angles=[],sections=new Set(),waveCells=new Set();
        let priorAngle=null,gateAt=null,initial,ending,frameCount=0;
        const rgba=(px,x,y,a=3)=>px[(y*w+x)*4+a];
        await new Promise(resolve=>{function tick(now){
          const q=waveReview.pose;sections.add(q.section);faces.add(q.face);frameCount++;
          r.clearRect(0,0,w,h);r.drawImage(cvs,0,0,w,h);
          const px=r.getImageData(0,0,w,h).data;
          if(!initial&&q.t<350)initial=new Uint8ClampedArray(px);
          if(q.stage==='Wrist wave'&&q.angle!==priorAngle){angles.push(q.angle);priorAngle=q.angle;waveCells.add(q.tile);}
          waveReview.figures.forEach(([mid,floor],i)=>{
            const hh=[299,255,191][i],scale=hh/1446;
            for(const [lo,hi] of [[290,405],[563,700]]){
              let bottom=-1;
              for(let y=floor+1;y>=floor-8&&bottom<0;y--)for(let x=Math.ceil(mid+(lo-592)*scale);x<=mid+(hi-592)*scale;x++){
                if(rgba(px,x,y)>105){bottom=y;break;}
              }
              soles[i].add(bottom);
            }
            if(q.stage==='Wrist wave'){
              // Centroid of the painted upper fingers above the palm, in the live canvas.
              let mass=0,moment=0;
              for(let y=Math.floor(floor+(373-1510)*scale);y<=Math.ceil(floor+(416-1510)*scale);y++)
                for(let x=Math.floor(mid+(815-592)*scale);x<Math.ceil(mid+(945-592)*scale);x++){
                  const a=rgba(px,x,y);mass+=a;moment+=x*a;}
              if(mass)tips[i].push(moment/mass);
            }
          });
          if(ground==='bedroom'){
            const k=q.section===1&&q.stage==='Wrist wave'&&q.angle>=5?'wave':null;
            if(k&&!snapshots[k])snapshots[k]=true;
          }
          c.fillStyle='#faf6ee';c.fillRect(0,0,w,h+64);c.fillStyle='#40362f';c.font='18px sans-serif';
          c.fillText('Mom’s first wave   ·   '+q.stage,16,27);
          c.font='14px sans-serif';c.fillText(q.end&&q.section<2?'Missing lift drawing  ·  review pauses before changing pose':(recording?'Combined   ·   blink, speech and breathing':'Wave'),16,51);
          c.fillStyle=ground==='charcoal'?'#303238':'#f6ecdc';c.fillRect(0,64,w,h);
          if(ground==='bedroom'){const s=Math.max(w/room.width,h/room.height);c.save();c.beginPath();c.rect(0,64,w,h);c.clip();c.drawImage(room,(w-room.width*s)/2,64+(h-room.height*s)/2,room.width*s,room.height*s);c.restore();}
          c.drawImage(cvs,0,64,w,h);c.fillStyle=ground==='charcoal'?'#f8eedc':'#45372c';c.font='14px sans-serif';c.textAlign='center';
          waveReview.figures.forEach(([x,y],i)=>c.fillText([299,255,191][i]+' px',x,64+y+24));c.textAlign='left';
          if(q.section===1&&q.angle===5.5&&!snapshots.plate)snapshots.plate=capture.toDataURL();
          if(q.end&&q.section<2){if(gateAt===null)gateAt=now;
            if(now-gateAt>550){waits.push(q.t);document.querySelector('#step').click();gateAt=null;}
          }else if(q.end){ending=px;return resolve();}
          requestAnimationFrame(tick);
        }requestAnimationFrame(tick)});
        let video;if(rec){rec.stop();await stopped;stream.getTracks().forEach(t=>t.stop());
          video=await new Promise(ok=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});}
        let endDiff=0;for(let i=0;i<ending.length;i++)if(ending[i]!==initial[i])endDiff++;
        return {video,snapshots,frameCount,waits,angles,sections:[...sections],faces:[...faces],endDiff,soles:soles.map(s=>[...s]),tips:tips.map(s=>Math.max(...s)-Math.min(...s))};
      },{ground,roomURL:url(room)});
      if(run.video)local('combined.webm',run.video);
      assert(run.snapshots.plate);local('playback-'+ground+'.png',run.snapshots.plate);
      delete run.video;delete run.snapshots;
      result.runs[ground]=run;assert.deepEqual(run.waits,[1100,3270]);assert.equal(run.endDiff,0);
      for(const a of run.soles)assert.deepEqual(a,[322]);for(const t of run.tips)assert(t>1);
    }
    await p.click('[data-mode=idle]');await p.click('#pause');const hold=await p.evaluate(()=>waveReview.pose.t);await p.waitForTimeout(95);
    assert.equal(await p.evaluate(()=>waveReview.pose.t),hold);await p.click('#pause');
    result.performance=await p.evaluate(()=>new Promise(resolve=>{
      const intervals=[];let previous;
      function tick(t){if(previous!==undefined)intervals.push(t-previous);previous=t;if(intervals.length<160)return requestAnimationFrame(tick);
        intervals.sort((a,b)=>a-b);resolve({samples:intervals.length,median:intervals[80],p95:intervals[152],max:intervals.at(-1)});}
      requestAnimationFrame(tick);
    }));
    await p.click('[data-mode=wave]');await p.waitForFunction(()=>waveReview.pose.end);await p.click('#step');
    result.wavePerformance=await p.evaluate(()=>new Promise(resolve=>{
      const intervals=[];let prev;
      function tick(t){const q=waveReview.pose;if(q.stage==='Wrist wave'){if(prev)intervals.push(t-prev);prev=t;}
        if(q.t<3100)return requestAnimationFrame(tick);
        intervals.sort((a,b)=>a-b);resolve({samples:intervals.length,median:intervals[Math.floor(intervals.length*.5)],p95:intervals[Math.floor(intervals.length*.95)],max:intervals.at(-1)});}
      requestAnimationFrame(tick);
    }));
    await p.click('#replay');assert((await p.evaluate(()=>waveReview.pose.t))<250);
    await p.setViewportSize({width:390,height:870});await p.waitForTimeout(100);
    result.mobileFits=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
    result.errors=errors;assert.deepEqual(errors,[]);assert(result.mobileFits);
    fs.writeFileSync('review/playback.json',JSON.stringify(result,null,2)+'\n');
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1});
