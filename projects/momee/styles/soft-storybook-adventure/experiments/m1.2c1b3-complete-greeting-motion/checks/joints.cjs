const fs=require('node:fs');
const {geometry,sampleArm,PNG,sharp}=require('./build.cjs');
const {blank,crop,read}=require('../../m1.2c1b0-static-greeting-pose/evidence/plates.cjs');
const encode=im=>PNG.sync.write(im);
const resize=(im,w,h)=>sharp(encode(im)).resize(w,h,{fit:'fill'}).png().toBuffer();
const bg='#faf6ec', charcoal='#303238', ink='#4c3e35';
async function main(){
 const width=1110,height=706,items=[],text=[],stats=[];
 function caption(x,y,s,size=15){text.push('<text x="'+x+'" y="'+y+'" font-size="'+size+'">'+s+'</text>');}
 caption(20,33,'Painted arm exchanges at identical joint positions',23);
 caption(20,60,'Both drawings occupy the same point halfway along each arc. Motion and timing are held constant here.');
 for(let leg=0;leg<2;leg++){
   const row=87+leg*309, {points,angles}=geometry(leg,.5),[wx,wy]=points[2],rect=[600,leg===0?526:374,520,leg===0?490:456];
   const left=sampleArm(leg,.5,leg),right=sampleArm(leg,.5,leg+1);
   const cut=[Math.round(wx)-155,Math.round(wy)-155,310,310],small=[];
   for(const [k,im] of [left,right].entries()){
     const panel=await sharp(await resize(crop(im,...rect),260,Math.round(rect[3]/2))).flatten({background:charcoal}).png().toBuffer();
     items.push({input:panel,left:20+k*274,top:row+28});
     caption(20+k*274,row+17,leg===0?['Release sleeve and hand','Intermediate sleeve and hand'][k]:['Intermediate sleeve and hand','Raised sleeve and hand'][k]);
     const reduced=await resize(crop(im,...cut),41,41);small.push(PNG.sync.read(reduced));
     items.push({input:await sharp(reduced).resize(164,164,{kernel:'nearest'}).flatten({background:charcoal}).png().toBuffer(),left:585+k*192,top:row+78});
     caption(585+k*192,row+57,k===0?'Before exchange':'After exchange');
   }
   let distalPixels=0,overlap=0;
   for(let y=0;y<41;y++)for(let x=0;x<41;x++){
     const dx=(x+.5)*310/41+cut[0]-wx,dy=(y+.5)*310/41+cut[1]-wy;
     if(dx*Math.cos(angles[1])+dy*Math.sin(angles[1])<0)continue;
     const i=4*(y*41+x)+3,a=small[0].data[i]>=128,b=small[1].data[i]>=128;
     if(a!==b)distalPixels++;else if(a)overlap++;
   }
   stats.push({leg,elbow:points[1],wrist:points[2],forearmDegrees:angles[1]*180/Math.PI,distalPixels,overlap,
     elbowAngle:angles[0]*180/Math.PI,upperLength:Math.hypot(points[1][0]-points[0][0],points[1][1]-points[0][1]),
     lowerLength:Math.hypot(wx-points[1][0],wy-points[1][1])});
   caption(585,row+267,'191 px sampling · 4× nearest-neighbour enlargement',14);
   caption(20,row+298,(leg===0?'Release → intermediate':'Intermediate → raised')+'   ·   '+distalPixels+' distal silhouette pixels change at the registered wrist.');
 }
 items.push({input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><g fill="'+ink+'" font-family="Helvetica,Arial">'+text.join('')+'</g></svg>'),left:0,top:0});
 await sharp({create:{width,height,channels:3,background:bg}}).composite(items).png().toFile('review/joints-and-hands.png');
 fs.writeFileSync('review/handoffs.json',JSON.stringify(stats,null,2)+'\n');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
