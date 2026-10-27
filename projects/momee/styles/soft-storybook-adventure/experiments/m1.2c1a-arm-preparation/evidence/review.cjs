// Render the measured pixel heights and 1:1 native detail plates.
const {createRequire}=require('node:module');
const path=require('node:path'), fs=require('node:fs');
const {PNG}=require('pngjs');
const {neutral,render,studies,anchors,records,blank,stats}=require('./prepare.cjs');
const root=path.resolve('../../../../../../..');
const sharp=createRequire(require.resolve(path.join(root,'app-momee/apps/web/node_modules/next/package.json')))('sharp');
const room='../../../../review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png';
const encode=im=>PNG.sync.write(im);
const rgba=(im,x,y,w,h)=>{const patch=blank(w,h);PNG.bitblt(im,patch,x,y,w,h,0,0);return encode(patch);};
const plate=(width,height,background)=>sharp({create:{width,height,channels:4,background}}).png().toBuffer();
const art={source:neutral,...Object.fromEntries(Object.entries(studies).map(([key,pose])=>[key,render(pose)])),base:render(studies.neutral,true)};
const ground=['#f6ecdc','#303238','bedroom'];
async function background(w,h,g) {
  return g==='bedroom'?sharp(room).resize(w,h,{fit:'cover',position:'centre'}).removeAlpha().png().toBuffer():plate(w,h,g);
}
class Sheet {
  constructor(w,h,title,sub){this.w=w;this.h=h;this.items=[];this.labels=[];this.text(title,24,38,26);this.text(sub,25,65,15);}
  text(t,x,y,size=15,color='#493a31'){this.labels.push('<text x="'+x+'" y="'+y+'" font-family="Helvetica Neue,Arial,sans-serif" font-size="'+size+'" fill="'+color+'">'+t+'</text>');}
  add(input,left,top){this.items.push({input,left,top});}
  async write(file){
    const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+this.w+'" height="'+this.h+'">'+this.labels.join('')+'</svg>');
    await sharp(await plate(this.w,this.h,'#fbf7ef')).composite([...this.items,{input:svg,top:0,left:0}]).png().toFile('review/'+file+'.png');
  }
}
async function gameplay(height) {
  const cw=232,gap=10,h=height+20;
  const s=new Sheet(3*cw+68,118+3*(h+11),'Standing study at '+height+' px','Same sole line in each row. Cream, charcoal and Momee bedroom.');
  const keys=['neutral','release','raised'];
  const w=Math.round(864*height/1446);
  for(let c=0;c<3;c++){
    const x=24+c*(cw+gap);
    s.text(['Restored neutral','Small release','Raised-hand stress test'][c],x,94);
    const img=await sharp(rgba(art[keys[c]],160,64,864,1446)).resize(w,height,{fit:'fill',kernel:'lanczos3'}).png().toBuffer();
    for(let row=0;row<3;row++){
      const bg=await background(cw,h,ground[row]);
      s.add(await sharp(bg).composite([{input:img,left:Math.round((cw-w)/2),top:10}]).png().toBuffer(),x,104+row*(h+11));
    }
  }await s.write('standing-'+height);
}
async function native() {
  const s=new Sheet(1362,797,'Selected arm at native resolution','All four crops use one source pixel per output pixel. The last two are actual articulated composites.');
  let x=24;
  for(const [id,w,label] of [['source',242,'B0 original'],['neutral',242,'Restored neutral'],['release',339,'Small release'],['raised',445,'Raised-hand stress test']]){
    s.text(label,x,96);
    const patch=rgba(art[id],579,428,w,683);
    s.add(await sharp(patch).flatten({background:'#f6ecdc'}).png().toBuffer(),x,106);
    x+=w+14;
  }
  await s.write('native-arm');
}
async function seams() {
  const s=new Sheet(990,1032,'Joint and overlap inspection','The upper comparison shows the exposed body and neutral anchors. Lower rows show each join at 2×.');
  const base=rgba(art.base,602,523,197,399);
  s.add(await sharp(base).flatten({background:ground[1]}).png().toBuffer(),24,105);s.text('Fixed body exposed · 1×',24,95);
  const patch=rgba(art.source,602,523,197,399);
  const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="197" height="399">'+[anchors.shoulder,anchors.elbow].map(([x,y])=>'<circle cx="'+(x-602)+'" cy="'+(y-523)+'" r="4" fill="#fff8d9" stroke="#59351c" stroke-width="1.3"/>').join('')+'</svg>');
  s.add(await sharp(patch).flatten({background:ground[1]}).composite([{input:svg}]).png().toBuffer(),230,105);s.text('Neutral landmarks · 1×',230,95);
  const wristGuide=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="98" height="84"><circle cx="47" cy="44" r="3" fill="#fff8d9" stroke="#59351c"/></svg>');
  s.text('Wrist centre · 1×',452,95);
  s.add(await sharp(rgba(art.source,680,924,98,84)).flatten({background:ground[1]}).composite([{input:wristGuide}]).png().toBuffer(),452,105);
  for(const [id,x,y,space] of [['rear lock','hair',452,232],['blouse side','side',612,232],['hip edge','hip',776,232],['shoulder','cap',452,340],['elbow','elbow',612,340],['wrist','wrist',776,340]]) {
    const im=records[x].tile;
    s.text(id,y,space-8,14);
    const chip=await sharp(encode(im)).resize(132,88,{fit:'contain',background:ground[1],withoutEnlargement:true}).flatten({background:ground[1]}).png().toBuffer();
    s.add(chip,y,space);
  }
  s.text('Concealed paint chips above are fitted to their boxes.',452,455,14);
  const sw=148,sh=148;
  const cutouts=[['Shoulder · release','release',622,538],['Elbow · release','release',665,711],['Cuff · release','release',789,897],['Elbow · stress','raised',723,685],['Cuff · stress','raised',853,509],['Hair join · exposed','base',675,685]];
  for(let k=0;k<cutouts.length;k++){
    const [label,id,x,y]=cutouts[k], left=24+k*159;
    s.text(label,left,549,14);
    for(let r=0;r<3;r++){
      const fg=await sharp(rgba(art[id],x,y,sw/2,sh/2)).resize(sw,sh,{kernel:'nearest'}).png().toBuffer();
      const bg=await background(sw,sh,ground[r]);
      s.add(await sharp(bg).composite([{input:fg}]).png().toBuffer(),left,562+r*152);
    }
  }await s.write('seams');
}
(async()=>{
  for(const h of [299,255,191])await gameplay(h);
  await native();await seams();
  const checks={};
  for(const id of ['release','raised']) {
    let differences=0,protectedChanges=0,edgeSamples=0;
    const im=art[id];
    for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++){
      const i=(y*im.width+x)*4,j=(y*neutral.width+x)*4;
      if(x>=im.width-1&&im.data[i+3])edgeSamples++;
      let d=false;
      for(let c=0;c<4;c++)if(im.data[i+c]!== (x<neutral.width?neutral.data[j+c]:0))d=true;
      if(d){differences++;if(x<605||y<420||y>1110)protectedChanges++;}
    }
    checks[id]={differences,protectedChanges,rightEdgeSamples:edgeSamples};
    if(protectedChanges||edgeSamples)throw Error('Unexpected displacement '+id);
  }
  fs.writeFileSync('evidence/static-checks.json',JSON.stringify(checks,null,2)+'\n');
})().catch(err=>{console.error(err);process.exitCode=1;});
