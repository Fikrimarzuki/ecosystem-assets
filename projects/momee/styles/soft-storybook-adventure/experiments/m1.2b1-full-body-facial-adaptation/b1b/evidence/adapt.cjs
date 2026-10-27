const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {createRequire}=require('node:module');
const assert=require('node:assert/strict');
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve('../../../../../../../..');
const sharp=createRequire(require.resolve(path.join(root,'app-momee/apps/web/node_modules/next/package.json')))('sharp');
const {PNG}=require(path.join(root,'ecosystem-assets/node_modules/pngjs'));
const neutral='../../m1.2b0-full-body-layer-preparation/composite.png',selected='../../m1.2a-full-body-mom/selected/B.png',blink='../b1a/blink.png';
const old='../../m1.1i-b-facial-animation';
const B=PNG.sync.read(fs.readFileSync(neutral));
const {width:W,height:H}=B, roi={left:479,top:378,width:83,height:57};
const {left:X,top:Y,width:w,height:h}=roi;
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const read=f=>PNG.sync.read(fs.readFileSync(f));
const index=(x,y)=>(y*W+x)*4;
const clip=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clip(v);return v*v*(3-2*v);};
function localPNG(file,buf){fs.writeFileSync(file,PNG.sync.write({width:w,height:h,data:buf}));}
async function maskFile(file,buf){await sharp(buf,{raw:{width:w,height:h,channels:1}}).greyscale().png().toFile(file);}
async function adapt(kind){
  assert(['small','wide'].includes(kind));
  const prefix='mouth-'+kind,source=old+'/b1/candidates/'+prefix+'.png',mask=old+'/b0/masks/'+prefix+'.png';
  const lineage=JSON.parse(fs.readFileSync('../../m1.2b0-full-body-layer-preparation/evidence/verification.json')).sources;
  const prev=require('../../b1a/evidence/provenance.json');
  const sources={};
  for(const [file,expected] of [[source,lineage[source.slice(3)]],[mask,lineage[mask.slice(3)]],[selected,lineage[selected.slice(3)]],[neutral,prev.inputs[neutral]],[blink,prev.files.blink]]){
    sources[file]=hash(file);assert.equal(sources[file],expected);
  }
  const mapped=async(file,grey)=>{
    const r=sharp(file).resize(684,855,{fit:'fill',kernel:grey?'linear':'lanczos3'}).extract({left:X-170,top:Y-55,width:w,height:h});
    return grey?r.greyscale().raw().toBuffer():r.ensureAlpha().raw().toBuffer();
  };
  const E=await mapped(source,false),M=await mapped(mask,true),R=B.data;
  const out=Buffer.from(R), auth=Uint8Array.from(M,x=>x?255:0), ink=new Uint8Array(w*h),heal=new Uint8Array(w*h);
  const patch=Buffer.alloc(w*h*4),core=new Uint8Array(w*h),oldInk=new Uint8Array(w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const p=j*w+i,k=index(X+i,Y+j);
    if(!M[p])continue;
    core[p]=E[4*p+1]<152?1:0;
    oldInk[p]=R[k+1]<164?1:0;
  }
  function dist(bits,i,j,rad){
    let best=rad+1;
    for(let y=Math.max(0,j-rad);y<=Math.min(h-1,j+rad);y++)for(let x=Math.max(0,i-rad);x<=Math.min(w-1,i+rad);x++){
      if(bits[y*w+x])best=Math.min(best,Math.hypot(i-x,j-y));
    }
    return best;
  }
  // Continuously sample skin 27 px below the old smile. Match its local mean
  // to intact B skin beside the mouth using a Gaussian-weighted residual.
  const anchors=[];
  for(let y=385;y<=422;y++)for(let x=484;x<=552;x++){
    const p=(y-Y)*w+x-X,k=index(x,y),t=index(x,y+27);
    if(dist(oldInk,x-X,y-Y,4)<=4||R[k+1]<183||R[t+1]<181||R[k+1]>205||R[t+1]>205)continue;
    anchors.push([x,y,...[0,1,2].map(c=>R[k+c]-R[t+c])]);
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const p=j*w+i,x=X+i,y=Y+j,k=index(x,y);
    if(!M[p])continue;
    const repair=smooth((3.65-dist(oldInk,i,j,4))/2.2);
    // Only import RGB in the brushstroke and its antialiased perimeter.
    const pigment=dist(core,i,j,2)<=1.5?smooth((191-E[p*4+1]-3)/25):0;
    heal[p]=Math.round(repair*255);ink[p]=Math.round(pigment*255);
    if(!repair&&!pigment)continue;
    const delta=[0,0,0];let total=0;
    for(const [sx,sy,r,g,b] of anchors){const ds=(sx-x)**2+(sy-y)**2;if(ds>1100)continue;
      const weight=Math.exp(-ds/155);total+=weight;delta[0]+=weight*r;delta[1]+=weight*g;delta[2]+=weight*b;}
    const t=index(x,y+27);
    for(let c=0;c<3;c++){
      const skin=R[t+c]+delta[c]/total;
      const repaired=R[k+c]+repair*(skin-R[k+c]);
      out[k+c]=Math.max(0,Math.min(255,Math.round(repaired+pigment*(E[4*p+c]-repaired))));
      patch[4*p+c]=out[k+c];
    }
    patch[4*p+3]=255;
  }
  const filename=prefix+'.png';
  fs.writeFileSync(filename,PNG.sync.write({width:W,height:H,data:out}));
  localPNG('local/'+kind+'-patch.png',patch);
  await maskFile('local/'+kind+'-permitted.png',M);
  await maskFile('local/'+kind+'-smile-repair.png',heal);
  await maskFile('local/'+kind+'-pigment.png',ink);
  const saved=read(filename),savedPatch=read('local/'+kind+'-patch.png'),A=read(selected),eye=read(blink);
  const stats={changed:0,outside:0,alpha:0,transparentEdges:0,blinkOverlap:0,patchMismatch:0,uncoveredSmileDark:0,formerSmileTested:0};
  const steps=[[],[]],fine=[[],[],[]],shape=[],donorShape=[],pigments=[],tongue=[];
  const lum=(a,k)=>.213*a[k]+.715*a[k+1]+.072*a[k+2];
  const grain=(buf,k)=>lum(buf,k)-(lum(buf,k-4)+lum(buf,k-W*4))/2;
  let meanDelta=[0,0,0],nDelta=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const k=index(x,y),inside=x>=X&&y>=Y&&x<X+w&&y<Y+h,p=(y-Y)*w+x-X, permitted=inside&&auth[p];
    const different=[0,1,2].some(c=>R[k+c]!==saved.data[k+c]);
    if(different){stats.changed++;if(!permitted)stats.outside++;if(R[k+3]<255)stats.transparentEdges++;
      if([0,1,2].some(c=>eye.data[k+c]!==R[k+c]))stats.blinkOverlap++;}
    if(R[k+3]!==saved.data[k+3])stats.alpha++;
    if(inside&&[0,1,2].some(c=>(savedPatch.data[4*p+3]?savedPatch.data[4*p+c]:R[k+c])!==saved.data[k+c]))stats.patchMismatch++;
    if(!permitted)continue;
    assert(R.subarray(k,k+3).equals(A.data.subarray(k,k+3)));
    if(saved.data[k+1]<150)shape.push([x,y]);
    if(E[p*4+1]<150)donorShape.push([x,y]);
    if(E[p*4+1]<110&&E[p*4]<205)pigments.push([...saved.data.subarray(k,k+3)]);
    if(core[p]&&E[4*p]>211&&E[4*p+1]>93&&ink[p]===255)tongue.push([...saved.data.subarray(k,k+3)]);
    if(oldInk[p]&&!ink[p]){stats.formerSmileTested++;if(saved.data[k+1]<172)stats.uncoveredSmileDark++;}
    if(heal[p]===255&&!ink[p]&&heal[p-1]===255&&!ink[p-1]&&heal[p-w]===255&&!ink[p-w]){
      const t=index(x,y+27);fine[0].push(grain(saved.data,k));fine[1].push(grain(R,t));
      for(let c=0;c<3;c++)meanDelta[c]+=saved.data[k+c]-R[t+c];nDelta++;
    }
    for(const [nx,ny] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]])if(!auth[(ny-Y)*w+nx-X]){
      for(const [a,buf] of [R,saved.data].entries())steps[a].push(Math.max(...[0,1,2].map(c=>Math.abs(buf[k+c]-buf[index(nx,ny)+c]))));
    }
  }
  for(let y=417;y<434;y++)for(let x=493;x<544;x++)fine[2].push(grain(R,index(x,y)));
  const descriptor=s=>{
    const xs=s.map(q=>q[0]),ys=s.map(q=>q[1]);const box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
    return {box,boxCentre:[(box[0]+box[2])/2,(box[1]+box[3])/2],area:s.length};
  };
  const rank=(a,p)=>a.sort((a,b)=>a-b)[Math.floor((a.length-1)*p)];
  const summary={sources,outputSHA256:hash(filename),roi,map:{size:[684,855],offset:[170,55]},skinSampleOffset:[0,27],stats,
    adapted:descriptor(shape),donor:descriptor(donorShape),seamP95:steps.map(a=>rank(a,.95)),seamMax:steps.map(a=>Math.max(...a)),
    skinFineRMS_adapted_sample_nearby:fine.map(a=>Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length)),repairWitnessSamples:nDelta,meanSkinAdjustment:meanDelta.map(x=>x/nDelta),
    medianDarkPigment:[0,1,2].map(c=>rank(pigments.map(a=>a[c]),.5)),medianLighterPigment:tongue.length?[0,1,2].map(c=>rank(tongue.map(a=>a[c]),.5)):null};
  for(const n of ['outside','alpha','transparentEdges','blinkOverlap','patchMismatch','uncoveredSmileDark'])assert.equal(stats[n],0,n);
  const cols=[],labels=[];
  for(const [i,f] of [neutral,filename].entries()){
    cols.push({input:await sharp(f).extract({left:467,top:364,width:105,height:86}).resize(315,258,{kernel:'nearest'}).png().toBuffer(),left:12+i*332,top:74});
    labels.push([i?'Adapted '+kind:'B neutral',12+i*332,60]);
  }
  for(const [i,height] of [299,255,191].entries()){
    const width=Math.round(637*height/1446);
    for(const [j,f] of [neutral,filename].entries()){
      cols.push({input:await sharp(f).extract({left:191,top:64,width:637,height:1446}).resize(width,height,{fit:'fill'}).png().toBuffer(),left:Math.round([143,409,596][i]+(j-.5)*[137,110,84][i]-width/2),top:654-height});
    }
    labels.push([height+' px',[115,378,567][i],682]);
  }
  const overlay=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="685" height="700"><g fill="#46382e" font-family="Helvetica,Arial" font-size="15"><text x="12" y="28" font-size="21">Mouth paint at 3× and complete standing pairs</text>'+labels.map(([t,x,y])=>'<text x="'+x+'" y="'+y+'">'+t+'</text>').join('')+'</g></svg>');
  await sharp({create:{width:685,height:700,channels:3,background:'#faf6ef'}}).composite([...cols,{input:overlay,left:0,top:0}]).png().toFile('review/'+kind+'-inspection.png');
  fs.writeFileSync('evidence/'+kind+'.json',JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify(summary));
}
adapt(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1;});
