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
async function isolate(id,file,crown,chin) {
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
  measure[id]={canvas:[width,height],keyRGB:key,bounds:rect,standingRowSpan:bottom-top,chinRowEstimate:chin,hairCrownRowEstimate:crown,hairCrownToChin:chin-crown,headsTallExcludingBow:(bottom-crown)/(chin-crown),headsTallIncludingBow:(bottom-top)/(chin-top)};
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
 const boyFile='../m1.2d0-first-child-shape-first-gouache/originals/B.png';
 const momFile='../m1.2a-full-body-mom/selected/B.png';
 await isolate('Girl A','originals/A.png',65,585);
 await isolate('Girl B','originals/B.png',137,637);
 await isolate('Boy B',boyFile,31,618);
 const mother=await cut(mom,box(192,64,635,1446));
 const lineup=new Sheet(1350,542,'Girl in the family lineup','The original family shares its native scale. Each Girl candidate stands at 235 px, beside Boy B at 249 px and Mom B at 368 px.');
 lineup.layers.push({input:await cut(master,box(450,8,473,139)),left:156,top:83});
 lineup.layers.push({input:await cut(master,box(311,147,612,258)),left:17,top:222});
 const cast=[['Girl A',730,235],['Girl B',887,235],['Boy B',1036,249],['Mom B',1217,368]];
 for(const [label,cx,h] of cast){await lineup.place(figures[label]||mother,cx,473,h);lineup.label(label,cx-22,512,17,true);}
 lineup.label('Family master',24,512,17,true);
 await lineup.save('family-lineup');
 const portraits=[
  ['Master Girl',master,box(471,161,130,109)],
  ['Girl A','originals/A.png',box(175,49,711,544)],
  ['Girl B','originals/B.png',box(163,108,707,537)],
  ['Boy B',boyFile,box(164,26,662,598)],
  ['Mom B',momFile,box(242,60,553,405)]
 ];
 const faces=new Sheet(1470,610,'Face, paint and silhouette','Upper row compares the bow, fringe, eyes and cheeks. Lower row shows the master Girl and both candidates at 232 px.');
 for(const [i,[label,src,rect]] of portraits.entries()){
  const cx=151+i*290;
  await faces.place(await cut(src,rect),cx,297,202);faces.label(label,cx-31,322,16,true);
 }
 await faces.place(await cut(master,box(449,163,167,236)),151,578,232);
 await faces.place(figures['Girl A'],441,578,232);
 await faces.place(figures['Girl B'],731,578,232);
 // Same region type at comparable detail size, preserving each painting's aspect ratio.
 for(const [file,rect,cx,label] of [
 ['originals/A.png',box(391,593,277,258),1017,'Girl A · bib'],
 ['originals/B.png',box(422,647,249,233),1307,'Girl B · bib']]){
  await faces.place(await cut(file,rect),cx,563,173);faces.label(label,cx-41,591,15,true);
 }
 await faces.save('face-and-paint');
 const game=new Sheet(1212,840,'Family at gameplay size','Girl, Boy B and Mom B stand on one floor in each panel. Open at 100% for one image pixel per nominal CSS pixel.');
 const views=[['Desktop',1.03],['Phone portrait',0.88],['Landscape with dialogue',0.66]];
 const bedroom=await sharp(room).resize(386,314,{fit:'cover',position:'centre'}).png().toBuffer();
 for(const [i,[title,zoom]] of views.entries()){
  const child=Math.round(200*zoom),adult=Math.round(290*zoom),x=16+i*401;
  game.label(title,x,99,18,true);game.label('Children '+child+' px    /    Mom '+adult+' px',x,122);
  for(const [j,id] of ['Girl A','Girl B'].entries()){
   const y=134+j*347;game.layers.push({input:bedroom,left:x,top:y});
   for(const [src,cx,h] of [[figures[id],70,child],[figures['Boy B'],193,child],[mother,309,adult]])
    await game.place(src,x+cx,y+307,h);
   game.label(id+'    /    Boy B    /    Mom B',x,y+335,15,true);
  }
 }
 await game.save('bedroom-gameplay');
 fs.writeFileSync('evidence/measurements.json',JSON.stringify(measure,null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1});
