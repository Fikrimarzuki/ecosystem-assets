const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require('playwright-core');
const review = path.resolve(__dirname,'../review');
const capture = require(path.join(review,'verification.json'));
const uri = (name,type) => 'data:'+type+';base64,'+fs.readFileSync(path.join(review,name)).toString('base64');

// Match both figures in decoded 132 px video frames to the six registered states.
// The PNG comparison supplies references, independent of the recording clock.
async function decode({movie,sheet,filmstrip,positions,dimensions}) {
  const canvas=(w,h)=>{
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    return c.getContext('2d',{willReadFrequently:true});
  };
  const reference=new Image();
  reference.src=sheet;await reference.decode();
  const refs=canvas(reference.width,reference.height);
  refs.drawImage(reference,0,0);
  const cells=[0,1,2].map(row=>{
    const poses=Array.from({length:6},(_,i)=>refs.getImageData(12+i*110,65+row*165,98,140).data);
    const informative=[];
    for(let k=0;k<poses[0].length;k++){
      if(k%4===3)continue;
      const values=poses.map(p=>p[k]);
      if(Math.max(...values)-Math.min(...values)>=18)informative.push(k);
    }
    return {poses,informative};
  });
  const frame=canvas(...dimensions),video=document.createElement('video');
  video.muted=true;video.src=movie;
  document.body.append(video);
  // Record the bottom row of the decoded long movie at its real display size.
  // Use its original column labels and a 1:1 crop, with the same media clock.
  const row=filmstrip?canvas(dimensions[0],174):null;
  const stream=row?.canvas.captureStream(60);
  const recorder=stream?new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:4500000}):null;
  const chunks=[];
  const stopped=recorder?new Promise(resolve=>{recorder.ondataavailable=e=>chunks.push(e.data);recorder.onstop=resolve;}):null;
  const strip=canvas(918,368);
  strip.fillStyle='#faf5eb';strip.fillRect(0,0,918,368);
  strip.fillStyle='#42372b';strip.font='14px sans-serif';
  const sampleTimes=[0,350,680,1000,1320,1550,1850,2210,2450];
  const stateNames=['open/resting','open/ordinary','open/expressive','closed/resting','closed/ordinary','closed/expressive'];
  strip.fillText('F5 · two states',8,20);strip.fillText('F7 · three states',8,197);
  let nextSample=0,frames=0,disagreements=0;
  const transitions=[];
  await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error('Video timeout')),17000);
    video.onended=()=>{clearTimeout(timeout);resolve();};
    video.onerror=()=>reject(Error('Video failed to decode'));
    function sample(now,metadata){
      const t=Math.round(metadata.mediaTime*1000);
      frame.drawImage(video,0,0);
      if(row){
        row.drawImage(video,0,0,dimensions[0],28,0,0,dimensions[0],28);
        row.drawImage(video,0,positions[12].top,dimensions[0],146,0,28,dimensions[0],146);
        if(recorder.state==='inactive')recorder.start();
      }
      const states=cells.map(({poses,informative},j)=>{
        const pair=[];
        for(const side of [0,1]){
          const p=positions[12+j*2+side],x=p.x+Math.floor(p.w/2)-49;
          const raw=frame.getImageData(x,p.y-136,98,140).data;
          const errors=poses.map(p=>informative.reduce((sum,k)=>sum+(raw[k]-p[k])**2,0));
          pair.push(stateNames[errors.indexOf(Math.min(...errors))]);
        }
        return pair.join('|');
      });
      frames++;
      if(!states.every(x=>x===states[0]))disagreements++;
      if(transitions.at(-1)?.id!==states[0])transitions.push({id:states[0],mediaMs:t});
      if(filmstrip && nextSample<sampleTimes.length && t>=sampleTimes[nextSample]){
        for(const side of [0,1]){
          const x=8+101*nextSample,y=30+177*side;
          const p=positions[16+side];
          strip.drawImage(video,p.x+Math.floor(p.w/2)-46,p.y-136,92,140,x,y,92,140);
          strip.fillText(t+' ms',x,y+155);
        }
        nextSample++;
      }
      video.requestVideoFrameCallback(sample);
    }
    video.requestVideoFrameCallback(sample);video.play().catch(reject);
  });
  let gameplay=null;
  if(recorder){
    recorder.stop();await stopped;stream.getTracks().forEach(track=>track.stop());
    const reader=new FileReader();
    gameplay=await new Promise(resolve=>{reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob(chunks,{type:recorder.mimeType}));});
  }
  video.remove();
  return {frames,disagreements,transitions,gameplay,strip:filmstrip?strip.canvas.toDataURL():null};
}
(async()=>{
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage();
    const cropOnly=process.argv.includes('--check-crop');
    const results=cropOnly?JSON.parse(fs.readFileSync(path.join(review,'decoded.json'),'utf8')):{};

    for(const name of cropOnly?[]:['short','long','combined','slow']){
      const result=await page.evaluate(decode,{movie:uri(name+'.webm','video/webm'),sheet:uri('six-states-132.png','image/png'),filmstrip:name==='long',positions:capture.positions,dimensions:capture.canvas});
      assert.equal(result.disagreements,0);
      assert.deepEqual(result.transitions.map(x=>x.id),capture[name].planned.map(x=>x.frame));
      if(result.strip)fs.writeFileSync(path.join(review,'long-comparison-132.png'),Buffer.from(result.strip.split(',')[1],'base64'));
      if(result.gameplay)fs.writeFileSync(path.join(review,'long-132.webm'),Buffer.from(result.gameplay.split(',')[1],'base64'));
      delete result.gameplay;
      delete result.strip;
      results[name]=result;
    }
    const cropPositions=capture.positions.map(p=>({...p,y:p.y-capture.positions[12].top+28}));
    const crop=await page.evaluate(decode,{movie:uri('long-132.webm','video/webm'),
      sheet:uri('six-states-132.png','image/png'),filmstrip:false,positions:cropPositions,dimensions:[capture.canvas[0],174]});
    assert.equal(crop.disagreements,0);
    assert.deepEqual(crop.transitions.map(t=>t.id),capture.long.planned.map(t=>t.frame));
    results.gameplay132={frames:crop.frames,disagreements:crop.disagreements,transitions:crop.transitions};
    fs.writeFileSync(path.join(review,'decoded.json'),JSON.stringify(results,null,2)+'\n');
    console.log(Object.fromEntries(Object.entries(results).map(([name,r])=>[name,r.frames])));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
