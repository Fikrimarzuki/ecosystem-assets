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
const boys = {};
// Estimate the key colour from the left margin. The upper bound limits the
// operation to pale cyan, retaining the deeper blue paint on the garment.
async function isolate(id,chin) {
  const {data,info} = await sharp('originals/'+id+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});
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
  measure[id]={canvas:[width,height],keyRGB:key,bounds:rect,standingRowSpan:bottom-top,chinRowEstimate:chin,headHeight:chin-top,headsTall:(bottom-top)/(chin-top)};
  boys[id]=await cut(full,rect);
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
 await isolate('A',596);await isolate('B',618);
 const mother=await cut(mom,box(192,64,635,1446));
 const boyRef=await cut(master,box(312,149,138,250));
 const lineup=new Sheet(1200,540,'Family scale','Original master at left. Both alternatives share the master Boy’s 249 px standing height and the same floor as the selected Mom.');
 // Use adjoining native crops to exclude lettering above the master Boy.
 lineup.layers.push({input:await cut(master,box(450,8,473,139)),left:156,top:83});
 lineup.layers.push({input:await cut(master,box(311,147,612,258)),left:17,top:222});
 await lineup.place(boys.A,725,474,249);await lineup.place(boys.B,875,474,249);await lineup.place(mother,1062,474,368);
 for(const [t,x] of [['Original family master',38],['Boy A',701],['Boy B',851],['Selected Mom B',1005]])lineup.label(t,x,515,17,true);
 await lineup.save('family-lineup');
 const det=new Sheet(1200,410,'Face and paint','Crown to chin at comparable scale. The original master detail is enlarged from a small raster.');
 const portraits=[[await cut(master,box(328,147,122,121)),154,'Master Boy'],[await cut('originals/A.png',box(193,33,623,569)),425,'Boy A'],[await cut('originals/B.png',box(164,26,662,598)),716,'Boy B'],[await cut('../m1.2a-full-body-mom/selected/B.png',box(242,60,553,405)),1028,'Selected Mom B']];
 for(const [src,cx,label] of portraits){await det.place(src,cx,340,218);det.label(label,cx-53,380,17,true);}
 await det.save('face-and-paint');
 const game=new Sheet(990,480,'Standing size in the bedroom','One sheet pixel per nominal CSS pixel. From left to right within each scene: Boy A, Boy B, selected Mom.');
 const stages=[['Desktop',206,299],['Phone portrait',176,255],['Landscape with dialogue',132,191]];
 for(const [i,[title,bh,mh]] of stages.entries()){const x=12+i*326;
  const input=await sharp(room).resize(316,318,{fit:'cover',position:'centre'}).png().toBuffer();
  game.layers.push({input,left:x,top:86});
  for(const [src,cx,h] of [[boys.A,49,bh],[boys.B,147,bh],[mother,253,mh]])await game.place(src,x+cx,396,h);
  game.label(title,x,432,17,true);game.label('Boy '+bh+' px    /    Mom '+mh+' px',x,455);}
 await game.save('gameplay-bedroom');
 const small=new Sheet(840,308,'Boy at measured placeholder heights','Original master, A and B in each group. Open at 100% for a one-to-one view.');
 for(const [i,h] of [173,147,110].entries()){const x=8+i*278;
   for(const [src,cx] of [[boyRef,47],[boys.A,143],[boys.B,230]])await small.place(src,x+cx,259,h);
   small.label(['Desktop','Phone portrait','Landscape with dialogue'][i]+' · '+h+' px',x+8,289,15,true);}
 await small.save('gameplay-identity');
 fs.writeFileSync('evidence/measurements.json',JSON.stringify(measure,null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1});
