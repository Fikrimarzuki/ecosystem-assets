const fs = require('node:fs');
const path = require('node:path');
process.chdir(path.resolve(__dirname, '..'));
const sharp = require('node:module').createRequire(require.resolve(path.resolve('../../../../../../../app-momee/apps/web/node_modules/next/package.json')))('sharp');
const master = '../../references/momee-soft-storybook-master-reference-v1.png';
const mom = '../m1.2b0-full-body-layer-preparation/transparent.png';
const room = '../../../../review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png';
const box = (left,top,width,height) => ({left,top,width,height});
const cut = (src,rect) => sharp(src).extract(rect).png().toBuffer();
const resize = (src,height) => sharp(src).resize({height}).png().toBuffer();
const measure = {};
const figures = {};
// Estimate the key colour from the left margin. The upper bound limits the
// operation to pale cyan, retaining the deeper blue paint on the garment.
async function isolate(id,file,chin) {
  const {data,info} = await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const {width,height}=info;
  const key=[0,1,2].map(c => {
    const samples=[];
    for(let y=0;y<height;y+=7) samples.push(data[4*(y*width+12)+c]);
    return samples.sort((a,b)=>a-b)[Math.floor(samples.length/2)];
  });
  let left=width,top=height,right=-1,bottom=-1;
  for(let i=0;i<data.length;i+=4) {
    const d=Math.hypot(...key.map((v,c)=>data[i+c]-v));
    const a=Math.min(1, Math.max(0,(d-14)/34));
    data[i+3]=Math.round(255*a);
    if(a>0 && a<1) for(let c=0;c<3;c++)
      data[i+c]=Math.max(0,Math.min(255,Math.round((data[i+c]-(1-a)*key[c])/a)));
    if(a>=0.5) {const x=(i/4)%width,y=Math.floor(i/4/width);
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
  }
  const full=await sharp(data,{raw:{width,height,channels:4}}).png().toBuffer();
  const rect=box(left,top,right-left+1,bottom-top+1);
  measure[id]={canvas:[width,height],keyRGB:key,bounds:rect,standingRowSpan:bottom-top,chinRowEstimate:chin,topToChin:chin-top,headsTall:(bottom-top)/(chin-top)};
  figures[id]=await cut(full,rect);
}
class Sheet {
  constructor(w,h,title,caption){this.w=w;this.h=h;this.layers=[];this.text=[];
    this.label(title,24,38,27,true);this.label(caption,24,64,15);}
  label(s,x,y,size=15,bold=false){this.text.push('<text x="'+x+'" y="'+y+'" font-family="Helvetica,Arial,sans-serif" font-size="'+size+'" font-weight="'+(bold?'bold':'normal')+'" fill="#44362d">'+s+'</text>');}
  async place(src,cx,base,height){const input=await resize(src,height);const m=await sharp(input).metadata();
    this.layers.push({input,left:Math.round(cx-m.width/2),top:base-height});}
  async save(name){const type=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+this.w+'" height="'+this.h+'">'+this.text.join('')+'</svg>');
    await sharp({create:{width:this.w,height:this.h,channels:3,background:'#faf5eb'}}).composite([...this.layers,{input:type}]).png().toFile('review/'+name+'.png');}
}
(async()=>{
 const boy='../m1.2d0-first-child-shape-first-gouache/originals/B.png';
 const girl='../m1.2d1-girl-shape-first-gouache/originals/B.png';
 const momOriginal='../m1.2a-full-body-mom/selected/B.png';
 await isolate('Dad A','originals/A.png',409);
 await isolate('Dad B','originals/B.png',411);
 await isolate('Boy B',boy,618);
 await isolate('Girl B',girl,637);
 figures['Mom B']=await cut(mom,box(192,64,635,1446));

 const lineup=new Sheet(1930,556,'The four-character family','The original lineup and both painted alternatives share a floor. Dad stands at 388 px, Mom at 368 px, Boy at 249 px and Girl at 235 px.');
 lineup.layers.push({input:await cut(master,box(450,8,473,139)),left:156,top:98});
 lineup.layers.push({input:await cut(master,box(311,147,612,258)),left:17,top:237});
 lineup.label('Original family',22,531,19,true);
 for(const [i,dad] of ['Dad A','Dad B'].entries()){
  const x=646+635*i;
  for(const [name,offset,height] of [[dad,74,388],['Boy B',221,249],['Girl B',355,235],['Mom B',529,368]]){
   await lineup.place(figures[name],x+offset,488,height);
   lineup.label(name,x+offset-26,531,17,true);
  }
 }
 await lineup.save('family-lineup');

 const faces=new Sheet(1476,653,'Face and paint','Comparable head heights above. Below, compare the master’s olive jacket and silhouette with the two complete Dad paintings.');
 const crops=[['Master Dad',master,box(797,11,115,107)],['Dad A','originals/A.png',box(282,24,422,390)],
 ['Dad B','originals/B.png',box(292,31,403,386)],['Mom B',momOriginal,box(243,60,553,405)],
 ['Boy B',boy,box(164,26,662,598)],['Girl B',girl,box(163,108,707,537)]];
 for(const [i,[name,file,rect]] of crops.entries()){
  const cx=126+i*244;
  await faces.place(await cut(file,rect),cx,264,174);faces.label(name,cx-32,289,16,true);
 }
 const masterDad=await cut(master,box(781,12,144,388));
 for(const [name,src,x] of [['Master Dad',masterDad,126],['Dad A',figures['Dad A'],370],['Dad B',figures['Dad B'],614]]){
  await faces.place(src,x,620,307);faces.label(name,x-30,640,15,true);}
 for(const [name,file,x] of [['A','originals/A.png',970],['B','originals/B.png',1290]]){
  await faces.place(await cut(file,box(259,412,482,475)),x,594,240);
  faces.label('Dad '+name+' · jacket and shirt',x-82,630,15,true);
 }
 await faces.save('face-and-paint');

 const views=[
  {file:'desktop',title:'Desktop',zoom:1.03,w:548,h:322,centres:[65,192,308,452]},
  {file:'phone-portrait',title:'Phone portrait',zoom:0.88,w:390,h:280,centres:[49,136,226,330]},
  {file:'landscape-dialogue',title:'Landscape with dialogue',zoom:0.66,w:400,h:218,centres:[51,145,236,338]}
 ];
 for(const {file,title,zoom,w,h,centres} of views){
  const child=Math.round(200*zoom), adult=Math.round(290*zoom);
  const sheet=new Sheet(2*w+50,h+158,title+' · bedroom','Same floor and app scale in both panels. Adults '+adult+' px, children '+child+' px. View at 100%.');
  const bg=await sharp(room).resize(w,h,{fit:'cover',position:'centre'}).png().toBuffer();
  for(const [i,dad] of ['Dad A','Dad B'].entries()){
   const x=16+i*(w+18);
   sheet.layers.push({input:bg,left:x,top:86});
   for(const [j,name] of [dad,'Boy B','Girl B','Mom B'].entries())
    await sheet.place(figures[name],x+centres[j],86+h-9,j===0||j===3?adult:child);
   sheet.label(dad+'    /    Boy B    /    Girl B    /    Mom B',x,86+h+29,16,true);
  }
  await sheet.save(file);
 }
 const test=new Sheet(1000,335,'Dad’s standing height','At the smallest camera zoom, Mom is 191 px. Each column compares Dad and Mom on a shared floor.');
 for(const [i,[dad,h]] of [['Dad A',191],['Dad A',202],['Dad B',191],['Dad B',202]].entries()){
  const x=24+i*245;
  await test.place(figures[dad],x+58,289,h);
  await test.place(figures['Mom B'],x+164,289,191);
  test.label(dad+' '+h+' px   /   Mom 191 px',x,318,15,true);
 }
 await test.save('adult-height');
 fs.writeFileSync('evidence/measurements.json',JSON.stringify(measure,null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1});
