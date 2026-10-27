const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),workspace=path.resolve(root,'../../../../../../..');
const {chromium}=require(path.join(workspace,'app-momee/apps/web/node_modules/@playwright/test'));
const b3='../m1.2c1b3-complete-greeting-motion/',room='../../../../review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png';
const local=f=>'http://study.test/'+path.relative(workspace,path.resolve(root,f));
const save=(file,uri)=>fs.writeFileSync(path.join(root,'review',file),Buffer.from(uri.split(',')[1],'base64'));
async function main(){
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:1000,height:1240}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForFunction(()=>window.lowerReview);
  const allowed=new Set(['index.html','src/preview.js',room,'../m1.2c0-full-body-motion-prototype/src/preview.css',
    '../m1.2c0-full-body-motion-prototype/src/timeline.js',b3+'src/motion.js',b3+'media/neutral.png',
    ...['../m1.2c1b4b-lower-arm-transition-artwork/media/painted', 'media/sleeve'].flatMap(v=>[0,1].map(i=>v+'-'+i+'.png')),
    '../../../../../../../app-momee/apps/web/node_modules/phaser/dist/phaser.min.js'].map(f=>path.resolve(root,f)));
  await p.route('**/*',r=>{const u=new URL(r.request().url()),file=path.resolve(workspace,'.'+u.pathname);
    return u.origin==='http://study.test'&&allowed.has(file)?r.fulfill({path:file}):r.abort();});
  await p.goto(local('index.html'));await p.waitForFunction(()=>window.lowerReview);
  const qa={phaser:await p.evaluate(()=>Phaser.VERSION),browser:browser.version(),directFile:true,runs:[]};
  for(const ground of ['cream','charcoal','bedroom']){
   await p.selectOption('#ground',ground);
   for(const direction of ['forward','reverse']){
    const record=(ground==='cream'&&direction==='forward')||(ground==='charcoal'&&direction==='reverse');
    const result=await p.evaluate(async({ground,direction,record,roomUrl})=>{
      const w=560,h=844,header=54,stage=document.querySelector('#stage canvas');
      const cv=document.createElement('canvas');cv.width=w;cv.height=h+header;
      const g=cv.getContext('2d'), scene=document.createElement('canvas');scene.width=w;scene.height=h;
      const sg=scene.getContext('2d',{willReadFrequently:true});
      const room=new Image();room.src=roomUrl;await room.decode();
      const bg=document.createElement('canvas');bg.width=w;bg.height=h;const bgctx=bg.getContext('2d');
      bgctx.fillStyle=ground==='charcoal'?'#303238':'#f6ecdc';bgctx.fillRect(0,0,w,h);
      if(ground==='bedroom'){const k=Math.max(w/room.width,h/room.height);bgctx.drawImage(room,(w-k*room.width)/2,(h-k*room.height)/2,k*room.width,k*room.height);}
      const stream=record?cv.captureStream(30):null, chunks=[],rec=record?new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:3600000}):null;
      let stopped;if(rec){stopped=new Promise(ok=>rec.onstop=ok);rec.ondataavailable=e=>chunks.push(e.data);rec.start();}
      const set=(id,v)=>{const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('change'));};
      const shots={},passes=[],soles=Array.from({length:6},()=>new Set());
      let endpointDifferences=0,endpointMax=0,textureMismatch=0,cover=null;
      for(const rate of (record?['1','.25']:['1'])){
        set('speed',rate);set('direction',direction);
        const sequence=[];let ticks=0;
        await new Promise(ok=>{
          function after(){
            const {frame,ended}=lowerReview.state;ticks++;
            const changed=sequence.at(-1)!==frame;if(changed)sequence.push(frame);
            sg.clearRect(0,0,w,h);sg.drawImage(stage,0,0,w,h);
            g.fillStyle='#faf6e9';g.fillRect(0,0,w,header);g.fillStyle='#493b30';g.textAlign='left';g.font='16px system-ui';
            g.fillText((direction==='forward'?'Release → intermediate':'Intermediate → release')+'   ·   '+rate+'×   ·   frame '+frame,12,19);
            g.font='14px system-ui';g.textAlign='center';['C1b4b · original playback','C1b4c · deformed sleeve'].forEach((s,i)=>g.fillText(s,140+280*i,42));
            g.drawImage(bg,0,header);g.drawImage(scene,0,header);g.textAlign='left';
            [299,255,191].forEach((n,i)=>{g.fillStyle='#faf6e9';g.fillRect(6,[8,333,626][i]+header,49,18);g.fillStyle='#493b30';g.fillText(n+' px',8,[22,347,640][i]+header);});
            if(changed){
              const d=sg.getImageData(0,0,w,h).data;
              [318,598,818].forEach((bottom,row)=>[140,420].forEach((cx,col)=>{
                let last=-1;for(let y=bottom+1;y>=bottom-6&&last<0;y--)for(let x=cx-70;x<cx+20;x++)if(d[4*(y*w+x)+3]>128){last=y;break;}
                soles[row*2+col].add(last);
              }));
              if(frame===0||frame===24||frame===48){
                const buffers=[0,1].map(i=>lowerReview.game.textures.get('sample-'+i).getContext().getImageData(0,0,512,723).data);
                for(let j=0;j<buffers[0].length;j++)if(buffers[0][j]!==buffers[1][j])textureMismatch++;
                for(let y=0;y<h;y++)for(let x=0;x<280;x++)for(let c=0;c<4;c++){
                  const i=(y*w+x)*4+c;if(d[i]!==d[i+1120]){endpointDifferences++;endpointMax=Math.max(endpointMax,Math.abs(d[i]-d[i+1120]));}
                }
              }
            }
            if(rate==='.25'&&[11,12,23,24,35,36].includes(frame)&&!shots[frame]){
              const strip=document.createElement('canvas');strip.width=2*105;strip.height=124;const s=strip.getContext('2d');
              for(let col=0;col<2;col++)s.drawImage(cv,140+280*col-12,header+112,105,124,col*105,0,105,124);
              shots[frame]=strip.toDataURL();
            }
            if(!cover&&frame>=25&&frame<=29)cover=cv.toDataURL();
            if(ended){lowerReview.game.events.off('postrender',after);ok();}
          }
          lowerReview.game.events.on('postrender',after);
        });
        passes.push({rate,frames:sequence,presentations:ticks});
      }
      let video=null;if(rec){rec.stop();await stopped;stream.getTracks().forEach(tr=>tr.stop());
        video=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});}
      return {video,shots,cover,stats:{ground,direction,endpointDifferences,endpointMax,textureMismatch,soles:soles.map(x=>[...x]),passes}};
    },{ground,direction,record,roomUrl:local(room)});
    if(record){
      save(direction+'.webm',result.video);
      for(const [key,data] of Object.entries(result.shots))save(direction+'-frame-'+key+'.png',data);
      assert(result.stats.passes[1].frames.length===49);
    }
    if(direction==='forward'&&result.cover)save('playback-'+ground+'.png',result.cover);
    assert.equal(result.stats.textureMismatch,0);
    assert(result.stats.soles.every(rows=>rows.length===1&&rows[0]>0));
    qa.runs.push(result.stats);
   }
  }
  await p.selectOption('#direction','round');await p.selectOption('#speed','1');await p.waitForFunction(()=>lowerReview.state.ended);
  assert.equal(await p.evaluate(()=>lowerReview.state.frame),0);
  await p.locator('#position').fill('31');await p.click('#next');assert.equal(await p.evaluate(()=>lowerReview.state.frame),32);
  await p.click('#prev');await p.waitForTimeout(90);assert.equal(await p.evaluate(()=>lowerReview.state.frame),31);
  await p.click('#replay');await p.click('#pause');const at=await p.evaluate(()=>lowerReview.state.frame);await p.waitForTimeout(100);
  assert.equal(await p.evaluate(()=>lowerReview.state.frame),at);await p.click('#pause');await p.waitForFunction(()=>lowerReview.state.ended);
  qa.controls='round trip, speed, scrub, single-frame steps, pause/resume, replay';qa.errors=errors;assert.equal(errors.length,0);
  // Measure display cadence without recording, pixel readback or screenshot capture.
  qa.performance=await p.evaluate(async()=>{
    const times=[];document.getElementById('replay').click();
    await new Promise(ok=>{
      const cb=()=>{times.push(performance.now());if(lowerReview.state.ended){lowerReview.game.events.off('postrender',cb);ok();}};
      lowerReview.game.events.on('postrender',cb);
    });
    const intervals=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
    return {frames:times.length,medianMs:intervals[Math.floor(intervals.length*.5)],p95Ms:intervals[Math.floor(intervals.length*.95)],maxMs:intervals.at(-1),over25Ms:intervals.filter(x=>x>25).length};
  });
  qa.decodes={};
  for(const name of ['forward','reverse']){
    const filename=path.join(root,'review',name+'.webm');
    const bytes=fs.readFileSync(filename).toString('base64');
    qa.decodes[name]=await p.evaluate(async bytes=>{
      const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))],{type:'video/webm'}));
      const v=document.createElement('video');v.muted=true;v.src=url;document.body.append(v);let count=0,last=0;
      const done=new Promise((ok,fail)=>{v.onended=ok;v.onerror=fail;});
      function presented(_,meta){count++;last=meta.mediaTime;if(!v.ended)v.requestVideoFrameCallback(presented);}
      v.requestVideoFrameCallback(presented);await v.play();await done;URL.revokeObjectURL(url);v.remove();return {count,last};
    },bytes);
    assert(qa.decodes[name].last>5);
  }
  fs.writeFileSync(path.join(root,'review/playback.json'),JSON.stringify(qa,null,2)+'\n');
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
