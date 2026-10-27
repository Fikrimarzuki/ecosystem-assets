const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');
const study = path.resolve(__dirname, '..');
const workspace = path.resolve(study, '../../../../../../..');
const output = path.join(study, 'review');
const { chromium } = require(path.join(workspace, 'app-momee/apps/web/node_modules/@playwright/test'));
const b1 = path.resolve(study, '../m1.1i-b-facial-animation/b1');
const lineage = require(path.join(b1, 'provenance.json'));
const files = [[lineage.source, lineage.source_sha256], [lineage.neutral, lineage.neutral_sha256],
  ...lineage.generations.map(g => [g.candidate, g.candidate_sha256])];
function verifyInputs() {
  for (const [file, expected] of files) {
    assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.resolve(b1, file))).digest('hex'), expected);
  }
}
function saveImage(name, url) {
  fs.writeFileSync(path.join(output, name), Buffer.from(url.split(',')[1], 'base64'));
}

async function main() {
  verifyInputs();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 824, height: 710 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(path.join(study, 'index.html')).href);
    await page.waitForFunction(() => window.portraitReview?.pose.t > 100);
    // The real file entry point works. Re-serve the same files in memory under one
    // review origin so Chromium permits pixel reads and recording of the canvas.
    const allowed = new Set(['index.html','src/timeline.js','src/preview.js','src/preview.css']
      .map(n => path.join(study,n)).concat(files.slice(1).map(([f]) => path.resolve(b1,f)),
        path.join(workspace,'app-momee/apps/web/node_modules/phaser/dist/phaser.min.js')));
    await page.route('http://portrait.test/**', route => {
      const file = path.resolve(workspace, '.' + new URL(route.request().url()).pathname);
      return allowed.has(file) ? route.fulfill({ path: file }) : route.abort();
    });
    await page.goto('http://portrait.test/' + path.relative(workspace, path.join(study,'index.html')));
    await page.waitForFunction(() => window.portraitReview?.pose.t > 100);
    const evidence = { phaser: await page.evaluate(() => Phaser.VERSION), browser: browser.version(), inputs: files };
    evidence.isolated = await page.evaluate(async () => {
      const stage = document.querySelector('#stage');
      const game = stage.querySelector('canvas');
      const cvs = document.createElement('canvas');
      cvs.width = stage.clientWidth;
      cvs.height = stage.clientHeight;
      const ctx = cvs.getContext('2d', {willReadFrequently:true});
      const samples = {};
      const hashes = {};
      async function sample(mode, frame) {
        document.querySelector('[data-mode="' + mode + '"]').click();
        return new Promise(resolve => {
          function tick() {
            const pose = portraitReview.pose;
            if (pose.mode === mode && pose.t > 50 && pose.frame === frame) {
              ctx.drawImage(game, 0, 0, cvs.width, cvs.height);
              resolve(ctx.getImageData(0,0,cvs.width,cvs.height).data);
            } else requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
      }
      const neutral = await sample('blink','neutral');
      for (const [mode, frame] of [['blink','blink'],['talk','mouth-small'],['talk','mouth-wide']]) {
        const pixels = await sample(mode,frame);
        const repeat = await sample(mode,frame);
        if (pixels.some((v,i) => v !== repeat[i])) throw Error('Replay differs: ' + frame);
        const bounds = frame === 'blink' ? [[385,389,511,503],[637,391,761,504]] :
          [frame === 'mouth-small' ? [521,552,623,595] : [519,538,626,609]];
        samples[frame] = [160,128,96].map((size,i) => {
          const {x,y} = portraitReview.positions[i];
          const width = Math.round(1122 * size / 1232);
          const left = x - width/2;
          const top = y - size;
          const boxes = bounds.map(([x0,y0,x1,y1]) => [left+x0*width/1122-2, top+(y0-15)*size/1232-2,
            left+x1*width/1122+2, top+(y1-15)*size/1232+2]);
          let changed = 0, outside = 0, maxDifference = 0;
          for (let yy=0; yy<cvs.height; yy++) {
            for (let xx=Math.floor(i*cvs.width/3); xx<Math.floor((i+1)*cvs.width/3); xx++) {
              const index = (yy*cvs.width+xx)*4;
              const delta = Math.max(...[0,1,2].map(c => Math.abs(neutral[index+c]-pixels[index+c])));
              if (!delta) continue;
              changed++;
              maxDifference = Math.max(delta,maxDifference);
              if (!boxes.some(([a,b,c,d]) => xx>=a && yy>=b && xx<=c && yy<=d)) outside++;
            }
          }
          return {size,changed,outside,maxDifference};
        });
        hashes[frame] = true;
      }
      return {againstNeutral:samples, identicalOnReplay:hashes};
    });
    for (const rows of Object.values(evidence.isolated.againstNeutral)) {
      rows.forEach(row => { assert(row.changed>0); assert.equal(row.outside,0); });
    }
    // Measure without the video encoder or pixel readbacks competing for time.
    evidence.cadence = await page.evaluate(() => new Promise(resolve => {
      document.querySelector('[data-mode="idle"]').click();
      const gaps = [];
      let last;
      function tick() {
        const t = portraitReview.pose.t;
        if (last !== undefined && t>last) gaps.push(t-last);
        last=t;
        if (t<3200) return requestAnimationFrame(tick);
        gaps.sort((a,b)=>a-b);
        resolve({intervals:gaps.length,medianMs:gaps[Math.floor(gaps.length*.5)],
          p95Ms:gaps[Math.floor(gaps.length*.95)], maxMs:gaps.at(-1)});
      }
      requestAnimationFrame(tick);
    }));
    const recording = await page.evaluate(() => new Promise(resolve => {
      const stage = document.querySelector('#stage');
      const game = stage.querySelector('canvas');
      const film = document.createElement('canvas');
      film.width=stage.clientWidth;film.height=stage.clientHeight+48;
      const ctx = film.getContext('2d');
      const strip = document.createElement('canvas');
      strip.width=640;strip.height=296;
      const sc=strip.getContext('2d');
      sc.fillStyle='#faf7ef';sc.fillRect(0,0,640,296);
      const times=[700,920,1040,1640,1730,1840,2020,2120];
      let shot=0;
      const events=[];
      let previous='';let first=true;
      const stream=film.captureStream(30);
      const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:2000000});
      const chunks=[];
      recorder.ondataavailable=e=>chunks.push(e.data);
      recorder.onstop=async()=>{
        stream.getTracks().forEach(t=>t.stop());
        const reader=new FileReader();
        reader.onload=()=>resolve({video:reader.result,strip:strip.toDataURL(),events});
        reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));
      };
      document.querySelector('[data-mode="combined"]').click();
      function tick(){
        const {frame,t}=portraitReview.pose;
        if (!first && t<100 && events.at(-1).t>9500){recorder.stop();return;}
        ctx.fillStyle='#faf7ef';ctx.fillRect(0,0,film.width,48);
        ctx.fillStyle='#503b31';ctx.font='22px Georgia';ctx.fillText('Mom in motion',18,31);
        ctx.font='13px system-ui';ctx.fillText('H2-02  /  Combined demo',film.width-186,29);
        ctx.drawImage(game,0,48,film.width,stage.clientHeight);
        ctx.fillStyle='#4a5752';ctx.font='italic 18px Georgia';ctx.textAlign='center';
        portraitReview.positions.forEach(({x,y},i)=>ctx.fillText([160,128,96][i]+' px',x,y+48+28));
        ctx.textAlign='left';
        if(first){recorder.start();first=false;}
        if(frame!==previous){events.push({t:Math.round(t),frame});previous=frame;}
        if(shot<times.length && t>=times[shot]){
          const {x,y}=portraitReview.positions[2];
          const col=shot%4*160,row=Math.floor(shot/4)*148;
          sc.drawImage(film,x-60,y+48-99,120,104,col+20,row+8,120,104);
          sc.fillStyle='#503b31';sc.font='13px system-ui';sc.textAlign='center';
          sc.fillText((t/1000).toFixed(2)+' s · '+frame.replace('mouth-',''),col+80,row+133);
          shot++;
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }));
    assert.equal(recording.events.filter(e=>e.frame==='blink').length,3);
    saveImage('combined.webm',recording.video);
    saveImage('motion-samples-96.png',recording.strip);
    evidence.liveTransitions=recording.events;
    // Play the encoded movie independently and measure the actual image at its
    // presentation timestamps. Missing portraits or a shifting pivot are visible here.
    evidence.playback=await page.evaluate(async url=>{
      const video=document.createElement('video');
      video.muted=true;video.src=url;
      const cvs=document.createElement('canvas');
      const ctx=cvs.getContext('2d',{willReadFrequently:true});
      const stats=portraitReview.positions.map(()=>({left:[],right:[],bottom:[],top:[]}));
      let count=0,lastTimestamp=0;
      await new Promise((resolve,reject)=>{
        video.onended=resolve;
        video.onerror=()=>reject(Error('Encoded film failed to play.'));
        function check(now,meta){
          cvs.width=video.videoWidth;cvs.height=video.videoHeight;
          ctx.drawImage(video,0,0);
          const data=ctx.getImageData(0,0,cvs.width,cvs.height).data;
          portraitReview.positions.forEach(({x,y},i)=>{
            const size=[160,128,96][i],base=y+48;
            let left=Infinity,right=-1,top=Infinity,bottom=-1;
            for(let yy=base-size-3; yy<=base+2; yy++){
              for(let xx=x-size/2; xx<x+size/2; xx++){
                const k=(yy*cvs.width+xx)*4;
                // Warm painted pixels against pale cool background, tolerant of VP9 noise.
                if(data[k]-data[k+2]<45)continue;
                left=Math.min(left,xx);right=Math.max(right,xx);
                top=Math.min(top,yy);bottom=Math.max(bottom,yy);
              }
            }
            for(const [name,v] of Object.entries({left,right,top,bottom}))stats[i][name].push(v);
          });
          count++;lastTimestamp=meta.mediaTime;
          video.requestVideoFrameCallback(check);
        }
        video.requestVideoFrameCallback(check);
        video.play().catch(reject);
      });
      return {presentedFrames:count,lastTimestamp,edgeRanges:stats.map(view=>
        Object.fromEntries(Object.entries(view).map(([k,arr])=>[k,[Math.min(...arr),Math.max(...arr)]])))};
    },recording.video);
    assert(evidence.playback.presentedFrames>240 && evidence.playback.lastTimestamp>11.8);
    evidence.playback.edgeRanges.forEach(view=>Object.values(view).forEach(([lo,hi])=>assert(hi-lo<=2)));
    await page.getByRole('button',{name:'Talk',exact:true}).click();
    await page.waitForFunction(()=>portraitReview.pose.frame==='mouth-wide',{},{polling:'raf'});
    await page.evaluate(()=>document.querySelector('#pause').click());
    const held = await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(portraitReview.pose.t)))));
    await page.waitForTimeout(140);
    assert.equal(await page.evaluate(()=>portraitReview.pose.t),held);
    await page.screenshot({path:path.join(output,'preview.png')});
    const rect = await page.locator('#stage').boundingBox();
    const positions=await page.evaluate(()=>portraitReview.positions);
    for(const [i,size] of [160,128,96].entries()){
      const {x,y}=positions[i];
      await page.screenshot({path:path.join(output,'size-'+size+'.png'),
        clip:{x:rect.x+x-size/2-12,y:rect.y+y-size-6,width:size+24,height:size+48}});
    }
    await page.getByRole('button',{name:'Resume',exact:true}).click();
    await page.waitForFunction(()=>portraitReview.pose.ended);
    assert.equal(await page.locator('#status').textContent(),'Finished');
    await page.getByRole('button',{name:'Replay'}).click();
    await page.waitForFunction(()=>portraitReview.pose.t<200 && portraitReview.pose.running, null, {polling:'raf'});
    await page.setViewportSize({width:360,height:760});
    await page.waitForFunction(()=>portraitReview.positions[0].y<portraitReview.positions[1].y);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=360));
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.reload();
    await page.waitForFunction(()=>window.portraitReview && !portraitReview.pose.running);
    assert.deepEqual(errors,[]);
    verifyInputs();
    evidence.controls='Pause holds time, resume reaches the end, replay restarts, narrow layout fits, reduced motion starts paused.';
    fs.writeFileSync(path.join(output,'verification.json'),JSON.stringify(evidence,null,2)+'\n');
  } finally { await browser.close(); }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
