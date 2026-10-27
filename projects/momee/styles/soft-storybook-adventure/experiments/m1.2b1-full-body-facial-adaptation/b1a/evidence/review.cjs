const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createRequire}=require('node:module');
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve('../../../../../../../..');
const sharp=createRequire(require.resolve(path.join(root,'app-momee/apps/web/node_modules/next/package.json')))('sharp');
const {PNG}=require(path.join(root,'ecosystem-assets/node_modules/pngjs'));
const neutral='../../m1.2b0-full-body-layer-preparation/composite.png';
const selected='../../m1.2a-full-body-mom/selected/B.png';
const donor='../../m1.1i-b-facial-animation/b1/candidates/blink.png';
const {roi,textureSourceOffsets}=require('./provenance.json');
const {left:X,top:Y,width:w,height:h}=roi;
const read=f=>PNG.sync.read(fs.readFileSync(f));
const crop=(f,x,y,width,height)=>sharp(f).extract({left:x,top:y,width,height}).png().toBuffer();
const size=(buf,width,height,nearest=false)=>sharp(buf).resize(width,height,{fit:'fill',kernel:nearest?'nearest':'lanczos3'}).png().toBuffer();
const rect=(w,h,bg)=>sharp({create:{width:w,height:h,channels:3,background:bg}});
const paper='#faf6ef',ink='#42372e';
async function sheet(width,height,items,labels){
  const type=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${labels.map(([s,x,y,sz])=>`<text x="${x}" y="${y}" font-family="Helvetica Neue,Arial,sans-serif" font-size="${sz}" fill="${ink}">${s}</text>`).join('')}</svg>`);
  return rect(width,height,paper).composite([...items,{input:type,left:0,top:0}]).png().toBuffer();
}
const quant=(a,p)=>[...a].sort((a,b)=>a-b)[Math.floor((a.length-1)*p)];
const rms=a=>Math.sqrt(a.reduce((sum,x)=>sum+x*x,0)/a.length);
(async()=>{
  const B=read(neutral),C=read('blink.png'),original=read(selected),W=B.width;
  const D=await sharp(donor).resize(684,855,{fit:'fill'}).png().toBuffer();
  const ref=PNG.sync.read(D).data,allowed=read('local/authorized.png'),lid=read('local/lid-weight.png'),patch=read('local/final-patch.png');
  let changed=0,outside=0,alphaChanges=0,edgeChanges=0,sourceMismatch=0,rebuildMismatch=0;
  const delta=Buffer.alloc(w*h*4),marks=[[],[],[],[]],edges=[[],[]],grain=[[],[],[]];
  const residual={oldWhite:0,oldIrisOrLash:0,nonSkinAfter:0};
  const k=(x,y)=>(y*W+x)*4;
  const changedAt=(x,y)=>{const i=k(x,y);return [0,1,2].some(c=>B.data[i+c]!==C.data[i+c]);};
  const high=(arr,i,stride)=>{const L=i=>.213*arr[i]+.715*arr[i+1]+.072*arr[i+2];return L(i)-(L(i-4)+L(i-4*stride))/2;};
  for(let y=0;y<B.height;y++)for(let x=0;x<W;x++){
    const q=k(x,y),i=(y-Y)*w+x-X,inR=x>=X&&y>=Y&&x<X+w&&y<Y+h;
    const permit=inR&&allowed.data[i*4]>0;
    const diff=Math.max(...[0,1,2].map(c=>Math.abs(B.data[q+c]-C.data[q+c])));
    if(diff){changed++;if(!permit)outside++;if(B.data[q+3]<255)edgeChanges++;}
    if(B.data[q+3]!==C.data[q+3])alphaChanges++;
    if(permit && [0,1,2].some(c=>B.data[q+c]!==original.data[q+c]))sourceMismatch++;
    if(!inR)continue;
    const l=lid.data[i*4],side=x<520?0:1,m=((y-55)*684+x-170)*4;
    if([0,1,2].some(c=>C.data[q+c]!== (patch.data[4*i+3]?patch.data[i*4+c]:B.data[q+c])))rebuildMismatch++;
    delta.set([Math.min(255,3*diff),Math.min(255,3*diff),Math.min(255,3*diff),255],i*4);
    if(permit && y>=317&&y<=342){
      if(C.data[q+1]<125)marks[side].push([x,y]);
      if(ref[m+1]<125)marks[2+side].push([x,y]);
    }
    if(!permit)continue;
    if(!l && y>=295 && (B.data[q+1]>216 || B.data[q]<195)){
      if(B.data[q+1]>216)residual.oldWhite++;else residual.oldIrisOrLash++;
      if(C.data[q]<220 || C.data[q+1]>215)residual.nonSkinAfter++;
    }
    const [dx,dy]=textureSourceOffsets[side];
    if(!l && i>w && lid.data[(i-1)*4]===0 && lid.data[(i-w)*4]===0 && B.data[q]<195
       && B.data[q-4]<195 && B.data[q-W*4]<195){
      grain[0].push(high(C.data,q,W));grain[1].push(high(B.data,k(x+dx,y+dy),W));
    }
    for(const [nx,ny] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
      if(!allowed.data[4*((ny-Y)*w+nx-X)])for(const [n,buf] of [B.data,C.data].entries()){
        edges[n].push(Math.max(...[0,1,2].map(c=>Math.abs(buf[q+c]-buf[k(nx,ny)+c]))));
      }
    }
  }
  // Independent nearby flat skin at the bridge, between the two original eyes.
  for(let y=298;y<351;y++)for(let x=494;x<=542;x++)grain[2].push(high(B.data,k(x,y),W));
  for(const a of [outside,alphaChanges,edgeChanges,sourceMismatch,rebuildMismatch,residual.nonSkinAfter])assert.equal(a,0);
  const features=marks.map(points=>({pixels:points.length,centre:[0,1].map(c=>points.reduce((s,p)=>s+p[c],0)/points.length),bounds:[Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))]}));
  const baseMask=await sharp('../../m1.1i-b-facial-animation/b0/masks/blink.png').resize(684,855,{fit:'fill',kernel:'linear'}).greyscale().raw().toBuffer();
  let priorMaskChanged=0,creaseOnlyChanged=0;
  const localZone=Buffer.alloc(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x,bq=k(X+x,Y+y);
    const m=baseMask[(Y+y-55)*684+X+x-170],has=allowed.data[i*4]>0;
    if(changedAt(X+x,Y+y)){if(m)priorMaskChanged++;else creaseOnlyChanged++;}
    for(let c=0;c<3;c++){const tint=m?[40,123,160]:[156,68,122];localZone[4*i+c]=Math.round(has?B.data[bq+c]*.62+tint[c]*.38:B.data[bq+c]);}
    localZone[4*i+3]=255;
  }
  fs.writeFileSync('review/edit-region.png',PNG.sync.write({width:w,height:h,data:localZone}));
  const report={priorMaskChanged,creaseOnlyChanged,canvas:[W,B.height],changed,outside,alphaChanges,edgeChanges,sourceMismatch,rebuildMismatch,residual,featuresOrder:['adapted left','adapted right','mapped donor left','mapped donor right'],features,
    boundary:{pairs:edges[0].length,neutralP95:quant(edges[0],.95),blinkP95:quant(edges[1],.95),neutralMax:Math.max(...edges[0]),blinkMax:Math.max(...edges[1])},
    skinFineLuminance:{adapted:rms(grain[0]),sourceTexture:rms(grain[1]),untouchedBridge:rms(grain[2]),sameCoordinatePairs:grain[0].length}};
  const diff=PNG.sync.write({width:w,height:h,data:delta});fs.writeFileSync('review/difference.png',diff);
  const refs=[[selected,345,165],['blink.png',345,165],[D,175,110]];
  const faceTiles=[];for(const [i,[f,x,y]] of refs.entries())faceTiles.push({input:await crop(f,x,y,333,319),left:16+i*347,top:89});
  fs.writeFileSync('review/faces.png',await sheet(1059,432,faceTiles,[['Facial identity at full-body native scale',16,35,25],...['Candidate B · original','Candidate B · blink','H2-02 · registered blink'].map((s,i)=>[s,16+i*347,71,17])]));
  const eyeTiles=[];for(const [i,[f,x,y]] of [[neutral,385,268],['blink.png',385,268],[D,215,213]].entries()){
    eyeTiles.push({input:await size(await crop(f,x,y,265,101),530,202,true),left:172,top:52+i*214});
  }
  fs.writeFileSync('review/eyelids.png',await sheet(732,701,eyeTiles,[['Eyelid paint and surrounding skin · 2× native pixels',15,32,23],...['B neutral','Adapted blink','H2-02 donor'].map((s,i)=>[s,15,148+i*214,18])]));
  const big=[],states=[];
  for(const [idx,f] of [neutral,'blink.png'].entries()){
    const body=await crop(f,191,64,637,1446);
    const views=[];
    for(const [i,height] of [299,255,191].entries()){
      const width=Math.round(637*height/1446),image=await size(body,width,height);
      big.push({input:image,left:Math.round([159,470,766][i]+(idx?1:-1)*72-width/2),top:381-height});
      views.push({input:image,left:Math.round([116,322,532][i]-width/2),top:353-height});
    }
    states.push(await sheet(650,405,views,[['H2-02 Mom · full-body blink',20,34,23],['299 px',90,382,16],['255 px',295,382,16],['191 px',506,382,16]]));
  }
  fs.writeFileSync('review/gameplay.png',await sheet(940,451,big,[['Standing gameplay sizes',17,33,26],['Each pair shows neutral and blink. View at 100%.',17,61,15],['299 px · desktop',91,424,18],['255 px · portrait',402,424,18],['191 px · dialogue',707,424,18]]));
  const pixels=await Promise.all(states.map(f=>sharp(f).removeAlpha().raw().toBuffer()));
  await sharp(Buffer.concat([pixels[0],pixels[1],pixels[0]]),{raw:{width:650,height:1215,channels:3,pageHeight:405}}).webp({lossless:true,loop:0,delay:[850,115,2535],effort:4}).toFile('review/blink-preview.webp');
  const movie=sharp('review/blink-preview.webp',{animated:true}),meta=await movie.metadata();
  const decoded=await movie.removeAlpha().raw().toBuffer();
  assert.equal(meta.pages,3);assert.deepEqual(meta.delay,[850,115,2535]);
  [0,1,0].forEach((state,i)=>assert(decoded.subarray(i*pixels[0].length,(i+1)*pixels[0].length).equals(pixels[state])));
  report.temporalGameplay=[];
  for(const [i,height] of [299,255,191].entries()){
    const width=Math.round(637*height/1446),left=Math.round([116,322,532][i]-width/2),top=353-height;
    const bounds=[[403,293,484,363],[556,282,636,364]].map(([a,b,c,d])=>[Math.floor(left+(a-191)*width/637)-3,Math.floor(top+(b-64)*height/1446)-3,Math.ceil(left+(c-191)*width/637)+3,Math.ceil(top+(d-64)*height/1446)+3]);
    let changed=0,outsideEyeWindows=0;
    for(let y=0;y<405;y++)for(let x=[0,219,427][i];x<[219,427,650][i];x++){
      const j=(y*650+x)*3;
      if([0,1,2].every(c=>decoded[j+c]===decoded[pixels[0].length+j+c]))continue;
      changed++;if(!bounds.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d))outsideEyeWindows++;
    }
    assert(changed>0);assert.equal(outsideEyeWindows,0);
    report.temporalGameplay.push({height,changed,outsideEyeWindows});
  }
  report.preview={pages:meta.pages,delayMs:meta.delay,encodedFramePixelsIdentical:true};
  fs.writeFileSync('evidence/verification.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
})().catch(e=>{console.error(e);process.exitCode=1;});
