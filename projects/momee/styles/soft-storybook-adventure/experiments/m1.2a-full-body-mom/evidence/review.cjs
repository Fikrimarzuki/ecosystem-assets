const fs = require('node:fs');
const path = require('node:path');
const {createRequire} = require('node:module');
const study = path.resolve(__dirname,'..');
process.chdir(study);
const sharp = createRequire(require.resolve(path.resolve('../../../../../../../app-momee/apps/web/node_modules/next/package.json')))('sharp');
const master = '../../references/momee-soft-storybook-master-reference-v1.png';
const old = '../m1.1i-b-facial-animation/b0/neutral/composite.png';
const original = '../m1.1h-b-distinct-painted-character-generation/originals/H2-02.png';
const paper = '#faf6ef', ink = '#45362e', sub = '#746456';
const family = [['Boy',312,450,149,398],['Girl',452,600,163,398],['Mom',600,782,30,398],['Dad',784,920,12,400]];
const figures = {};
const results = {method:'Native pixels. Figure bounds are measured from review colour mattes (alpha >= 128). Chin and waistband rows are visual estimates, approximately ±3 px. Heights use last sole row minus crown row.'};
const landmarks = {A:{chin:373,waist:656},B:{chin:459,waist:815}};
function box(x,y,w,h){return {left:x,top:y,width:w,height:h};}
async function crop(input,x,y,w,h){return sharp(input).extract(box(x,y,w,h)).png().toBuffer();}
async function scaled(input,h){return sharp(input).resize({height:Math.round(h)}).png().toBuffer();}
function svg(text){return Buffer.from(text);}
class Sheet {
  constructor(w,h,title,caption){
    this.w=w;this.h=h;this.parts=[];this.type=[];
    this.label('MOMEE    /    CHARACTER DEVELOPMENT',28,32,13,'start',true);
    this.label('M1.2A',w-28,32,13,'end',true);
    this.label(title,28,82,37,'start',false,true);
    this.label(caption,29,113,16);
  }
  label(str,x,y,size,anchor='start',strong=false,serif=false){
    const escaped=str.replaceAll('&','&amp;').replaceAll('<','&lt;');
    this.type.push(`<text x="${x}" y="${y}" font-family="${serif?'Georgia':'Helvetica Neue,Arial,sans-serif'}" font-size="${size}" font-weight="${strong?650:400}" text-anchor="${anchor}" fill="${strong||serif?ink:sub}">${escaped}</text>`);
  }
  line(x,y,x2,y2){this.type.push(`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="#c8bbaa" stroke-dasharray="4 5"/>`);}
  async put(buf,cx,top){const m=await sharp(buf).metadata();this.parts.push({input:buf,left:Math.round(cx-m.width/2),top:Math.round(top)});}
  async save(file){
    const overlay=svg(`<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}">${this.type.join('')}</svg>`);
    await sharp({create:{width:this.w,height:this.h,channels:3,background:paper}}).composite([...this.parts,{input:overlay}]).png().toFile('review/'+file);
  }
}
async function matte(key){
  const {data,info}=await sharp('originals/'+key+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const sil=Buffer.from(data);
  let x0=info.width,y0=info.height,x1=0,y1=0;
  for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){
    const k=(y*info.width+x)*4;
    const a=Math.min(255,Math.max(0,Math.round((50-(data[k+2]-data[k]))*255/36)));
    data[k+3]=sil[k+3]=a;
    sil[k]=65;sil[k+1]=55;sil[k+2]=48;
    if(a>=128){x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);}
  }
  const raw={width:info.width,height:info.height,channels:4};
  const color=await sharp(data,{raw}).png().toBuffer();
  const shape=await sharp(sil,{raw}).png().toBuffer();
  const l=landmarks[key],height=y1-y0,head=l.chin-y0;
  figures[key]={color,shape,x0,x1,y0,y1,height,head};
  results[key]={native:[info.width,info.height],inclusiveBounds:[x0,y0,x1,y1],...l,height,head,headsTall:height/head,waistShare:(l.waist-y0)/height,clearMarginLTRB:[x0,y0,info.width-1-x1,info.height-1-y1]};
}
async function figure(key,height,sil=false){
  const f=figures[key];
  return scaled(await crop(sil?f.shape:f.color,f.x0,f.y0,f.x1-f.x0+1,f.y1-f.y0+1),height);
}
async function main(){
  for(const k of ['A','B'])await matte(k);
  // Add blue margin below the lower sole. All existing RGB samples keep their coordinates.
  await sharp('originals/B.png').extend({bottom:40,top:0,left:0,right:0,extendWith:'copy'}).png().toFile('selected/B.png');
  const lead=new Sheet(1340,626,'Family scale','Master figures share their original scale. Each standing candidate is displayed at the master Mom’s estimated height.');
  const floor=540;
  for(const [i,[name,x0,x1,top,sole]] of family.entries()){
    const x=[110,278,454,635][i];
    const pic=await crop(master,x0,top-4,x1-x0,sole-top+10);
    await lead.put(pic,x,floor-(sole-top)-4);
    lead.label(name+' · master',x,574,17,'middle',true);
    lead.label('≈ '+(sole-top)+' px',x,599,14,'middle');
  }
  const b=figures.B;
  const eqHead=368/b.height*b.head;
  await lead.put(await scaled(old,1402*eqHead/648),811,floor-368-15*eqHead/648);
  lead.label('H2-02 · bust',811,574,17,'middle',true);
  lead.label('Head matched to B',811,599,14,'middle');
  for(const [k,x] of [['A',1020],['B',1220]]){
    await lead.put(await figure(k,368),x,floor-368);
    lead.label('Candidate '+k,x,574,17,'middle',true);
    lead.label('368 px display',x,599,14,'middle');
  }
  await lead.save('family-scale.png');
  const identity=new Sheet(1220,700,'Face and hair','Crown to chin aligned at 230 px. Compare the fringe, eye spacing, long waves and collar at the same head size.');
  for(const [name,x,buf,head,top,center] of [
    ['H2-02 original',206,original,648,15,560],['Candidate A',610,'originals/A.png',figures.A.head,figures.A.y0,505],
    ['Candidate B',1014,'originals/B.png',b.head,b.y0,510]]){
    const w=Math.round(392*head/230),h=Math.round(480*head/230);
    const panel=await crop(buf,Math.round(center-w/2),Math.max(0,top-7),w,h);
    await identity.put(await scaled(panel,480),x,148);
    identity.label(name,x,666,22,'middle',true);
  }
  await identity.save('identity.png');
  const gameplay=new Sheet(1030,582,'Gameplay sizes','Static camera-size study at 100% view. Each pair shows A on the left and B on the right.');
  for(const [i,[size,view]] of [[299,'Desktop · 1.03×'],[255,'Phone portrait · 0.88×'],[191,'Dialogue landscape · 0.66×']].entries()){
    const cx=[180,522,850][i];for(const [k,dx] of [['A',-73],['B',73]])await gameplay.put(await figure(k,size),cx+dx,473-size);
    gameplay.label(view,cx,518,19,'middle',true);gameplay.label(size+' px standing',cx,546,15,'middle');
  }
  await gameplay.save('gameplay.png');
  const shape=new Sheet(1320,780,'Pose, silhouette and clothing','Contours share a standing height. Detail pairs show A above B, with the same anatomical regions in each column.');
  for(const [k,x] of [['A',150],['B',408]]){
    await shape.put(await figure(k,510,true),x,168);
    shape.label('Candidate '+k,x,730,20,'middle',true);
  }
  const boxes={A:[[405,390,201,303],[301,758,100,205],[325,1338,351,138]],B:[[390,475,248,385],[230,901,112,222],[245,1360,490,160]]};
  for(const [row,k] of ['A','B'].entries()){
    for(const [i,rect] of boxes[k].entries()){
      const tile=await sharp(await crop('originals/'+k+'.png',...rect)).resize(215,227,{fit:'contain',background:paper}).png().toBuffer();
      await shape.put(tile,[655,906,1154][i],167+row*269);
    }
    shape.label(k,544,185+row*269,16,'end',true);
  }
  for(const [i,label] of ['Collar and waist','Cuff and hand','Trouser hems and shoes'].entries())shape.label(label,[655,906,1154][i],730,17,'middle',true);
  await shape.save('silhouette-and-details.png');
  const plate=await sharp('evidence/B-placement.png').removeAlpha().raw().toBuffer();
  const cand=await sharp('originals/B.png').removeAlpha().raw().toBuffer();
  results.B_registration={};
  for(const [name,x,y,w,h] of [['leftEye',400,284,86,86],['rightEye',554,286,86,85],['mouth',480,387,76,36],['nose',501,354,42,32],['brow',566,241,74,44]]){
    let best;
    for(let dy=-6;dy<=6;dy++)for(let dx=-6;dx<=6;dx++){
      let err=0,exact=0;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
        const a=(j*1024+i)*3,c=((j+dy)*1024+i+dx)*3;
        let pixel=0;for(let ch=0;ch<3;ch++)pixel+=Math.abs(plate[a+ch]-cand[c+ch]);
        err+=pixel;if(!pixel)exact++;
      }
      if(!best||err<best.err)best={err,dx,dy,exact};
    }
    results.B_registration[name]={plateXYWH:[x,y,w,h],candidateOffset:[best.dx,best.dy],meanAbsoluteChannelError:best.err/(3*w*h),exactRGBPercent:100*best.exact/(w*h)};
  }
  fs.writeFileSync('evidence/measurements.json',JSON.stringify(results,null,2)+'\n');
}
main().catch(e=>{console.error(e);process.exitCode=1});
