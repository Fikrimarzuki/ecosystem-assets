const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {sharp,PNG}=require('../../m1.2c1b3-complete-greeting-motion/checks/build.cjs');
const root=path.resolve(__dirname,'..');process.chdir(root);
const {chromium}=require(path.resolve(root,'../../../../../../../app-momee/apps/web/node_modules/@playwright/test'));
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:1000,height:1240},deviceScaleFactor:1});
  await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForFunction(()=>window.lowerReview);
  async function pose(n){
    await p.evaluate(n=>{const s=document.getElementById('position');s.value=n;s.dispatchEvent(new Event('input'));},n);
    await p.evaluate(()=>new Promise(ok=>lowerReview.game.events.once('postrender',ok)));
  }
  const box=await p.locator('#stage').boundingBox(),items=[],texts=[];
  const label=(x,y,t,size)=>texts.push('<text x="'+x+'" y="'+y+'" font-size="'+size+'">'+t+'</text>');
  label(16,29,'Hand first, sleeve later · 191 px standing height',22);
  label(16,54,'Actual display pixels. Compare frames 17–18 for the hand and 31–32 for the sleeve.',15);
  const frames=[17,18,31,32];['Resting hand','Intermediate hand','Full sleeve','Settled sleeve'].forEach((t,i)=>label(112+i*148,87,t+' · '+frames[i],13));
  let samePositionDiff=0;
  for(const [row,ground] of ['cream','charcoal','bedroom'].entries()){
    await p.selectOption('#ground',ground);
    for(const [i,n] of frames.entries()){
      await pose(n);
      const rect={x:Math.round(box.x+700-65),y:Math.round(box.y+818-194),width:136,height:198};
      items.push({input:await p.screenshot({clip:rect}),left:112+148*i,top:97+207*row});
    }
    label(14,193+207*row,ground,15);
    await p.selectOption('#direction','round');await pose(0);
    const before=PNG.sync.read(await p.locator('#stage').screenshot());
    await p.click('#replay');await p.waitForFunction(()=>lowerReview.state.ended);
    const after=PNG.sync.read(await p.locator('#stage').screenshot());
    for(let j=0;j<before.data.length;j+=4)if(!before.data.subarray(j,j+4).equals(after.data.subarray(j,j+4)))samePositionDiff++;
  }
  assert.equal(samePositionDiff,0);
  const width=717,height=723;
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><g font-family="Helvetica,Arial" fill="#49392e">'+texts.join('')+'</g></svg>';
  items.push({input:Buffer.from(svg),left:0,top:0});
  await sharp({create:{width,height,channels:3,background:'#faf6ec'}}).composite(items).png().toFile('review/gameplay-191.png');
  fs.writeFileSync('review/round-trip.json',JSON.stringify({grounds:3,figuresPerGround:9,samePositionChangedStagePixels:samePositionDiff},null,2)+'\n');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
