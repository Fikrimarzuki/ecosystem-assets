const fs=require('node:fs'),path=require('node:path');
const {PNG}=require('pngjs');
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve('../../../../../..');
const sharp=require('node:module').createRequire(require.resolve(path.join(root,'../app-momee/apps/web/node_modules/next/package.json')))('sharp');
const reg=require(path.resolve('../m1.2d3-family-visual-checkpoint/selection.json'));
const meta=require('./registration.json'),dad=reg.characters.Dad;
const source=path.resolve(root,dad.source.path),room=path.resolve(root,reg.references.bedroom.path);
const registered='neutral/registered.png';
const get=f=>PNG.sync.read(fs.readFileSync(f));
const base=get(registered),{width,height}=base;
const colors={left:[0,103,126],right:[115,44,132],mouth:[32,107,62]};
const mask=Object.fromEntries(Object.keys(colors).map(k=>[k,get('masks/'+k+'.png').data]));
function overlay(keys,outline=false){
  const data=Buffer.from(base.data);
  for(const k of keys){
    const m=mask[k],color=colors[k];
    for(let i=0;i<data.length;i+=4){
      if(!m[i])continue;
      const edge=[-width*4,width*4,-4,4].some(d=>!m[i+d]);
      const weight=edge?.98:outline?0:.47*m[i]/255;
      for(let c=0;c<3;c++)data[i+c]=Math.round(data[i+c]*(1-weight)+color[c]*weight);
    }
  }
  return PNG.sync.write({width,height,data});
}
const all=['right','left','mouth'];
const titles=(s,x,y,sz=16)=>'<text x="'+x+'" y="'+y+'" font-family="Helvetica,Arial,sans-serif" font-size="'+sz+'" fill="#44372f">'+s+'</text>';
async function sheet(name,w,h,parts,words){
  const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+words.join('')+'</svg>');
  await sharp({create:{width:w,height:h,channels:3,background:'#faf5eb'}}).composite([...parts,{input:svg}]).png().toFile('review/'+name+'.png');
}
async function cut(src,box,scale=1){
  return sharp(src).extract(box).resize(box.width*scale,box.height*scale,{kernel:'nearest'}).png().toBuffer();
}
(async()=>{
  const crop=dad.bounds,withMasks=overlay(all),edges=overlay(all,true);
  // Include both shoes and the crown at native resolution, with an 8 px margin.
  const full={left:crop.left-8,top:crop.top-8,width:crop.width+16,height:crop.height+16};
  const parts=[],headers=[];
  for(const [j,file] of [source,registered].entries()){
    const x=12+j*(full.width+12);parts.push({input:await cut(file,full),left:x,top:42});
    headers.push(titles(j?'Registered neutral · cream':'Canonical Dad B · original sky',x,27,18));
  }
  await sheet('original-and-registered',2*(full.width+12)+12,full.height+54,parts,headers);
  const face={left:343,top:144,width:316,height:271};
  const variants=[['Neutral',registered],['Anatomical right · viewer left',overlay(['right'])],['Anatomical left · viewer right',overlay(['left'])],['Combined eye supports',overlay(['right','left'])],['Mouth support',overlay(['mouth'])],['All permission boundaries',edges]];
  const panels=[],labels=[];
  for(const [i,[label,file]] of variants.entries()){
    const x=12+(i%3)*379,y=44+Math.floor(i/3)*332;
    panels.push({input:await cut(file,face),left:x,top:y});labels.push(titles(label,x,y-12));
  }
  await sheet('native-face-masks',1149,678,panels,labels);
  const detail=[],txt=[];
  const features=[['Anatomical right eye',{left:425,top:219,width:124,height:119}],['Anatomical left eye',{left:543,top:197,width:112,height:121}],['Mouth and chin',{left:497,top:302,width:116,height:113}]];
  for(const [j,[label,box]] of features.entries()){
    const x=12+j*286;txt.push(titles(label,x,24));
    for(const [k,img] of [registered,edges].entries())detail.push({input:await cut(img,box,2),left:x,top:38+k*256});
  }
  txt.push(titles('2× native · original paint above, outer limits below',12,565,14));
  await sheet('boundaries-2x',855,581,detail,txt);
  const mom=reg.characters.Mom;
  const momSprite=await sharp(path.join(root,mom.reviewDerivative.path)).extract(mom.bounds).resize({height:368}).png().toBuffer();
  const dadSprite=await sharp(registered).extract(crop).resize({height:388}).png().toBuffer();
  await sheet('adult-portrait',400,452,[{input:dadSprite,left:28,top:32},{input:momSprite,left:211,top:52}],
    [titles('Family portrait · common sole baseline',12,23),titles('Dad B · 388 px',37,443),titles('Mom B · 368 px',225,443)]);
  for(const {height:h,width:w} of meta.display){
    const sprites=await Promise.all([registered,withMasks].map(s=>sharp(s).extract(crop).resize(w,h,{fit:'fill'}).png().toBuffer()));
    const cell=145,ph=h+18,p=[],t=[titles('Dad B · '+h+' px standing height',12,24,19)];
    for(const [j,name] of ['Cream','Charcoal','Bedroom'].entries()){
      const x=12+j*(2*cell+10);t.push(titles(name,x,51));
      const ground=name==='Bedroom'?await sharp(room).resize(cell,ph,{fit:'cover'}).png().toBuffer():
        await sharp({create:{width:cell,height:ph,channels:3,background:j?'#343137':'#fffaf2'}}).png().toBuffer();
      for(const [k,sprite] of sprites.entries()){
        const l=x+k*cell;
        const tile=await sharp(ground).composite([{input:sprite,left:Math.round((cell-w)/2),top:9}]).png().toBuffer();
        p.push({input:tile,left:l,top:62});
        t.push(titles(k?'Mask overlay':'Neutral',l+28,ph+84,14));
      }
    }
    await sheet('gameplay-'+h,914,ph+97,p,t);
  }
})().catch(e=>{console.error(e);process.exitCode=1});
