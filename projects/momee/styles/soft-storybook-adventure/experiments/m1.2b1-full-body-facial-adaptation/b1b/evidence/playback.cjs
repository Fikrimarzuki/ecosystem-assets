const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{createRequire}=require('node:module');
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve('../../../../../../../..'),dir=process.cwd();
const app=path.join(root,'app-momee/apps/web/node_modules');
const {chromium}=require(path.join(app,'@playwright/test'));
const sharp=createRequire(require.resolve(path.join(app,'next/package.json')))('sharp');
const neutral='../../m1.2b0-full-body-layer-preparation/composite.png',blink='../b1a/blink.png';
const allowed=new Set(['preview.html','timeline.js','mouth-small.png','mouth-wide.png',neutral,blink].map(p=>path.resolve(p)));
async function run(){
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:902,height:760},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve('preview.html')).href);
  await page.waitForFunction(()=>document.querySelector('section').dataset.frame==='small');
  // Local fixtures served in memory at one origin enable readback of displayed canvas pixels.
  await page.route('http://local.test/**',r=>{
    const file=path.join(root,decodeURIComponent(new URL(r.request().url()).pathname));
    return allowed.has(file)?r.fulfill({path:file}):r.abort();
  });
  await page.goto('http://local.test/'+path.relative(root,path.resolve('preview.html')));
  await page.waitForFunction(()=>document.querySelector('section').dataset.frame);
  const data=await page.evaluate(async()=>{
    const replay=document.querySelector('#replay'); replay.click();
    const events=[],captures={};let prior,first;
    const result=await new Promise(resolve=>{
      const tick=()=>{
        const frame=document.querySelector('section').dataset.frame,now=performance.now();
        if(first===undefined)first=now;
        const t=Math.round(now-first);
        if(prior!==frame){
          const png=[...document.querySelectorAll('canvas')].map(c=>c.toDataURL());
          if(captures[frame] && captures[frame].some((p,i)=>p!==png[i]))throw Error('Repeated pose changed');
          captures[frame]=png;events.push({frame,t});prior=frame;
        }
        if(t>speakingStudy.period+220)resolve({events,captures,cues:speakingStudy.cues});
        else requestAnimationFrame(tick);
      };requestAnimationFrame(tick);
    });return result;
  });
  assert.deepEqual(data.events.map(e=>e.frame),data.cues.map(c=>c[0]));
  await page.getByRole('button',{name:'Pause'}).click();
  await page.waitForTimeout(55);
  const paused=await page.locator('section').getAttribute('data-frame');
  await page.waitForTimeout(420);assert.equal(await page.locator('section').getAttribute('data-frame'),paused);
  await page.getByRole('button',{name:'Replay'}).click();
  await page.waitForFunction(()=>document.querySelector('section').dataset.frame==='neutral');
  await page.waitForFunction(()=>document.querySelector('section').dataset.frame==='wide');
  assert.deepEqual(errors,[]);
  const colours={},raw={},screens={};
  for(const [name,png] of Object.entries(data.captures)){
    raw[name]=[];const items=[];
    for(const [i,value] of png.entries()){
      const buf=Buffer.from(value.split(',')[1],'base64');
      raw[name].push(await sharp(buf).removeAlpha().raw().toBuffer());
      items.push({input:buf,left:12+198*i,top:49});
    }
    const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="410"><g font-family="Georgia" fill="#49382e"><text x="17" y="31" font-size="24">Mom speaking · H2-02</text>'+[299,255,191].map((n,i)=>'<text x="'+(78+198*i)+'" y="393" font-size="17">'+n+' px</text>').join('')+'</g></svg>');
    screens[name]=await sharp({create:{width:600,height:410,channels:3,background:'#e4ece9'}}).composite([...items,{input:svg,left:0,top:0}]).removeAlpha().raw().toBuffer();
  }
  for(const [left,right] of [['neutral','small'],['small','wide'],['neutral','blink']]){
    colours[left+'_'+right]=[];
    for(const [i,height] of [299,255,191].entries()){
      const w=Math.round(637*height/1446),ox=Math.floor((180-w)/2),oy=312-height;
      const [x0,y0,x1,y1]=right==='blink'?[396,277,644,365]:[479,378,562,435];
      let changed=0,outside=0,maxDelta=0;
      for(let y=0;y<323;y++)for(let x=0;x<180;x++){
        const p=(y*180+x)*3,delta=Math.max(...[0,1,2].map(c=>Math.abs(raw[left][i][p+c]-raw[right][i][p+c])));
        if(!delta)continue;changed++;maxDelta=Math.max(maxDelta,delta);
        if(x<ox+(x0-191)*w/637-3||x>ox+(x1-191)*w/637+3||y<oy+(y0-64)*height/1446-3||y>oy+(y1-64)*height/1446+3)outside++;
      }
      assert(changed>0);assert.equal(outside,0);colours[left+'_'+right].push({height,changed,outside,maxDelta});
    }
  }
  const stack=Buffer.concat(data.cues.map(c=>screens[c[0]]));
  const movie='review/speaking.webp';
  await sharp(stack,{raw:{width:600,height:410*data.cues.length,pageHeight:410,channels:3}}).webp({lossless:true,loop:0,delay:data.cues.map(c=>c[1]),effort:4}).toFile(movie);
  const dec=sharp(movie,{animated:true}),meta=await dec.metadata();
  assert.deepEqual(meta.delay,data.cues.map(c=>c[1]));assert((await dec.removeAlpha().raw().toBuffer()).equals(stack));
  const events=data.events.map((e,i)=>({...e,holdMs:i+1<data.events.length?data.events[i+1].t-e.t:null}));
  fs.writeFileSync('evidence/playback.json',JSON.stringify({browser:browser.version(),cues:data.cues,events,colours,identicalOnReturn:true,encodedFramesPixelExact:true,controls:'Direct file loading, pause and replay passed.'},null,2)+'\n');
  console.log(JSON.stringify({events,colours}));
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
