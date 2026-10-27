const assert=require('node:assert/strict'),s=require('./source.cjs');
const {fs,sharp,source,PNG,blank,read,crop,index,smallRelease,project,sm,em,meta}=s;
const reg=JSON.parse(fs.readFileSync('evidence/registration.json'));
const colors=['#f6ecdc','#303238','room'];
const room='../../../../review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png';
const art=[source,smallRelease(),read('artwork/intermediate.png'),read(s.c1b0+'artwork/greeting.png')];
const names=['Neutral','Small release','Intermediate','Raised greeting'];
const encode=im=>PNG.sync.write(im);
const imageCrop=(im,rect)=>encode(crop(im,...rect));
function padded(im){const out=blank(1088,1576);PNG.bitblt(im,out,0,0,im.width,im.height,0,0);return out;}
const full=art.map(padded),figureCrop=[140,64,948,1446],paper='#fbf7ef';
async function bg(w,h,g){return g==='room'?sharp(room).resize(w,h,{fit:'cover',position:'centre'}).png().toBuffer():
  sharp({create:{width:w,height:h,channels:4,background:g}}).png().toBuffer();}
const standing=async(i,h)=>sharp(imageCrop(full[i],figureCrop)).resize(Math.round(948*h/1446),h,{fit:'fill'}).png().toBuffer();
class Sheet{
  constructor(w,h,title,sub){this.w=w;this.h=h;this.items=[];this.labels=[];this.text(20,34,title,25);this.text(20,61,sub,15);}
  text(x,y,t,size=15){this.labels.push('<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-family="Helvetica Neue,Arial,sans-serif" fill="#453830">'+t+'</text>');}
  put(input,left,top){this.items.push({input,left,top});}
  async save(name){const overlay=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+this.w+'" height="'+this.h+'">'+this.labels.join('')+'</svg>');
    await sharp(await bg(this.w,this.h,paper)).composite([...this.items,{input:overlay,left:0,top:0}]).png().toFile('review/'+name+'.png');}
}
const hands=[[679,946,103,166],[793,908,116,162],[927,633,157,151],[781,369,151,165]];
async function sequences(reverse){
  const order=reverse?[3,2,1,0]:[0,1,2,3],w=1000,h=645,hh=299;
  const sheet=new Sheet(w,h,reverse?'Lowering the hand':'Lifting the hand','Four registered drawings at 299 px. The lower row shows each hand and cuff at native scale.');
  for(let c=0;c<4;c++){
    const i=order[c],x=20+244*c;sheet.text(x,95,names[i],17);
    sheet.put(await sharp(await bg(230,319,colors[0])).composite([{input:await standing(i,hh),left:17,top:10}]).png().toBuffer(),x,107);
    const rect=hands[i];sheet.put(await sharp(await bg(230,182,colors[1])).composite([{input:imageCrop(full[i],rect),left:Math.round((230-rect[2])/2),top:Math.round((182-rect[3])/2)}]).png().toBuffer(),x,446);
  }await sheet.save(reverse?'reverse':'forward');
}
async function gameplay(h){
  const cw=223,rh=h+16,footer=h===191?180:0,sheet=new Sheet(956,112+3*(rh+8)+footer,'Standing comparison at '+h+' px','Left to right through the lift. Each row uses the same sole line on cream, charcoal or bedroom.');
  const midChips=[];
  for(let i=0;i<4;i++){
    const x=20+i*235;sheet.text(x,95,names[i]);const w=Math.round(948*h/1446),left=Math.round((cw-w)/2),fg=await standing(i,h);
    for(let row=0;row<3;row++){
      const cell=await sharp(await bg(cw,rh,colors[row])).composite([{input:fg,left,top:8}]).png().toBuffer();
      sheet.put(cell,x,105+row*(rh+8));
      if(i===2&&h===191){
        const region={left:left+Math.floor((928-140)*w/948)-1,top:8+Math.floor((643-64)*h/1446)-1,width:23,height:18};
        const chip=await sharp(cell).extract(region).png().toBuffer();midChips.push(chip);
      }
    }
  }
  if(footer){const top=112+3*(rh+8);sheet.text(20,top+16,'Intermediate hand at 1× and 6×');
    for(let k=0;k<3;k++){const x=20+310*k;sheet.put(midChips[k],x,top+39);
      sheet.put(await sharp(midChips[k]).resize(138,108,{kernel:'nearest'}).png().toBuffer(),x+36,top+37);}
  }
  await sheet.save('standing-'+h);
}
const pivots=[[[658,563],[679,752],[727,968]],
  [[658,563],project(meta.anchors.elbow,[[meta.anchors.shoulder,-7]]),project(meta.anchors.wrist,[[meta.anchors.elbow,-14],[meta.anchors.shoulder,-7]])],
  reg.registeredAnchors,[[658,563],[760,724],[857,516]]];
async function joints(){
  const sheet=new Sheet(1060,728,'Where the sleeve folds and the palm turns','Release, intermediate and greeting. Shoulder and elbow details at 1.5×, hands at 2×.');
  for(let col=0;col<3;col++){
    const i=col+1,x=20+346*col;sheet.text(x,96,names[i],17);
    for(const [which,label,y] of [[0,'Shoulder',115],[1,'Elbow',289]]){
      sheet.text(x,y+15,label);const [cx,cy]=pivots[i][which],rect=[Math.round(cx)-55,Math.round(cy)-42,115,88];
      const patch=await sharp(imageCrop(full[i],rect)).flatten({background:colors[1]}).resize(173,132,{kernel:'nearest'}).png().toBuffer();
      sheet.put(patch,x,y+22);
    }
    const rect=hands[i],fg=await sharp(imageCrop(full[i],rect)).flatten({background:colors[1]}).resize(rect[2]*2,rect[3]*2,{kernel:'nearest'}).png().toBuffer();
    sheet.text(x,467,'Palm and cuff');sheet.put(fg,x,478);
  }
  // Leave space for the full hanging and raised hand in the 2x crops.
  sheet.h=831;await sheet.save('joint-details');
}
async function native(){
  const sw=480,sh=270,sheet=new Sheet(1010,954,'Intermediate arm at native resolution','Left column shows the registered shoulder, elbow and hand. Right column enlarges the wrist entry and finger grouping.');
  for(let r=0;r<3;r++){
    const y=96+r*282;
    sheet.put(await sharp(await bg(sw,sh,colors[r])).composite([{input:imageCrop(full[2],[604,527,sw,sh])}]).png().toBuffer(),20,y);
    const fg=await sharp(imageCrop(full[2],[906,640,180,124])).resize(360,248,{kernel:'nearest'}).png().toBuffer();
    sheet.put(await sharp(await bg(465,sh,colors[r])).composite([{input:fg,left:52,top:11}]).png().toBuffer(),524,y);
  }await sheet.save('native-arm');
}
async function inspect(){
  const out={};
  out.wristPositions=pivots.map(p=>p[2].map(v=>+v.toFixed(2)));
  out.adjacentWristDisplacementAt191=out.wristPositions.slice(1).map(([x,y],i)=>+(Math.hypot(x-out.wristPositions[i][0],y-out.wristPositions[i][1])*191/1446).toFixed(2));
  const arm=read('artwork/intermediate-arm.png'),[l,t,w,h]=reg.bounds;
  const seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let owned=0;
  for(let i=0;i<w*h;i++)if(arm.data[i*4+3]>=128)owned++;
  const seed=(563-t)*w+658-l;assert(arm.data[4*seed+3]>=128);
  let len=1;queue[0]=seed;seen[seed]=1;
  for(let i=0;i<len;i++){
    const j=queue[i],x=j%w,y=Math.floor(j/w);
    for(let yy=Math.max(0,y-1);yy<=Math.min(h-1,y+1);yy++)for(let xx=Math.max(0,x-1);xx<=Math.min(w-1,x+1);xx++){
      const k=yy*w+xx;if(!seen[k]&&arm.data[4*k+3]>=128){seen[k]=1;queue[len++]=k}
    }
  }
  out.isolatedHalfAlphaSamples=owned;out.connectedToShoulder=len;assert.equal(owned,len);
  const destinations=[...reg.registeredAnchors,[1035,692]];for(const [x,y] of destinations)assert(seen[(Math.round(y)-t)*w+Math.round(x)-l]);
  const im=PNG.sync.read(await standing(2,191));out.handDisplayBox={width:Math.round((1073-951.54)*191/1446),height:Math.round((755-661)*191/1446)};
  // Probe the narrow negative space between the two leading fingertips in the delivered-size image.
  let runsMax=0;for(let x=Math.round((1045-140)*im.width/948);x<=Math.floor((1069-140)*im.width/948);x++){
    let runs=0,ink=false;
    for(let y=Math.floor((649-64)*191/1446);y<=Math.ceil((728-64)*191/1446);y++){
      const cur=im.data[index(im,x,y)+3]>=128;if(cur&&!ink)runs++;ink=cur;
    }runsMax=Math.max(runsMax,runs);
  }out.distalFingerRunsAt191=runsMax;
  const distalRadius=(tile,left,top,centre,distal)=>{
    let max=0;
    for(let y=0;y<tile.height;y++)for(let x=0;x<tile.width;x++){
      if(tile.data[index(tile,x,y)+3]<128||!distal(x+left,y+top))continue;
      max=Math.max(max,Math.hypot(x+left-centre[0],y+top-centre[1]));
    }return +max.toFixed(1);
  };
  const oldHand=s.part('hand'),raised=read(s.c1b0+'artwork/greeting-arm.png');
  out.projectedWristToFarthestTipNative={
    neutral:distalRadius(oldHand.tile,oldHand.left,oldHand.top,pivots[0][2],()=>true),
    intermediate:distalRadius(arm,l,t,pivots[2][2],x=>x>953),
    raised:distalRadius(raised,631,379,pivots[3][2],(x,y)=>x>775&&y<515)
  };
  fs.writeFileSync('evidence/visual-checks.json',JSON.stringify(out,null,2)+'\n');
}
(async()=>{await sequences(false);await sequences(true);for(const h of [299,255,191])await gameplay(h);await native();await joints();await inspect()})().catch(e=>{console.error(e);process.exitCode=1});
