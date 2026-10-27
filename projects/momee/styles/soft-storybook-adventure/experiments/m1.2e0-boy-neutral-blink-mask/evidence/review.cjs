const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {PNG}=require('pngjs');
const root=path.resolve(__dirname,'../../../../../../..');
const sharp=require('node:module').createRequire(require.resolve(path.resolve(root,'../app-momee/apps/web/node_modules/next/package.json')))('sharp');
process.chdir(path.resolve(__dirname,'..'));
const meta=require('./registration.json');
const family='../m1.2d3-family-visual-checkpoint';
const reg=JSON.parse(fs.readFileSync(family+'/selection.json'));
const original=path.join(root,meta.canonical.path), neutral='neutral/registered.png';
const room=path.join(root,reg.references.bedroom.path);
const masks=['left','right'].map(id=>PNG.sync.read(fs.readFileSync('masks/'+id+'.png')).data);
const colors=[[0,136,160],[179,48,138]];
const png=PNG.sync.read(fs.readFileSync(neutral));
const {width,height}=png;
function closedBoundary(bits,i,level){
  return bits[i]>=level && [i-4,i+4,i-width*4,i+width*4].some(p=>bits[p]<level);
}
function overlay(which,outline=false){
  const dst=Buffer.from(png.data);
  for(let i=0;i<dst.length;i+=4)for(const k of which){
    const value=masks[k][i];
    if(!value)continue;
    let color=colors[k], opacity=.65*value/255;
    if(outline){
      if(closedBoundary(masks[k],i,1))opacity=1;
      else if(closedBoundary(masks[k],i,255)){color=[255,245,112];opacity=1;}
      else opacity=.07*value/255;
    }
    for(let c=0;c<3;c++)dst[i+c]=Math.round(dst[i+c]*(1-opacity)+color[c]*opacity);
  }
  return PNG.sync.write({width,height,data:dst});
}
const box=(left,top,width,height)=>({left,top,width,height});
const crop=reg.characters.Boy.bounds;
const columns=['Source¹','Registered','Anatomical left','Anatomical right','Combined'];
const title=(s,x,y,size,weight='normal')=>'<text x="'+x+'" y="'+y+'" font-family="Helvetica,Arial,sans-serif" font-size="'+size+'" font-weight="'+weight+'" fill="#43382e">'+s+'</text>';
async function sheet(w,h,layers,text,file){
  const type=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+text.join('')+'</svg>');
  await sharp({create:{width:w,height:h,channels:3,background:'#f9f3e9'}}).composite([...layers,{input:type}]).png().toFile('review/'+file+'.png');
}
const region=async(src,r,scale=1)=>sharp(src).extract(r).resize(r.width*scale,r.height*scale).png().toBuffer();
(async()=>{
  const tinted=[overlay([0]),overlay([1]),overlay([0,1])],limits=overlay([0,1],true);
  const face=box(278,278,489,350);
  const layers=[];
  for(const [i,src] of [original,limits].entries()) layers.push({input:await region(src,face),left:16+i*502,top:73});
  const faceText=[title('Native face and edit limits',16,27,21,'bold'),title('Original Boy B · 1×',16,59,15),title('Outer support in teal / plum · full-strength edge in yellow',518,59,15)];
  for(const [i,id] of ['right','left'].entries()){
    const r=id==='right'?box(372,376,125,138):box(580,351,125,138);
    for(const [j,src] of [original,limits].entries())layers.push({input:await region(src,r,2),left:16+i*502+j*250,top:463});
    faceText.push(title('Anatomical '+id+' · original and boundaries at 2×',16+i*502,450,15,'bold'));
  }
  await sheet(1023,757,layers,faceText,'native-boundaries');
  // Compare unmodified source RGB displayed through the published D3 key
  // (D3 B buffers are independently derived from the canonical PNG with Sharp).
  const {data:reference,info}=await sharp(original).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const key=reg.characters.Boy.skyKeyRGB;
  for(let i=0;i<reference.length;i+=4){
    const a=Math.min(1,Math.max(0,(Math.hypot(...key.map((k,c)=>reference[i+c]-k))-14)/34));
    reference[i+3]=Math.round(255*a);
    if(a>0&&a<1)for(let c=0;c<3;c++)reference[i+c]=Math.min(255,Math.max(0,Math.round((reference[i+c]-(1-a)*key[c])/a)));
  }
  const srcRef=await sharp(reference,{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer();
  const srcList=[srcRef,neutral,...tinted];
  const placement=JSON.parse(fs.readFileSync(family+'/review/placements.json'));
  const diagnostics={};
  for(const [id,h] of [['desktop',206],['phone-portrait',176],['landscape-dialogue',132]]){
    const sprites=[];
    for(const src of srcList)sprites.push(await sharp(src).extract(crop).resize({height:h}).png().toBuffer());
    const raw=async p=>sharp(p).ensureAlpha().raw().toBuffer();
    const n=await raw(sprites[1]),s=await raw(sprites[0]);assert(s.equals(n));
    const sw=n.length/(4*h);
    const col=156,row=h+19,w=102+5*col,hh=90+3*row+35;
    const parts=[],text=[title('Boy B · '+h+' px standing',12,26,20,'bold'),title('Teal = anatomical left (viewer right)     ·     Plum = anatomical right (viewer left)',12,49,14)];
    columns.forEach((v,k)=>text.push(title(v,108+k*col,78,14,'bold')));
    const bgRoom=await sharp(room).resize(col,row,{fit:'cover',position:'centre'}).png().toBuffer();
    for(const [j,bg] of ['Cream','Charcoal','Bedroom'].entries()){
      const top=89+j*row;
      text.push(title(bg,9,top+row/2,14,'bold'));
      const backing=bg==='Bedroom'?bgRoom:await sharp({create:{width:col,height:row,channels:3,background:bg==='Cream'?'#faf5eb':'#343137'}}).png().toBuffer();
      for(const [k,sprite] of sprites.entries()){
        const x=100+k*col;
        parts.push({input:backing,left:x,top},{input:sprite,left:x+Math.round((col-sw)/2),top:top+row-h-7});
      }
    }
    text.push(title('¹ Canonical original on the D3 review matte. All five columns share the same native crop and sole line.',12,hh-9,13));
    await sheet(w,hh,parts,text,id);
    const panel=placement[id],p=panel.placements.Boy,r=box(p.left,p.top,p.width,p.height);
    const bg=await sharp(room).resize(panel.canvas[0],panel.canvas[1]-58,{fit:'cover',position:'centre'}).png().toBuffer();
    const expected=await sharp(bg).extract({...r,top:r.top-58}).composite([{input:sprites[1]}]).removeAlpha().raw().toBuffer();
    const prior=await sharp(family+'/review/'+id+'.png').extract(r).removeAlpha().raw().toBuffer();
    assert(expected.equals(prior),'D3 reference mismatch at '+h);
    const eyeChecks=[];
    for(const [j,eye] of ['left','right'].entries()){
      const after=await raw(sprites[j+2]);
      const diff=[];
      for(let i=0;i<n.length;i+=4) if(n[i]!==after[i]||n[i+1]!==after[i+1]||n[i+2]!==after[i+2])diff.push(i/4);
      const xs=diff.map(p=>p%sw),ys=diff.map(p=>Math.floor(p/sw));
      const changedBounds=[Math.min(...xs),Math.min(...ys),Math.max(...xs)+1,Math.max(...ys)+1];
      const pt=meta.eyes[eye].highlightCentre;
      const xy=[(pt[0]+.5-crop.left)*sw/crop.width,(pt[1]+.5-crop.top)*h/crop.height];
      const idx=4*(Math.floor(xy[1])*sw+Math.floor(xy[0]));
      assert(Math.max(...[0,1,2].map(c=>Math.abs(n[idx+c]-after[idx+c])))>30);
      eyeChecks.push({eye,mappedHighlight:xy,changedBounds,visibleChangeAtMappedHighlight:true});
    }
    diagnostics[id]={standingHeight:h,width:sw,sourceVsRegisteredDifferingRGBA:0,registeredVsD3BedroomDifferingRGB:0,eyeChecks};
  }
  fs.writeFileSync('evidence/display-checks.json',JSON.stringify(diagnostics,null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1});
