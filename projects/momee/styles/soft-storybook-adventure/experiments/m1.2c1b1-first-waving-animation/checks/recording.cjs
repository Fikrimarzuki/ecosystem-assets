// Reopen the two delivered VP9 files and sample presented video frames at normal speed.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),workspace=path.resolve(root,'../../../../../../..');
const {chromium}=require(path.join(workspace,'app-momee/apps/web/node_modules/@playwright/test'));
(async()=>{
const browser=await chromium.launch();
try{
  const p=await browser.newPage();await p.goto('about:blank');const results={};
  for(const file of ['combined.webm','lift-test.webm']){
    const base64=fs.readFileSync(path.join(root,'review',file)).toString('base64');
    results[file]=await p.evaluate(async({base64,main})=>{
      const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
      const url=URL.createObjectURL(new Blob([bytes],{type:'video/webm'}));
      const v=document.createElement('video');v.src=url;v.muted=true;v.playsInline=true;document.body.append(v);
      const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
      const soles=[new Set(),new Set(),new Set()],hand=[],times=[];
      const done=new Promise((ok,fail)=>{v.onended=ok;v.onerror=()=>fail(Error('Video decoder error'));});
      function frame(now,info){
        if(!c.width||c.width!==v.videoWidth){c.width=v.videoWidth;c.height=v.videoHeight;}
        g.drawImage(v,0,0);times.push(info.mediaTime);
        if(main){
          const {data}=g.getImageData(0,0,c.width,c.height);
          const rgb=(x,y)=>data.subarray(4*(y*c.width+x),4*(y*c.width+x)+3);
          for(let i=0;i<3;i++){
            const h=[299,255,191][i],mid=Math.round(c.width*(i+.5)/3);
            for(const [lo,hi] of [[300,395],[585,685]]){
              let bottom=-1;for(let y=393;y>370&&bottom<0;y--)for(let x=Math.ceil(mid+(lo-592)*h/1446);x<mid+(hi-592)*h/1446;x++){
                const [r,g,b]=rgb(x,y);if(r>130&&g>122&&b>100){bottom=y;break;}
              }soles[i].add(bottom);
            }
          }
          const mid=Math.round(c.width*2.5/3),sc=191/1446;
          let n=0,sum=0;for(let y=Math.floor(387+(374-1510)*sc);y<387+(418-1510)*sc;y++)
            for(let x=Math.floor(mid+(818-592)*sc);x<mid+(946-592)*sc;x++){
              const [r,g,b]=rgb(x,y);if(r>165&&g>102&&b<220){n++;sum+=x;}
            }
          if(n>=4)hand.push([info.mediaTime,sum/n]);
        }
        if(!v.ended)v.requestVideoFrameCallback(frame);
      }
      v.requestVideoFrameCallback(frame);await v.play();await done;const w=v.videoWidth,h=v.videoHeight;
      v.remove();URL.revokeObjectURL(url);
      return {width:w,height:h,presented:times.length,lastMediaTime:times.at(-1),soles:main?soles.map(s=>[...s]):undefined,
        fingerCentroid191:main?hand.map(([t,x])=>[+t.toFixed(3),+x.toFixed(3)]):undefined};
    },{base64,main:file==='combined.webm'});
    assert(results[file].presented>65);
  }
  fs.writeFileSync(path.join(root,'review/recording-check.json'),JSON.stringify(results,null,2)+'\n');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
