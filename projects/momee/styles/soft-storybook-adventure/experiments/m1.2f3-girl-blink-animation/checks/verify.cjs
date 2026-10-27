const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {createHash}=require('node:crypto');
const {chromium}=require('playwright-core');
const {PNG}=require('pngjs');
const dir=path.resolve(__dirname,'..'),root=path.resolve(dir,'../../../../../..'),workspace=path.dirname(root);
const e0='../m1.2f1-girl-facial-registration',e1='../m1.2f2-girl-closed-eye-artwork',d3='../m1.2d3-family-visual-checkpoint';
const folder=path.join(dir,'review'),read=p=>fs.readFileSync(path.resolve(dir,p));
const digest=p=>createHash('sha256').update(read(p)).digest('hex');
function packet(name){
  const lines=read(name+'/SHA256SUMS').toString().trim().split('\n');
  for(const line of lines){const [hash,file]=line.split(/\s+/);assert.equal(digest(name+'/'+file),hash,file);}
  return lines.length;
}
const f0='../m1.2f0-shared-family-facial-animation-contract',e2='../m1.2e2-boy-blink-animation';
const packets=()=>Object.fromEntries([e0,e1,d3,f0,e2,'../m1.2d1-girl-shape-first-gouache','../m1.2e1-boy-closed-eye-artwork','../m1.2b1-full-body-facial-adaptation/b1a'].map(n=>[n,packet(n)]));
const reg=JSON.parse(read(d3+'/selection.json')),bounds=reg.characters.Girl.bounds;
const neutral=e0+'/neutral/registered.png',closed=e1+'/registered-closed.png',mask=e0+'/masks/eyes.png';
const canonical=path.join(root,reg.characters.Girl.source.path),room=path.join(root,reg.references.bedroom.path);
assert.equal(digest(canonical),reg.characters.Girl.source.sha256);assert.equal(digest(room),reg.references.bedroom.sha256);
const checked=packets();
const imgs=[neutral,closed,mask].map(p=>PNG.sync.read(read(p)));
const [a,b,m]=imgs;assert.deepEqual([a.width,a.height,b.width,b.height],[1055,1491,1055,1491]);
let changed=0;
for(let i=0;i<a.data.length;i+=4){
  assert.equal(a.data[i+3],b.data[i+3]);
  if(a.data.readUInt32BE(i)!==b.data.readUInt32BE(i)){assert(m.data[i]>0);changed++;}
}
assert.equal(changed,13560);
const f2Record=JSON.parse(read(e1+'/evidence/verification.json'));
for(const [source,hash] of Object.entries(f2Record.sourceFileSHA256))assert.equal(digest(path.resolve(dir,e1,source)),hash);
assert.equal(digest(closed),f2Record.outputSHA256);
const geometry=JSON.parse(read(e0+'/evidence/registration.json'));
const runtime=path.join(workspace,'app-momee/apps/web/node_modules/phaser/dist/phaser.min.js');
const files=['index.html','preview.bundle.js','src/preview.js',e2+'/src/preview.css',neutral,closed,room,runtime].map(f=>path.resolve(dir,f));
const evidence={phaser:'4.2.1',inputs:{canonical:digest(canonical),neutral:digest(neutral),closed:digest(closed),mask:digest(mask),metadata:digest(e0+'/evidence/registration.json'),room:digest(room)},packets:checked,changedNativePixels:changed,alphaDifferences:0,outsideMaskDifferences:0,crop:bounds,sole:geometry.sole};
const writeImage=(name,data)=>fs.writeFileSync(path.join(folder,name),Buffer.from(data.split(',')[1],'base64'));
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:850,height:910},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  await page.goto(pathToFileURL(path.join(dir,'index.html')).href);
  await page.waitForFunction(()=>window.blinkReview?.state.elapsed>50);
  await page.route('http://blink.test/**',route=>{
    const file=path.resolve(workspace,'.'+new URL(route.request().url()).pathname);
    return files.includes(file)?route.fulfill({path:file}):route.abort();
  });
  await page.goto('http://blink.test/'+path.relative(workspace,path.join(dir,'index.html')));
  await page.waitForFunction(()=>window.blinkReview?.state.elapsed>50);
  assert.equal(await page.evaluate(()=>Phaser.VERSION),'4.2.1');
  evidence.browser=browser.version();
  evidence.contract=await page.evaluate(()=>{
    const {character, modes, sample, resolveFrame} = GirlBlink;
    const supported = Object.keys(character.frames);
    const phases=[0,149.99,150,264.99,265,950];
    const manual=phases.map(t=>sample(modes.manual,t));
    const auto=[];
    for(let loop=0;loop<3;loop++)for(const start of [1350,5250,10400,14000]){
      const t=17400*loop+start;
      const states=[-.01,0,114.99,115].map(d=>sample(modes.auto,t+d));
      if(states.join()!=='open/resting,closed/resting,closed/resting,open/resting') throw Error('Auto boundary mismatch');
      auto.push(t);
    }
    return {supported,manual,auto,inputs:[character.canonical,character.registeredNeutral,
      resolveFrame(character,'closed/resting'),...character.eyes.map(x=>x.mask),...character.mouth.map(x=>x.mask)]};
  });
  assert.deepEqual(evidence.contract.supported,['open/resting','closed/resting']);
  assert.deepEqual(evidence.contract.manual,['open/resting','open/resting','closed/resting','closed/resting','open/resting','open/resting']);
  for(const asset of evidence.contract.inputs)assert.equal(digest(asset.path),asset.sha256);
  const comparison=await page.evaluate(async ({crop,eyeRects})=>{
    const api=blinkReview,canvas=api.scene.game.canvas,ctx=canvas.getContext('2d');
    const rendered=()=>new Promise(r=>api.scene.game.events.once('postrender',()=>r()));
    const pixel=()=>ctx.getImageData(0,0,canvas.width,canvas.height).data;
    const ref=document.createElement('canvas');ref.width=canvas.width;ref.height=canvas.height;
    const rc=ref.getContext('2d');
    function reference(id){
      rc.drawImage(api.scene.textures.get('inspection-ground').getSourceImage(),0,0);
      // Independently rasterize the verified input PNG at published D3 bounds,
      // and anchor at the same integer sole. No cached character texture used.
      for(const p of api.positions){
        const tile=document.createElement('canvas');tile.width=p.w;tile.height=p.h;
        const g=tile.getContext('2d');g.imageSmoothingQuality='high';
        g.drawImage(api.images[id],crop.left,crop.top,crop.width,crop.height,0,0,p.w,p.h);
        rc.drawImage(tile,p.x,p.y-p.h);
      }
      return rc.getImageData(0,0,ref.width,ref.height).data;
    }
    const poses=()=>JSON.stringify(api.sprites.map(s=>[s.x,s.y,s.scaleX,s.scaleY,s.originX,s.originY,s.rotation,s.alpha,s.width,s.height]));
    const initial=poses(),out={},images=[];
    document.querySelector('#manual').click();
    for(const [tag,t,id] of [['neutral',149,'neutral'],['closed',150,'closed'],['reopen',265,'neutral']]){
      api.seek(t);await rendered();
      if(api.state.frame!==id||poses()!==initial)throw Error('Registration or frame drift');
      const raw=pixel(),expect=reference(id);
      let mismatch=0;for(let i=0;i<raw.length;i+=4)if([0,1,2,3].some(c=>raw[i+c]!==expect[i+c]))mismatch++;
      out[tag]=mismatch;images.push(canvas.toDataURL());
      if(tag==='neutral')window.neutralRender=raw;
      if(tag==='closed'){
        const counts=api.positions.map(()=>0);let outside=0;
        for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
          let k=4*(y*canvas.width+x);if(![0,1,2].some(c=>neutralRender[k+c]!==raw[k+c]))continue;
          const j=api.positions.findIndex(p=>x>=p.x&&x<p.x+p.w&&y>=p.y-p.h&&y<p.y);
          if(j<0){outside++;continue;}
          counts[j]++;
          const p=api.positions[j];
          // Footprint of each native F1 eye support plus a two-display-pixel filter margin.
          const valid=eyeRects.some(([l,t,r,b])=>
            x>=p.x+(l-crop.left)*p.w/crop.width-2&&x<p.x+(r-crop.left)*p.w/crop.width+2&&
            y>=p.y-p.h+(t-crop.top)*p.h/crop.height-2&&y<p.y-p.h+(b-crop.top)*p.h/crop.height+2);
          if(!valid)outside++;
        }
        out.outsideFilteredEyes=outside;out.changedPerCell=counts;
      }
    }
    const textures=api.scene.textures,keys=Object.keys(textures.list).sort(),refs=keys.map(k=>textures.get(k));
    let allocations=0;const track=()=>allocations++;textures.on('addtexture',track);
    for(let i=0;i<100;i++){api.seek(170);api.seek(280);}
    textures.off('addtexture',track);
    out.textureKeys=keys;out.addedDuring100Blinks=allocations;out.sameTextureObjects=keys.every((k,i)=>textures.get(k)===refs[i])&&Object.keys(textures.list).length===keys.length;
    document.querySelector('#prev').click();out.previousFrame=api.state;document.querySelector('#next').click();out.nextFrame=api.state;
    document.querySelector('#pause').click();await rendered();document.querySelector('#pause').click();const paused=api.state.elapsed;await rendered();await rendered();out.pauseHolds=api.state.elapsed===paused;
    return {out,images,positions:api.positions};
  },{crop:bounds,eyeRects:Object.values(geometry.eyes).map(eye=>eye.support.rect)});
  const check=comparison.out;evidence.render=check;
  for(const k of ['neutral','closed','reopen','outsideFilteredEyes','addedDuring100Blinks'])assert.equal(check[k],0,k);
  assert(check.sameTextureObjects&&check.pauseHolds&&check.changedPerCell.every(v=>v>0));
  assert(check.previousFrame.paused&&Math.abs(check.nextFrame.elapsed-check.previousFrame.elapsed-1000/60)<.001);
  const sharp=require('node:module').createRequire(require.resolve(path.join(workspace,'app-momee/apps/web/node_modules/next/package.json')))('sharp');
  const screens=comparison.images.map(uri=>Buffer.from(uri.split(',')[1],'base64'));
  async function strip(name,rows,labels){
    const width=3*182+16;let y=32;const layers=[],txt=[];
    rows.forEach(row=>{row.forEach((p,i)=>{
      const left=8+i*182+Math.round((182-150)/2);
      layers.push({input:p.buf,left,top:y});txt.push('<text x="'+(left+2)+'" y="'+(y-6)+'">'+labels[i]+'</text>');
    });y+=row[0].height+33;});
    const ready=await Promise.all(layers.map(async l=>({...l,input:await l.input})));
    const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+y+'"><g font-family="Helvetica,Arial" font-size="14" fill="#42372c">'+txt.join('')+'</g></svg>');
    await sharp({create:{width,height:y,channels:3,background:'#f8f3e9'}}).composite([...ready,{input:svg}]).png().toFile(path.join(folder,name));
  }
  const cell=(p,i)=>({buf:sharp(screens[i]).extract({left:p.x+Math.floor(p.w/2)-75,top:p.y-p.h-4,width:150,height:p.h+8}).png().toBuffer(),height:p.h+8});
  await strip('neutral-closed-neutral.png',[0,3,6].map(j=>[0,1,2].map(i=>cell(comparison.positions[j],i))),['Neutral · 149 ms','Closed · 150 ms','Reopened · 265 ms']);
  await strip('gameplay-132.png',[6,7,8].map(j=>[0,1,2].map(i=>cell(comparison.positions[j],i))),['Neutral · 132 px','Closed','Reopened']);
  // Magnify a rendered 206 px face near the temple and both blush boundaries.
  const p=comparison.positions[0];
  const closeups=screens.map(input=>({buf:sharp(input).extract({
    left:p.x+38,top:p.y-p.h+35,width:61,height:48
  }).resize(150,118,{kernel:'nearest',fit:'fill'}).png().toBuffer(),height:118}));
  await strip('eyelids-and-fringe.png',[closeups],['Neutral','Closed','Reopened']);
  for(const [name,speed,mode,duration] of [['normal',1,'auto',6900],['slow',.25,'manual',3850]]){
    const capture=await page.evaluate(async({speed,mode,duration})=>{
      const api=blinkReview,game=api.scene.game,canvas=game.canvas,st=document.querySelector('#speed');
      st.value=String(speed);st.dispatchEvent(new Event('change'));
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
          if(transitions.at(-1)?.frame!==state.frame)transitions.push({frame:state.frame,wallMs:now-first,timelineMs:state.elapsed});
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
    assert.deepEqual(capture.events.map(e=>e.frame),name==='normal'?['neutral','closed','neutral','closed','neutral']:['neutral','closed','neutral']);
  }
  assert.deepEqual(errors,[]);packets();assert.equal(digest(canonical),reg.characters.Girl.source.sha256);
  fs.writeFileSync(path.join(folder,'verification.json'),JSON.stringify(evidence,null,2)+'\n');
  console.log(JSON.stringify({normal:evidence.normal,slow:evidence.slow,render:check}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
