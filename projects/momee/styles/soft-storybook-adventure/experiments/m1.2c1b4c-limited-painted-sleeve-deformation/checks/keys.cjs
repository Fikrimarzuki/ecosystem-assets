const fs=require('node:fs'),assert=require('node:assert/strict');
const {read,PNG,blank,crop,sharp}=require('./art.cjs');
const {smallRelease}=require('../../m1.2c1b0-static-greeting-pose/evidence/plates.cjs');
const b3='../m1.2c1b3-complete-greeting-motion/media/';
async function filter(native){
 const view=blank(1024,1446);
 PNG.bitblt(native,view,128,64,Math.min(1024,native.width-128),1446,0,0);
 return sharp(view.data,{raw:{width:1024,height:1446,channels:4}}).resize(512,723,{fit:'fill'}).raw().toBuffer();
}
(async()=>{
 const neutral=read(b3+'neutral.png');
 const sources=[[null,read('../m1.2b0-full-body-layer-preparation/composite.png')],
  [0,smallRelease()],[24,read('../m1.2c1b4b-lower-arm-transition-artwork/artwork/lower-transition.png')],
  [48,read('../m1.2c1b2-intermediate-greeting-pose/artwork/intermediate.png')]];
 const report=[];
 for(const [frame,native] of sources){
   const out=crop(neutral,0,0,512,723);
   if(frame!==null){
     const sheet=read('media/sleeve-'+Math.floor(frame/32)+'.png'),cell=frame%32;
     PNG.bitblt(sheet,out,cell%8*272,Math.floor(cell/8)*388,272,388,232,140);
   }
   const expected=await filter(native);
   assert(expected.equals(out.data),'full registered key at '+frame);
   report.push({frame,nativeCanvas:[native.width,native.height],filteredFullPoseChangedPixels:0});
 }
 fs.writeFileSync('review/keys.json',JSON.stringify(report,null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1;});
