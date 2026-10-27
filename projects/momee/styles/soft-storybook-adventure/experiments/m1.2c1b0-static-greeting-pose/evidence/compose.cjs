// Assemble the new static limb and retain the C1a shoulder plate up to the upper sleeve.
const {PNG,sharp,arm,assemble,pose,blank,source,crop,read,write,index}=require('./plates.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
const smooth=(a,b,t)=>{const s=Math.min(1,Math.max(0,(t-a)/(b-a)));return s*s*(3-2*s);};
function componentMask(tile){
  const w=tile.width,h=tile.height,labels=new Int32Array(w*h),queue=new Int32Array(w*h);
  let label=0,biggest=0,largest=0;
  for(let j=0;j<labels.length;j++){
    if(labels[j]||tile.data[j*4+3]<8)continue;
    let len=1;queue[0]=j;labels[j]=++label;
    for(let k=0;k<len;k++){
      const pos=queue[k],x=pos%w,y=Math.floor(pos/w);
      for(let yy=Math.max(0,y-1);yy<Math.min(h,y+2);yy++)for(let xx=Math.max(0,x-1);xx<Math.min(w,x+2);xx++){
        const q=yy*w+xx;if(!labels[q]&&tile.data[q*4+3]>=8){labels[q]=label;queue[len++]=q;}
      }
    }
    if(len>largest){largest=len;biggest=label;}
  }
  let removed=0;
  for(let j=0;j<labels.length;j++){
    if(!tile.data[j*4+3]||labels[j]===biggest)continue;
    const x=j%w,y=Math.floor(j/w);let adjacent=false;
    for(let yy=Math.max(0,y-1);yy<Math.min(h,y+2);yy++)for(let xx=Math.max(0,x-1);xx<Math.min(w,x+2);xx++)
      if(labels[yy*w+xx]===biggest)adjacent=true;
    if(!adjacent){tile.data.fill(0,j*4,j*4+4);removed++;}
  }
  return {islandsAtAlpha8:label,discardedSamples:removed};
}
function firstRun(im,y,start,end){
  let left,right;
  for(let x=start;x<end;x++){
    const on=im.data[index(im,x,y)+3]>=128;
    if(on&&left===undefined)left=x;
    if(!on&&left!==undefined){right=x-1;break;}
  }
  if(left===undefined||right===undefined)throw Error('Missing proximal contour at '+y);
  return [left,right];
}
function interpolate(dst,i,sources){
  const alpha=sources.reduce((sum,[src,j,w])=>sum+w*src[j+3],0);
  if(alpha<.5)return;
  for(let c=0;c<3;c++)dst[i+c]=Math.round(sources.reduce((sum,[src,j,w])=>sum+w*src[j+3]*src[j+c],0)/alpha);
  dst[i+3]=Math.round(alpha);
}
async function build(){
  const tile=PNG.sync.read(await sharp('originals/greeting-arm.png').resize(512,512,{kernel:'lanczos3'}).png().toBuffer());
  const cleanup=componentMask(tile);
  const originalUpper=arm(pose,true),greetingArm=blank();
  const left=510,top=302;
  for(let v=0;v<tile.height;v++){
    const y=v+top;
    let guide,generated;
    if(y>=599&&y<=640){
      guide=firstRun(originalUpper,y,640,770);
      generated=firstRun(tile,v,125,269);
    }
    for(let u=1;u<tile.width-1;u++){
      const x=u+left,i=index(greetingArm,x,y);
      const g=Math.max(smooth(599,630,y),smooth(739,753,x));
      let mapped=u;
      if(guide&&x<752){
        const relative=(x-guide[0])/(guide[1]-guide[0]);
        const alignedX=generated[0]+relative*(generated[1]-generated[0]);
        mapped+= (alignedX-u)*(1-smooth(624,640,y))*(1-smooth(739,752,x));
      }
      mapped=Math.max(0,Math.min(tile.width-1.01,mapped));
      const j=index(tile,Math.floor(mapped),v),f=mapped-Math.floor(mapped);
      interpolate(greetingArm.data,i,[[originalUpper.data,i,1-g],[tile.data,j,g*(1-f)],[tile.data,j+4,g*f]]);
    }
  }
  // Open the three gaps between the painted fingers without scaling finger widths.
  // The row map is continuous and monotonic, with the displacement fading into the palm.
  const registered=crop(greetingArm,0,0,1024,1576);
  for(let y=370;y<718;y++){
    const fan=1-smooth(418,464,y), clearance=14*(1-smooth(510,718,y));
    const g1=843.1+(424-y)*.16, g2=863.3+(424-y)*.20, g3=883.5+(424-y)*.28;
    const move=(x)=>clearance*smooth(739,770,x)+fan*(-7*smooth(808,822,x)
      +6*smooth(g1-1.5,g1+1.5,x)+6*smooth(g2-1.5,g2+1.5,x)+7*smooth(g3-1.5,g3+1.5,x));
    let prev=738;
    for(let x=739;x<946;x++){
      while(prev+1+move(prev+1)<x)prev++;
      const a=prev+move(prev),b=prev+1+move(prev+1);
      const f=Math.max(0,Math.min(1,(x-a)/(b-a))),i=index(greetingArm,x,y),j=index(registered,prev,y);
      greetingArm.data.fill(0,i,i+4);
      interpolate(greetingArm.data,i,[[registered.data,j,1-f],[registered.data,j+4,f]]);
    }
  }
  const frame=assemble(greetingArm);
  let x0=1024,y0=1576,x1=0,y1=0;
  for(let y=0;y<1576;y++)for(let x=0;x<1024;x++)if(greetingArm.data[index(greetingArm,x,y)+3]){
    x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
  }
  write(crop(greetingArm,x0,y0,x1-x0+1,y1-y0+1),'artwork/greeting-arm.png');
  write(frame,'artwork/greeting.png');
  const check={canvas:[1024,1576],armBounds:[x0,y0,x1-x0+1,y1-y0+1],guideCrop:[left,top,512,512],angles:pose,cleanup};
  const stored=read('artwork/greeting-arm.png'),rebuilt=blank();PNG.bitblt(stored,rebuilt,0,0,stored.width,stored.height,x0,y0);
  assert(assemble(rebuilt).data.equals(read('artwork/greeting.png').data));
  let protectedDifferences=0,shoulderDifferences=0;
  for(let y=0;y<1576;y++)for(let x=0;x<1024;x++){
    const i=index(source,x,y);
    if((x<618||y<y0||y>1103)&&!source.data.subarray(i,i+4).equals(frame.data.subarray(i,i+4)))protectedDifferences++;
    if(y<599&&x<=739&&!greetingArm.data.subarray(i,i+4).equals(originalUpper.data.subarray(i,i+4)))shoulderDifferences++;
  }
  Object.assign(check,{protectedDifferences,shoulderDifferences,reopenedArmReassembles:true});
  assert.equal(protectedDifferences,0);assert.equal(shoulderDifferences,0);
  // The only permitted differences are the old and new visible arm footprints.
  const ca='../m1.2c1a-arm-preparation/',manifest=JSON.parse(fs.readFileSync(ca+'evidence/measurements.json'));
  const permitted=new Uint8Array(source.width*source.height);
  for(const id of ['upper','lower','hand','contact']){
    const p=manifest.parts[id],tile=read(ca+p.file);
    for(let y=0;y<p.height;y++)for(let x=0;x<p.width;x++)if(tile.data[index(tile,x,y)+3])
      permitted[(y+p.top)*source.width+x+p.left]=1;
  }
  let outsideFootprints=0;
  for(let j=0;j<permitted.length;j++){
    const i=j*4;
    if(!permitted[j]&&!greetingArm.data[i+3]&&!source.data.subarray(i,i+4).equals(frame.data.subarray(i,i+4)))outsideFootprints++;
  }
  check.changesOutsideRestAndGreetingArm=outsideFootprints;assert.equal(outsideFootprints,0);
  // Every row from above the cuff to its lower edge has one solid span.
  const wristSpans=[];
  for(let y=501;y<=548;y++){
    let count=0,prev=false,width=0;
    for(let x=780;x<=930;x++){const on=greetingArm.data[index(greetingArm,x,y)+3]>=128;
      if(on&&!prev)count++;if(on)width++;prev=on;}
    assert.equal(count,1,'cuff junction at y='+y);wristSpans.push(width);
  }
  check.wristCrossSections={nativeRows:[501,548],minimumWidth:Math.min(...wristSpans),maximumWidth:Math.max(...wristSpans),runsPerRow:1};
  fs.writeFileSync('evidence/registration.json',JSON.stringify(check,null,2)+'\n');
}
build().catch(e=>{console.error(e);process.exitCode=1});
