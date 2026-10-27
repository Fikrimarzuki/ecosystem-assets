const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const dir=path.resolve(__dirname,'..'),root=path.resolve(dir,'../../../../../..'),workspace=path.dirname(root);
const e6=path.resolve(dir,'../m1.2e6-boy-three-state-speaking'),e4=path.resolve(dir,'../m1.2e4-boy-speaking-feasibility'),e2=path.resolve(dir,'../m1.2e2-boy-blink-animation');
const verified=require(path.join(dir,'review/contract-checks.json'));
const sources={...verified.boy.inputs,...verified.mom.inputs};
const room=path.join(root,'projects/momee/review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png');
const allowed=new Set([
  ...Object.keys(sources).map(f=>path.resolve(dir,f)),room,path.join(workspace,'app-momee/apps/web/node_modules/phaser/dist/phaser.min.js'),
  ...['index.html','preview.js','preview.bundle.js'].map(f=>path.join(dir,f)),
  ...['index.html','src/preview.js','src/states.js'].map(f=>path.join(e6,f)),
  path.join(e4,'src/timeline.js'),path.join(e2,'src/timeline.js'),path.join(e2,'src/preview.css')
]);
const cases={short:[0,299,300,445,620,805,1400],long:[0,625,940,1275,1415,1780,1950,2145,2900],
  blink:[0,150,265,950],combined:[0,300,1350,1415,1465,1780,1950,2900],auto:[1349,1350,1465,5250,10400,14000,18750]};
async function sampleStage({key,cases}){
  const api=window[key],game=api.scene.game,canvas=game.canvas;
  const completed=()=>new Promise(r=>game.events.once('postrender',r));
  const hashes={},transforms=()=>api.sprites.map(s=>[s.x,s.y,s.width,s.height,s.scaleX,s.scaleY,s.rotation,s.originX,s.originY,s.alpha]);
  const original=JSON.stringify(transforms()),ctx=canvas.getContext('2d');
  for(const [mode,times] of Object.entries(cases)){
    document.getElementById(mode).click();
    for(const t of times){
      api.seek(t);await completed();
      if(JSON.stringify(transforms())!==original)throw Error('Sprite drift');
      const bytes=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      const hash=await crypto.subtle.digest('SHA-256',bytes);
      hashes[mode+'@'+t]=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
    }
  }
  return {hashes,transforms:transforms(),dimensions:[canvas.width,canvas.height]};
}
(async()=>{
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage({viewport:{width:850,height:910},deviceScaleFactor:1});
    const {character:mom}=await import(pathToFileURL(path.join(dir,'checks/mom.ts')));
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(path.join(dir,'index.html')).href);
    await page.waitForFunction(()=>window.familyReview?.sprites.length===18);
    assert.equal(await page.evaluate(()=>Phaser.VERSION),'4.2.1');
    await page.route('http://localhost/**',route=>{
      const file=path.resolve(workspace,'.'+decodeURIComponent(new URL(route.request().url()).pathname));
      if(file===path.join(dir,'mom-check.html')){
        const html=fs.readFileSync(path.join(dir,'index.html'),'utf8').replace('showCharacter(FamilyFace.character,','showCharacter('+JSON.stringify(mom)+',');
        return route.fulfill({body:html,contentType:'text/html'});
      }
      return allowed.has(file)?route.fulfill({path:file}):route.abort();
    });
    async function render(folder,key){
      await page.goto('http://localhost/'+path.relative(workspace,path.join(folder,'index.html')));
      await page.waitForFunction(key=>window[key]?.sprites.length===18,key);
      return page.evaluate(sampleStage,{key,cases});
    }
    const reference=await render(e6,'speechReview'),actual=await render(dir,'familyReview');
    assert.deepEqual(actual,reference);
    assert.equal(actual.hashes['combined@2900'],reference.hashes['short@0']);
    const control=await page.evaluate(async()=>{
      const api=familyReview,manager=api.scene.textures;
      const keys=Object.keys(manager.list),refs=keys.map(k=>manager.get(k));
      let added=0;const count=()=>added++;manager.on('addtexture',count);
      document.getElementById('combined').click();
      for(let i=0;i<100;i++)for(const t of [0,300,1350,1415,1780,2900])api.seek(t);
      api.seek(1415);document.getElementById('prev').click();const previous=api.state;
      document.getElementById('next').click();const next=api.state;
      document.getElementById('replay').click();const replay=api.state;
      document.getElementById('pause').click();const paused=api.state.elapsed;
      await new Promise(r=>api.scene.game.events.once('postrender',r));
      const holds=api.state.elapsed===paused;
      manager.off('addtexture',count);
      return {previous,next,replay,holds,added,stable:keys.length===Object.keys(manager.list).length&&keys.every((k,i)=>refs[i]===manager.get(k))};
    });
    assert(control.stable&&control.holds&&control.added===0&&control.replay.elapsed===0&&!control.replay.paused);
    assert.equal(control.previous.frame,'closed/ordinary');assert.equal(control.next.frame,'closed/resting');
    const capture=await page.evaluate(async()=>{
      const api=familyReview, game=api.scene.game;
      document.getElementById('combined').click();api.seek(0);
      await new Promise(r=>game.events.once('postrender',r));
      const stream=game.canvas.captureStream(60);
      const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:4500000});
      const chunks=[],intervals=[],events=[];let first,last,added=0;
      const count=()=>added++;api.scene.textures.on('addtexture',count);
      recorder.ondataavailable=e=>chunks.push(e.data);
      const stopped=new Promise(r=>recorder.onstop=r);
      function watch(){
        const now=performance.now();
        if(first===undefined){first=now;document.getElementById('replay').click();recorder.start();}
        if(last!==undefined)intervals.push(now-last);
        const {frame,baseline,elapsed}=api.state,pair=baseline+'|'+frame;
        if(events.at(-1)?.pair!==pair)events.push({pair,wallMs:now-first,elapsed});
        last=now;
        if(now-first>=3100){game.events.off('postrender',watch);recorder.stop();}
      }
      game.events.on('postrender',watch);await stopped;
      stream.getTracks().forEach(t=>t.stop());api.scene.textures.off('addtexture',count);
      const blob=new Blob(chunks,{type:recorder.mimeType});
      const data=await new Promise(r=>{const reader=new FileReader();reader.onload=()=>r(reader.result);reader.readAsDataURL(blob);});
      const sorted=intervals.toSorted((a,b)=>a-b),q=f=>sorted[Math.floor(f*(sorted.length-1))];
      return {data,added,events,frames:intervals.length+1,fps:1000*intervals.length/(last-first),p50:q(.5),p95:q(.95),max:q(1),over25:intervals.filter(d=>d>25).length};
    });
    assert.equal(capture.added,0);
    const plan=require(path.join(e6,'review/verification.json')).combined.planned;
    const convert=id=>id.replace(/^eyes-/,'open/').replace(/^closed-/,'closed/').replace(/\/rest$/,'/resting').replace(/\/small$/,'/ordinary').replace(/\/open$/,'/expressive');
    assert.deepEqual(capture.events.map(x=>x.pair),plan.map(x=>x.frame.split('/').map(convert).join('|')));
    fs.writeFileSync(path.join(dir,'review/combined.webm'),Buffer.from(capture.data.split(',')[1],'base64'));delete capture.data;
    // Same preview and clock, second adapter. Inspect only existing Mom frames.
    await page.goto('http://localhost/'+path.relative(workspace,path.join(dir,'mom-check.html')));
    await page.waitForFunction(()=>window.familyReview?.sprites.length===18);
    const momPreview=await page.evaluate(async()=>{
      const api=familyReview, available=[];
      for(const [mode,t] of [['short',0],['short',300],['long',1780],['blink',150]]){
        document.getElementById(mode).click();api.seek(t);
        await new Promise(r=>api.scene.game.events.once('postrender',r));
        available.push(api.sprites[1].texture.key);
      }
      return {available,combinedDisabled:document.querySelector('#combined').disabled,heights:[...new Set(api.positions.map(p=>p.h))]};
    });
    assert.deepEqual(momPreview.available,['open/resting299','open/ordinary299','open/expressive299','closed/resting299']);
    assert(momPreview.combinedDisabled);assert.deepEqual(momPreview.heights,mom.heights);
    assert.deepEqual(errors,[]);
    const report={browser:browser.version(),phaser:'4.2.1',matches:Object.keys(actual.hashes).length,verifiedAgainst:'live original E6 canvas',...actual,control,capture,momPreview};
    fs.writeFileSync(path.join(dir,'review/render-checks.json'),JSON.stringify(report,null,2)+'\n');
    console.log(JSON.stringify({cases:report.matches,fps:capture.fps,max:capture.max}));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
