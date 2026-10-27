const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {PNG}=require('pngjs');
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve('../../../../../..');
const sharp=require('node:module').createRequire(require.resolve(path.resolve(root,'../app-momee/apps/web/node_modules/next/package.json')))('sharp');
const reg=require('../..'+'/m1.2d3-family-visual-checkpoint/selection.json');
const source=path.join(root,reg.characters.Boy.source.path);
const room=path.join(root,reg.references.bedroom.path);
const e0='../m1.2e0-boy-neutral-blink-mask/';
const neutral=e0+'neutral/registered.png',closed='registered-closed.png';
const flat='closed-eye.png',meta=JSON.parse(fs.readFileSync(e0+'evidence/registration.json'));
const read=f=>PNG.sync.read(fs.readFileSync(f));
const a=read(neutral),b=read(closed),s=read(source),f=read(flat);
const masks=Object.fromEntries(['combined','left','right'].map(k=>[k,read(e0+'masks/'+k+'.png').data]));
const {width:w,height:h}=a;
for(const img of [s,b,f])assert(img.width===w&&img.height===h);
const report={canvas:[w,h],rgbaPixelsCompared:w*h,changed:0,outsideMask:0,alphaChanges:0,
  sourceSkyOutsideMask:0,candidatePairRGBMismatchInMask:0,perEye:{},display:{}};
const overlay=Buffer.from(b.data);
const ix=(x,y)=>4*(y*w+x);
const changedAt=k=>a.data[k]!==b.data[k]||a.data[k+1]!==b.data[k+1]||a.data[k+2]!==b.data[k+2];
for(let k=0;k<a.data.length;k+=4){
  const changed=changedAt(k);
  report.changed+=Number(changed);
  if(a.data[k+3]!==b.data[k+3])report.alphaChanges++;
  if(masks.combined[k]===0){
    if(changed)report.outsideMask++;
    if(!s.data.subarray(k,k+4).equals(f.data.subarray(k,k+4)))report.sourceSkyOutsideMask++;
  }else if(!b.data.subarray(k,k+3).equals(f.data.subarray(k,k+3)))report.candidatePairRGBMismatchInMask++;
  assert.equal(Math.max(masks.left[k],masks.right[k]),masks.combined[k]);
  if(!masks.combined[k])continue;
  const edge=[-4,4,-4*w,4*w].some(d=>!masks.combined[k+d]);
  const color=edge?[21,108,130]:[198,50,83];
  const weight=edge?1:changed?.46:0;
  for(let c=0;c<3;c++)overlay[k+c]=Math.round(overlay[k+c]*(1-weight)+weight*color[c]);
}
assert.equal(report.outsideMask+report.alphaChanges+report.sourceSkyOutsideMask+report.candidatePairRGBMismatchInMask,0);
function quantile(list,p){return list.sort((a,b)=>a-b)[Math.floor((list.length-1)*p)];}
for(const [eye,other] of Object.entries(meta.eyes)){
  let changed=0,n=0,sx=0,sy=0,minX=w,maxX=0,minY=h,maxY=0;
  const boundary=[[],[]],grain=[];
  let formerWhite=0,brightResidue=0;
  const [l,t,r,bt]=other.support.rect;
  for(let y=t;y<bt;y++)for(let x=l;x<r;x++){
    const k=ix(x,y);if(!masks[eye][k])continue;
    if(changedAt(k))changed++;
    if(b.data[k]<180 && b.data[k+1]<116){
      n++;sx+=x;sy+=y;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
    }
    if(masks[eye][k]===255&&a.data[k+1]>215&&a.data[k+2]>180){
      formerWhite++;if(b.data[k+1]>215&&b.data[k+2]>180)brightResidue++;
    }
    if(masks[eye][k]===255 && a.data[k+1]<130 && b.data[k+1]>185 && [-4,4,-4*w,4*w].every(d=>b.data[k+d+1]>185)){
      grain.push(b.data[k+1]-[-4,4,-4*w,4*w].reduce((sum,d)=>sum+b.data[k+d+1],0)/4);
    }
    for(const d of [-4,4,-4*w,4*w])if(!masks[eye][k+d]){
      for(const [j,img] of [a,b].entries())boundary[j].push(Math.max(...[0,1,2].map(c=>Math.abs(img.data[k+c]-img.data[k+d+c]))));
    }
  }
  report.perEye[eye]={changed,closedDarkPaintPixels:n,darkPaintCentre:[sx/n,sy/n],darkPaintBoundsInclusive:[minX,minY,maxX,maxY],formerWhite,brightResidue,skinFineGreenRMS:Math.sqrt(grain.reduce((z,x)=>z+x*x,0)/grain.length),boundaryPairs:boundary[0].length,boundaryStepP95:boundary.map(v=>quantile(v,.95))};
}
const [u,v]=[report.perEye.right.darkPaintCentre,report.perEye.left.darkPaintCentre];
report.closedCentreLineDegrees=Math.atan2(v[1]-u[1],v[0]-u[0])*180/Math.PI;
const lowRims=[[379,472,491,503],[590,453,695,476]];
report.lowerRimProbes=[];
for(const [l,t,r,bt] of lowRims)for(let y=t;y<=bt;y++)for(let x=l;x<=r;x++){
  const k=ix(x,y);
  if(b.data[k]<218||b.data[k+1]<157)report.lowerRimProbes.push({x,y,mask:masks.combined[k],unchanged:!changedAt(k)});
}
const overlayPNG=PNG.sync.write({width:w,height:h,data:overlay});
const box=(left,top,width,height)=>({left,top,width,height});
const cut=(src,rect,z=1)=>sharp(src).extract(rect).resize(rect.width*z,rect.height*z).png().toBuffer();
const text=(label,x,y,sz,bold)=>'<text x="'+x+'" y="'+y+'" font-size="'+sz+'" font-family="Helvetica,Arial,sans-serif" fill="#40342e" font-weight="'+(bold?'bold':'normal')+'">'+label+'</text>';
async function sheet(name,width,height,parts,labels){
  parts.push({input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'">'+labels.join('')+'</svg>')});
  await sharp({create:{width,height,channels:3,background:'#faf5eb'}}).composite(parts).png().toFile('review/'+name+'.png');
}
(async()=>{
  const face=box(278,278,489,350);
  await sheet('native',1022,436,[{input:await cut(source,face),left:16,top:68},{input:await cut(flat,face),left:517,top:68}],
    [text('Boy B · native face',16,26,21,true),text('Original neutral',16,56,16),text('Closed eyes',517,56,16)]);
  const parts=[],labels=[text('Eyelids, fringe and cheek junctions · 2× native',14,27,20,true)];
  const crops=[box(371,376,124,134),box(581,353,124,134)];
  for(const [j,rect] of crops.entries()){
    const y=71+j*310;
    labels.push(text('Anatomical '+(j?'left':'right'),14,y-11,14,true));
    for(const [col,file] of [source,flat,overlayPNG].entries())
      parts.push({input:await cut(file,rect,2),left:14+col*258,top:y});
  }
  labels.push(text('Neutral',14,677,15,true),text('Closed',272,677,15,true),text('Changed RGB · red   /   mask edge · teal',530,677,12,true));
  await sheet('seams-and-difference',782,694,parts,labels);
  const crop=reg.characters.Boy.bounds;
  for(const [view,standing] of [['desktop',206],['phone-portrait',176],['landscape-dialogue',132]]){
    const imgs=await Promise.all([neutral,closed].map(i=>sharp(i).extract(crop).resize({height:standing}).png().toBuffer()));
    const sprites=imgs.map(p=>PNG.sync.read(p)),sw=sprites[0].width;
    let diff=0,first=[sw,standing],last=[0,0],strong=0;
    for(let i=0;i<sw*standing;i++){
      const p=i*4,delta=Math.max(...[0,1,2].map(c=>Math.abs(sprites[0].data[p+c]-sprites[1].data[p+c])));
      if(!delta)continue;
      diff++;if(delta>=40)strong++;
      const x=i%sw,y=Math.floor(i/sw);first=[Math.min(first[0],x),Math.min(first[1],y)];last=[Math.max(last[0],x),Math.max(last[1],y)];
    }
    report.display[view]={standingHeight:standing,width:sw,changedSpritePixels:diff,atLeast40Levels:strong,changedBoundsInclusive:[...first,...last]};
    const cell=140,ph=standing+20,parts=[],labels=[text('Boy B · '+standing+' px standing',14,27,20,true)];
    for(const [i,bg] of ['Cream','Charcoal','Bedroom'].entries()){
      const x=14+i*(cell*2+10);labels.push(text(bg,x,54,15,true));
      const plate=bg==='Bedroom'?await sharp(room).resize(cell,ph,{fit:'cover'}).png().toBuffer():await sharp({create:{width:cell,height:ph,channels:3,background:bg==='Cream'?'#faf5eb':'#343137'}}).png().toBuffer();
      for(const [j,img] of imgs.entries()){
        const l=x+j*cell;
        parts.push({input:plate,left:l,top:65},{input:img,left:l+Math.round((cell-sw)/2),top:75});
        labels.push(text(j?'Closed':'Neutral',l+cell/2-24,ph+87,14));
      }
    }
    await sheet(view,888,ph+98,parts,labels);
  }
  fs.writeFileSync('evidence/verification.json',JSON.stringify(report,null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1});
