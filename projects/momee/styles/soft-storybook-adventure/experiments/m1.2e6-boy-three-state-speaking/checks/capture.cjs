const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
const dir=path.resolve(__dirname,'..'),root=path.resolve(dir,'../../../../../..'),workspace=path.dirname(root);
const e0='../m1.2e0-boy-neutral-blink-mask',e1='../m1.2e1-boy-closed-eye-artwork',d3='../m1.2d3-family-visual-checkpoint';
const folder=path.join(dir,'review'),read=p=>fs.readFileSync(path.resolve(dir,p));
const e2='../m1.2e2-boy-blink-animation',e3='../m1.2e3-boy-resting-mouth-artwork';
const reg=JSON.parse(read(d3+'/selection.json')), bounds=reg.characters.Boy.bounds;
require(path.resolve(dir,e2,'src/timeline.js'));
const e4='../m1.2e4-boy-speaking-feasibility',e5='../m1.2e5-boy-small-open-mouth-artwork';
require(path.resolve(dir,e4,'src/timeline.js'));
require(path.resolve(dir,'src/states.js'));
const timeline=globalThis.SpeechTiming;
function sequence(mode){
  const events=[];
  for(let t=0;t<=timeline.durations[mode];t++){
    const frame=timeline.state(mode,t)+'/'+ThreeStateSpeech.candidate(mode,t);
    if(events.at(-1)?.frame!==frame)events.push({t,frame});
  }
  return events;
}
const runtime=path.join(workspace,'app-momee/apps/web/node_modules/phaser/dist/phaser.min.js');
const room=path.join(root,reg.references.bedroom.path);
const files=['index.html','src/states.js',e4+'/src/timeline.js','src/preview.js',e2+'/src/preview.css',e2+'/src/timeline.js',
 e0+'/neutral/registered.png',e1+'/registered-closed.png',e3+'/registered-resting-mouth.png',e4+'/composite/closed-resting.png',e5+'/registered-small-open.png',e5+'/registered-blink-small-open.png',room,runtime].map(f=>path.resolve(dir,f));
const evidence={phaser:'4.2.1',crop:bounds};
const writeImage=(name,data)=>fs.writeFileSync(path.join(folder,name),Buffer.from(data.split(',')[1],'base64'));
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:850,height:910},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  await page.goto(pathToFileURL(path.join(dir,'index.html')).href);
  await page.waitForFunction(()=>window.speechReview?.sprites.length===18);
  await page.route('http://speech.test/**',route=>{
    const file=path.resolve(workspace,'.'+new URL(route.request().url()).pathname);
    return files.includes(file)?route.fulfill({path:file}):route.abort();
  });
  await page.goto('http://speech.test/'+path.relative(workspace,path.join(dir,'index.html')));
  await page.waitForFunction(()=>window.speechReview?.sprites.length===18);
  assert.equal(await page.evaluate(()=>Phaser.VERSION),'4.2.1');
  evidence.browser=browser.version();
  const comparison=await page.evaluate(async (crop)=>{
    const api=speechReview,canvas=api.scene.game.canvas,ctx=canvas.getContext('2d');
    const rendered=()=>new Promise(r=>api.scene.game.events.once('postrender',()=>r()));
    const pixel=()=>ctx.getImageData(0,0,canvas.width,canvas.height).data;
    const ref=document.createElement('canvas');ref.width=canvas.width;ref.height=canvas.height;
    const rc=ref.getContext('2d');
    function reference(id,baseline){
      rc.drawImage(api.scene.textures.get('inspection-ground').getSourceImage(),0,0);
      // Independently rasterize the verified input PNG at published D3 bounds,
      // and anchor at the same integer sole. No cached character texture used.
      for(const p of api.positions){
        const tile=document.createElement('canvas');tile.width=p.w;tile.height=p.h;
        const g=tile.getContext('2d');g.imageSmoothingQuality='high';
        g.drawImage(api.images[p.baseline?baseline:id],crop.left,crop.top,crop.width,crop.height,0,0,p.w,p.h);
        rc.drawImage(tile,p.x,p.y-p.h);
      }
      return rc.getImageData(0,0,ref.width,ref.height).data;
    }
    const poses=()=>JSON.stringify(api.sprites.map(s=>[s.x,s.y,s.scaleX,s.scaleY,s.originX,s.originY,s.rotation,s.alpha,s.width,s.height]));
    const initial=poses(),out={},images=[];
    document.querySelector('#combined').click();
    for(const [t,id,baseline] of [[0,'eyes-rest','eyes-rest'],[300,'eyes-small','eyes-open'],[1350,'closed-small','closed-open'],[1415,'closed-rest','closed-rest'],[1780,'eyes-open','eyes-open'],[2900,'eyes-rest','eyes-rest']]){
      api.seek(t);await rendered();
      if(api.state.frame!==id||api.state.baseline!==baseline||poses()!==initial)throw Error('Registration or state drift at '+t);
      const raw=pixel(),expect=reference(id,baseline);
      let mismatch=0;for(let k=0;k<raw.length;k+=4)if([0,1,2,3].some(c=>raw[k+c]!==expect[k+c]))mismatch++;
      out[t]=mismatch;images.push(canvas.toDataURL());
    }
    const textures=api.scene.textures,keys=Object.keys(textures.list).sort(),refs=keys.map(k=>textures.get(k));
    let allocations=0;const track=()=>allocations++;textures.on('addtexture',track);
    for(let i=0;i<100;i++)for(const t of [300,1350,1415,1780,2900])api.seek(t);
    api.seek(1415);
    textures.off('addtexture',track);
    out.textureKeys=keys;out.addedDuring100Sequences=allocations;out.sameTextureObjects=keys.every((k,i)=>textures.get(k)===refs[i])&&Object.keys(textures.list).length===keys.length;
    document.querySelector('#prev').click();out.previousFrame=api.state;document.querySelector('#next').click();out.nextFrame=api.state;
    document.querySelector('#pause').click();await rendered();document.querySelector('#pause').click();const paused=api.state.elapsed;await rendered();await rendered();out.pauseHolds=api.state.elapsed===paused;
    return {out,images,positions:api.positions};
  },bounds);
  const check=comparison.out;evidence.render=check;
  for(const key of [0,300,1350,1415,1780,2900,'addedDuring100Sequences'])assert.equal(check[key],0);
  assert.equal(comparison.images[0],comparison.images[5]);
  assert(check.sameTextureObjects && check.pauseHolds && check.previousFrame.paused);
  assert(Math.abs(check.nextFrame.elapsed-check.previousFrame.elapsed-1000/60)<.001);
  for(const [mode,t,id] of [['blink',150,'closed-rest'],['auto',1350,'closed-rest'],['short',300,'eyes-small'],['long',2145,'eyes-small']]){
    const actual=await page.evaluate(([mode,t])=>{
      document.getElementById(mode).click();speechReview.seek(t);
      const selected=speechReview.state.frame;
      document.getElementById('replay').click();
      return [selected,speechReview.state.elapsed,speechReview.state.paused,speechReview.state.frame];
    },[mode,t]);
    assert.deepEqual(actual,[id,0,false,'eyes-rest']);
  }
  const sharp=require('node:module').createRequire(require.resolve(path.join(workspace,'app-momee/apps/web/node_modules/next/package.json')))('sharp');
  const screens=comparison.images.map(uri=>Buffer.from(uri.split(',')[1],'base64'));
  const positions=comparison.positions;
  const labels=['Rest','Small','Grin','Blink + rest','Blink + small','Blink + grin'];
  // Take each display reference directly from a completed Phaser render.
  const states=[[0,1],[1,1],[4,1],[3,1],[2,1],[2,0]];
  async function sheet(name,w,h,tiles,titles){
    const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><g fill="#473b31" font-size="15" font-family="Helvetica,Arial">'+titles.join('')+'</g></svg>');
    await sharp({create:{width:w,height:h,channels:3,background:'#f8f3e9'}}).composite([...tiles,{input:svg}]).png().toFile(path.join(folder,name));
  }
  const parts=[],titles=[];
  for(const [j,ground] of ['Cream','Charcoal','Bedroom'].entries()){
    for(const [i,[screen,side]] of states.entries()){
      const p=positions[12+2*j+side],left=12+i*110,top=65+j*165;
      const input=await sharp(screens[screen]).extract({left:p.x-20,top:p.y-136,width:98,height:140}).png().toBuffer();
      parts.push({input,left,top});
      if(!j)titles.push('<text x="'+left+'" y="23">'+labels[i]+'</text>');
    }
    titles.push('<text x="12" y="'+(58+j*165)+'">'+ground+'</text>');
  }
  await sheet('six-states-132.png',674,546,parts,titles);
  const faces=[],faceLabels=[];
  for(const [i,f] of [e3+'/registered-resting-mouth.png',e5+'/registered-small-open.png',e0+'/neutral/registered.png',
                       e4+'/composite/closed-resting.png',e5+'/registered-blink-small-open.png',e1+'/registered-closed.png'].entries()){
    const left=12+(i%3)*361,top=36+Math.floor(i/3)*285;
    faces.push({input:await sharp(path.resolve(dir,f)).extract({left:363,top:340,width:350,height:245}).png().toBuffer(),left,top});
    faceLabels.push('<text x="'+left+'" y="'+(top-10)+'">'+labels[i]+'</text>');
  }
  await sheet('six-faces-native.png',1090,579,faces,faceLabels);
  for(const [name,speed,mode,duration] of [['short',1,'short',1450],['long',1,'long',3050],['combined',1,'combined',3050],['slow',.25,'combined',10000]]){
    const capture=await page.evaluate(async({speed,mode,duration})=>{
      const api=speechReview,game=api.scene.game,canvas=game.canvas,st=document.querySelector('#speed');
      st.value=String(speed);st.dispatchEvent(new Event('change'));
      // Prime a rendered resting frame before attaching the video track.
      // A track created on the previous mode can retain its last canvas frame.
      document.getElementById(mode).click();api.seek(0);
      await new Promise(resolve=>game.events.once('postrender',resolve));
      const stream=canvas.captureStream(60),rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:3500000});
      const chunks=[],deltas=[],transitions=[];let first,last,signature,drift=false,adds=0;
      const note=()=>adds++;api.scene.textures.on('addtexture',note);
      const completed=new Promise(resolve=>rec.onstop=resolve);
      rec.ondataavailable=e=>chunks.push(e.data);
      await new Promise(resolve=>{
        function watch(){
          const now=performance.now();
          if(first===undefined){first=now;document.querySelector('#'+mode).click();rec.start();}
          if(last!==undefined)deltas.push(now-last);
          const state=api.state,sig=JSON.stringify(api.sprites.map(s=>[s.x,s.y,s.width,s.height,s.scaleX,s.scaleY,s.rotation,s.alpha]));
          if(signature&&signature!==sig)drift=true;signature=sig;
          const pair=state.baseline+'/'+state.frame;
          if(transitions.at(-1)?.frame!==pair)transitions.push({frame:pair,wallMs:now-first,timelineMs:state.elapsed});
          last=now;
          if(now-first>=duration){game.events.off('postrender',watch);rec.stop();resolve();}
        }
        game.events.on('postrender',watch);
      });
      await completed;stream.getTracks().forEach(t=>t.stop());api.scene.textures.off('addtexture',note);
      const blob=new Blob(chunks,{type:rec.mimeType}),uri=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(blob);});
      const sorted=deltas.toSorted((a,b)=>a-b),q=f=>sorted[Math.floor((sorted.length-1)*f)];
      return {uri,events:transitions,frames:deltas.length+1,wallMs:last-first,p50:q(.5),p95:q(.95),max:q(1),over25:deltas.filter(x=>x>25).length,fps:1000*deltas.length/(last-first),textureAdds:adds,transformDrift:drift};
    },{speed,mode,duration});
    writeImage(name+'.webm',capture.uri);delete capture.uri;evidence[name]=capture;
    assert.equal(capture.transformDrift,false);assert.equal(capture.textureAdds,0);
    assert.deepEqual(capture.events.map(e=>e.frame),sequence(mode).map(e=>e.frame));
    capture.planned=sequence(mode);
  }
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(folder,'verification.json'),JSON.stringify(evidence,null,2)+'\n');
  console.log('Verified four paired captures and 18 registered sprites');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
