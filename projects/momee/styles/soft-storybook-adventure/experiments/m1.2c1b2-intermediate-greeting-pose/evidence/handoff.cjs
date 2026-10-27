// Compare existing drawings with wrist travel removed, at the same pose and scale.
// This is a static diagnostic crop. No new pose is exported from it.
const {sharp,PNG,blank,read,crop,guide,index,fs}=require('./source.cjs');
const info=JSON.parse(fs.readFileSync('evidence/registration.json'));
const ca='../m1.2c1b0-static-greeting-pose/',g=read(ca+'artwork/greeting-arm.png');
const [gx,gy]=JSON.parse(fs.readFileSync(ca+'evidence/registration.json')).armBounds;
const held=read('artwork/intermediate-arm.png'),[hx,hy]=info.bounds;
const [wx,wy]=info.registeredAnchors[2],fwd=info.forearmDegreesFromHorizontal;
const a=(fwd-Math.atan2(516-724,857-760)*180/Math.PI)*Math.PI/180;
const [ox,oy,w,h]=[905,629,196,182],guid=guide();
function localArt(im,left,top,angle=0,wrist=[wx,wy]){
  const out=blank(w,h),c=Math.cos(angle),s=Math.sin(angle);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const dx=ox+x-wx,dy=oy+y-wy;
    const u=wrist[0]+dx*c+dy*s-left,v=wrist[1]-dx*s+dy*c-top;
    const row=[0,0,0,0];
    for(let sy=Math.floor(v);sy<=Math.floor(v)+1;sy++)for(let sx=Math.floor(u);sx<=Math.floor(u)+1;sx++){
      if(sx<0||sy<0||sx>=im.width||sy>=im.height)continue;
      const j=index(im,sx,sy),weight=(1-Math.abs(sx-u))*(1-Math.abs(sy-v))*im.data[j+3];
      for(let k=0;k<3;k++)row[k]+=im.data[j+k]*weight;
      row[3]+=weight;
    }
    const j=index(out,x,y);if(row[3]>=.5){for(let k=0;k<3;k++)out.data[j+k]=Math.round(row[k]/row[3]);out.data[j+3]=Math.round(row[3]);}
  }return out;
}
(async()=>{
  const images=[localArt(guid,0,0),localArt(held,hx,hy),localArt(g,gx,gy,a,[857,516])];
  const reduced=await Promise.all(images.map(im=>sharp(PNG.sync.write(im)).resize(26,24,{fit:'fill'}).png().toBuffer()));
  const samples=reduced.map(b=>PNG.sync.read(b));const differences=[];
  for(let i=1;i<samples.length;i++){let d=0;for(let y=0;y<24;y++)for(let x=7;x<26;x++){
    const j=index(samples[i],x,y)+3;if((samples[i].data[j]>=128)!==(samples[i-1].data[j]>=128))d++;
  }differences.push(d);}
  const W=791,H=515,texts=[],items=[];
  const label=(x,y,t,size)=>texts.push('<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-family="Helvetica,Arial,sans-serif" fill="#49392f">'+t+'</text>');
  label(20,34,'How the hand opens at a common wrist position',24);label(20,61,'Native crops above. The lower row enlarges the sampled 191 px silhouette by 5×.',15);
  for(let i=0;i<3;i++){
    const x=20+255*i;label(x,103,['Resting hand at mid-lift','New three-quarter hand','Raised palm aligned to forearm'][i],15);
    items.push({input:await sharp(PNG.sync.write(images[i])).flatten({background:'#f6ecdc'}).png().toBuffer(),left:x,top:118});
    items.push({input:await sharp(reduced[i]).flatten({background:'#303238'}).resize(130,120,{kernel:'nearest'}).png().toBuffer(),left:x,top:327});
  }
  label(20,485,'The last column rotates the approved hand and cuff together. Finger spacing stays as drawn.',14);
  items.push({input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'">'+texts.join('')+'</svg>'),left:0,top:0});
  await sharp({create:{width:W,height:H,channels:3,background:'#fbf7ef'}}).composite(items).png().toFile('review/wrist-aligned.png');
  fs.writeFileSync('evidence/handoff.json',JSON.stringify({greetingRotationDegrees:a*180/Math.PI,alignedWrist:[wx,wy],diagnosticNativeCrop:[ox,oy,w,h],downsampled:[26,24],maskThreshold:128,distalDisagreementInAdjacentPairs:differences},null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1});
