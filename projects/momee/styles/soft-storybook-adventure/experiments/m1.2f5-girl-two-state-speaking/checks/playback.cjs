const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require('playwright-core');
const review = path.resolve(__dirname,'../review');
const capture = require(path.join(review,'verification.json'));
const uri = (name,type) => 'data:'+type+';base64,'+fs.readFileSync(path.join(review,name)).toString('base64');

// Classify eye and mouth channels separately in decoded 132 px video frames.
// The PNG comparison supplies references, independent of the recording clock.
async function decode({movie,sheet,filmstrip}) {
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
    const tile=i=>refs.getImageData(12+i*149,65+row*165,138,140).data;
    const resting=tile(0);
    function samples(changed){
      const list=[];
      for(let k=0;k<resting.length;k++){
        if(k%4===3)continue;
        const delta=changed[k]-resting[k];
        if(Math.abs(delta)>=24)list.push({k,base:resting[k],delta});
      }
      return list;
    }
    return {mouth:samples(tile(1)),eyes:samples(tile(3))};
  });
  const frame=canvas(720,680),video=document.createElement('video');
  video.muted=true;video.src=movie;
  document.body.append(video);
  const strip=canvas(780,385);
  strip.fillStyle='#faf5eb';strip.fillRect(0,0,780,385);
  strip.fillStyle='#42372b';strip.font='15px sans-serif';
  strip.fillText('132 px bedroom · long utterance · rest and the six openings in playback order',8,21);
  const holds=[150,375,530,685,840,1040,1200,1340,1580,1865,2030,2205,2450];
  let nextSample=0,frames=0,disagreements=0;
  const transitions=[];
  await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error('Video timeout')),17000);
    video.onended=()=>{clearTimeout(timeout);resolve();};
    video.onerror=()=>reject(Error('Video failed to decode'));
    function sample(now,metadata){
      const t=Math.round(metadata.mediaTime*1000);
      frame.drawImage(video,0,0);
      const states=cells.map(({mouth,eyes},j)=>{
        // F1 Girl B display registration. Native-sized crop matches the sheet.
        const x=[10,247,484][j]+Math.round((226-75)/2)+37-69;
        const raw=frame.getImageData(x,524,138,140).data;
        const present=samples=>samples.reduce((sum,{k,base,delta})=>sum+(2*(raw[k]-base)-delta)*delta,0)>0;
        return (present(eyes)?'closed':'open')+'/'+(present(mouth)?'ordinary':'resting');
      });
      frames++;
      if(!states.every(x=>x===states[0]))disagreements++;
      if(transitions.at(-1)?.id!==states[0])transitions.push({id:states[0],mediaMs:t});
      if(filmstrip && nextSample<holds.length && t>=holds[nextSample]){
        const x=8+109*(nextSample%7),y=33+174*Math.floor(nextSample/7);
        strip.drawImage(video,548,524,96,140,x,y,96,140);
        strip.fillText(t+' ms',x,y+158);nextSample++;
      }
      video.requestVideoFrameCallback(sample);
    }
    video.requestVideoFrameCallback(sample);video.play().catch(reject);
  });
  video.remove();
  return {frames,disagreements,transitions,strip:filmstrip?strip.canvas.toDataURL():null};
}
(async()=>{
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage(),results={};
    for(const name of ['short','long','combined','slow']){
      const result=await page.evaluate(decode,{movie:uri(name+'.webm','video/webm'),sheet:uri('four-states-132.png','image/png'),filmstrip:name==='long'});
      assert.equal(result.disagreements,0);
      assert.deepEqual(result.transitions.map(x=>x.id),capture[name].planned.map(x=>x.frame));
      if(result.strip)fs.writeFileSync(path.join(review,'long-cadence-132.png'),Buffer.from(result.strip.split(',')[1],'base64'));
      delete result.strip;
      results[name]=result;
    }
    fs.writeFileSync(path.join(review,'decoded.json'),JSON.stringify(results,null,2)+'\n');
    console.log(Object.fromEntries(Object.entries(results).map(([name,r])=>[name,r.frames])));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
