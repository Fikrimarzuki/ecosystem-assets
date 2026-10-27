const {sharp,PNG,crop,read,smallRelease,source}=require('./plates.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
const encoded=im=>PNG.sync.write(im), ca='../m1.2c1a-arm-preparation/review/';
const rawCrop=(im,x,y,w,h)=>encoded(crop(im,x,y,w,h));
const flat=(input,bg)=>sharp(input).flatten({background:bg}).png().toBuffer();
const plane=(width,height,background)=>sharp({create:{width,height,channels:4,background}}).png().toBuffer();
const cream='#f6ecdc',charcoal='#303238',paper='#fbf7ef';
const room='../../../../review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png';
const greeting=read('artwork/greeting.png'),release=smallRelease();
const report={};
class Sheet{
  constructor(w,h,title,sub){this.w=w;this.h=h;this.items=[];this.labels=[];this.label(24,39,title,26);this.label(24,65,sub);}
  label(x,y,msg,size=15){this.labels.push('<text x="'+x+'" y="'+y+'" font-family="Helvetica Neue, Arial, sans-serif" font-size="'+size+'" fill="#453930">'+msg+'</text>');}
  put(input,left,top){this.items.push({input,left,top});}
  async save(file){const labels=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+this.w+'" height="'+this.h+'">'+this.labels.join('')+'</svg>');
    await sharp(await plane(this.w,this.h,paper)).composite([...this.items,{input:labels,left:0,top:0}]).png().toFile(file);}
}
async function standing(h){
  const ref=read(ca+'standing-'+h+'.png'), cw=232, cell=h+20;
  const s=new Sheet(ref.width,ref.height,'Static greeting at '+h+' px','Same standing height and sole line on cream, charcoal and the Momee bedroom.');
  ['Original neutral','Accepted small release','Open-palm greeting'].forEach((n,i)=>s.label(24+242*i,94,n));
  const fg=await sharp(rawCrop(greeting,160,64,864,1446)).resize(Math.round(864*h/1446),h,{fit:'fill'}).png().toBuffer();
  for(let row=0;row<3;row++){
    const y=104+row*(cell+11);
    for(let c=0;c<2;c++){const x=24+c*242;s.put(rawCrop(ref,x,y,cw,cell),x,y);}
    const bg=row===2?await sharp(room).resize(cw,cell,{fit:'cover',position:'centre'}).removeAlpha().png().toBuffer():await plane(cw,cell,[cream,charcoal][row]);
    s.put(await sharp(bg).composite([{input:fg,left:Math.round((cw-Math.round(864*h/1446))/2),top:10}]).png().toBuffer(),508,y);
  }
  const file='review/standing-'+h+'.png';await s.save(file);
  const saved=read(file);
  for(let row=0;row<3;row++)for(let c=0;c<2;c++){
    const x=24+c*242,y=104+row*(cell+11);
    assert(crop(saved,x,y,cw,cell).data.equals(crop(ref,x,y,cw,cell).data));
  }
  report[h]={exactArchivedPanels:6};
}
async function native(){
  const s=new Sheet(1050,888,'Native arm comparison','Same native scale and coordinates. The wrist and fingertips rise beside the face in the greeting.');
  const ids=[source,release,greeting];
  for(let c=0;c<3;c++){
    const x=24+c*339;s.label(x,96,['Original neutral','Accepted small release','Open-palm greeting'][c]);
    s.put(await flat(rawCrop(ids[c],596,350,333,760),cream),x,106);
  }
  await s.save('review/native.png');
  const archived=read(ca+'native-arm.png');
  for(const [idx,x,w] of [[0,24,242],[1,536,339]]){
    const current=PNG.sync.read(await flat(rawCrop(ids[idx],579,428,w,683),cream));
    assert(current.data.equals(crop(archived,x,106,w,683).data));
  }
  report.exactArchivedNativeCrops=2;
}
async function details(){
  const s=new Sheet(1010,544,'Palm, cuff and sleeve','Upper row at native scale on cream. Lower row on charcoal at 2× nearest-neighbour.');
  const zones=[['Fingertips',797,373,132,129],['Wrist and cuff',790,480,111,103],['Elbow fold',692,636,125,127],['Shoulder',605,531,117,109]];
  let x=24;
  for(const [label,l,t,w,h] of zones){
    s.label(x,98,label);
    const fg=rawCrop(greeting,l,t,w,h);
    s.put(await flat(fg,cream),x,110);
    s.put(await sharp(await flat(fg,charcoal)).resize(2*w,2*h,{kernel:'nearest'}).png().toBuffer(),x,268);
    x+=2*w+3;
  }
  await s.save('review/joints.png');
}
async function smallHand(){
  const h=191,w=Math.round(864*h/1446),cw=232;
  const img=read('review/standing-191.png'),hand=read('artwork/greeting-arm.png'),meta=JSON.parse(fs.readFileSync('evidence/registration.json'));
  const limb=new PNG({width:1024,height:1576});
  PNG.bitblt(hand,limb,0,0,hand.width,hand.height,...meta.armBounds.slice(0,2));
  const downsized=PNG.sync.read(await sharp(rawCrop(limb,160,64,864,1446)).resize(w,h,{fit:'fill'}).png().toBuffer());
  const screenX=x=>Math.floor((x-160)*w/864),screenY=y=>Math.floor((y-64)*h/1446);
  let most=0;
  for(let y=screenY(392);y<=screenY(436);y++){
    let runs=0,on=false;
    for(let x=screenX(780);x<=screenX(930);x++){
      const next=downsized.data[(y*w+x)*4+3]>=128;if(next&&!on)runs++;on=next;
    }most=Math.max(runs,most);
  }
  assert.equal(most,4,'Four fingertip runs at 191 px');
  report.fingerRunsAt191={maximumAcrossUpperFingerRows:most,alphaThreshold:128,thumbExcluded:true};
  const s=new Sheet(618,315,'Hand at 191 px standing height','The same gameplay pixels at 1× and 6× on each background.');
  for(let row=0;row<3;row++){
    const x=508+Math.round((cw-w)/2)+screenX(757),y=104+row*(h+31)+10+screenY(360);
    const fg=rawCrop(img,x,y,25,28),l=24+row*197;
    s.label(l,98,['Cream','Charcoal','Bedroom'][row]);s.put(fg,l,112);
    s.put(await sharp(fg).resize(150,168,{kernel:'nearest'}).png().toBuffer(),l,143);
  }
  await s.save('review/palm-191.png');
}
(async()=>{for(const h of [299,255,191])await standing(h);await native();await details();await smallHand();
fs.writeFileSync('evidence/review-checks.json',JSON.stringify(report,null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1;});
