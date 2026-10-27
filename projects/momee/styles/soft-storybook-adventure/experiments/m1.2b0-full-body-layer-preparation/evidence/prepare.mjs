import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
const dir=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
process.chdir(dir);
const workspace=path.resolve('../../../../../../..');
const app=path.join(workspace,'app-momee');
const tool=name=>import(pathToFileURL(path.join(app,'scripts/assets',name)));
const {readPng,writePng,blank}=await tool('png.mjs');
const {keyImage}=await tool('key.mjs');
const req=createRequire(import.meta.url);
const sharp=createRequire(req.resolve(path.join(app,'apps/web/node_modules/next/package.json')))('sharp');
const sha=data=>createHash('sha256').update(data).digest('hex');
const hashFile=file=>sha(fs.readFileSync(file));
const prev='../m1.2a-full-body-mom';
const old='../m1.1i-b-facial-animation';
const base=prev+'/selected/B.png';
const prov=JSON.parse(fs.readFileSync(prev+'/provenance.json'));
const b1=JSON.parse(fs.readFileSync(old+'/b1/provenance.json'));
const sources={};
function check(file,expected){
  const hash=hashFile(file);
  if(hash!==expected)throw Error('Input changed: '+file);
  sources[file]=hash;
}
check(base,prov.selection.sha256);
check(path.join(old,'b1',b1.source),b1.source_sha256);
check(old+'/b0/neutral/composite.png',b1.neutral_sha256);
for(const g of b1.generations){
  check(path.join(old,'b1',g.candidate),g.candidate_sha256);
  check(path.join(old,'b1',g.mask),g.mask_sha256);
}
const src=readPng(base);
const {width:W,height:H}=src,N=W*H;
const sum=[0,0,0];let count=0;
for(let y=0;y<H;y++)for(const x of [0,20,W-21,W-1]){
  for(let c=0;c<3;c++)sum[c]+=src.data[4*(y*W+x)+c];count++;
}
const background=sum.map(s=>Math.round(s/count));
const opts={background,tolerance:24,band:3,maxResidual:48,minSpeck:0};
const keyed=keyImage(src,opts);
const img=keyed.image;
// The border flood cannot enter the enclosed sky slivers between thumb and fingers.
// Expose each pocket to a temporary crop edge, using overlapping windows so the
// retained result is at least three source pixels away from the artificial seam.
let pocketChanges=0;
for(const [left,right] of [[277,304],[700,735]]){
  for(const [top,bottom,keepTop,keepBottom] of [[1016,1052,1018,1046],[1040,1080,1046,1077]]){
    const tile=blank(right-left,bottom-top);
    for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
      const i=(y*W+x)*4;tile.data.set(src.data.subarray(i,i+4),((y-top)*tile.width+x-left)*4);
    }
    const local=keyImage(tile,opts).image;
    for(let y=keepTop;y<keepBottom;y++)for(let x=left+3;x<right-3;x++){
      const i=(y*W+x)*4,j=((y-top)*tile.width+x-left)*4;
      if(local.data[j+3]<img.data[i+3]){
        img.data.set(local.data.subarray(j,j+4),i);pocketChanges++;
      }
    }
  }
}
let blue=0,opaqueChanged=0,partial=0,opaque=0,clear=0;
const blueBoxes={};
for(let i=0;i<N;i++){
  const k=i*4,a=img.data[k+3];
  if(a===0){clear++;continue;}
  if(a===255){opaque++;if([0,1,2].some(c=>src.data[k+c]!==img.data[k+c]))opaqueChanged++;}
  else partial++;
  if(a>=128 && img.data[k+2]-img.data[k]>22){
    blue++;const x=i%W,y=Math.floor(i/W),b=Math.floor(x/50)+','+Math.floor(y/50);blueBoxes[b]=(blueBoxes[b]||0)+1;
  }
}
console.log({background,blue,blueBoxes,opaqueChanged,partial,opaque,clear});
writePng('transparent.png',img);
const bgStats={opts,pocketChanges,keyStats:keyed.stats,bluePixelsOver22:blue,opaqueChanged,partial,opaque,clear};
// One neutral owner per visible sample; both sides are named from the viewer's perspective.
const names=['hair','head-neck','blouse','sleeve-L','sleeve-R','hand-L','hand-R','waistband','leg-L','leg-R','shoe-L','shoe-R'];
const faceAlpha=['03-head-face','04-eyes-open','05-mouth-neutral'].map(n=>readPng(old+'/b0/neutral/'+n+'.png').data);
function interp(a,v){
  for(let i=1;i<a.length;i++)if(v<=a[i][0]){
    const [s,p]=a[i-1],[e,q]=a[i];
    return p+(q-p)*Math.max(0,(v-s)/(e-s));
  }
  return a.at(-1)[1];
}
const leftEdge=[[480,463],[494,448],[512,429],[538,367],[550,344],[580,327],[625,315],[690,304],[755,292],[771,284],[781,165]];
const rightEdge=[[480,555],[494,570],[512,584],[538,660],[551,680],[580,691],[625,700],[702,715],[751,723],[767,733],[781,850]];
const leftSeam=[[530,364],[550,355],[579,356],[634,375],[681,387],[747,396],[779,393],[794,391],[809,404],[837,402],[864,382],[902,361],[956,341],[1106,320]];
const rightSeam=[[530,655],[551,665],[587,656],[630,652],[679,649],[733,634],[753,630],[780,638],[802,635],[812,624],[841,627],[882,646],[940,668],[1106,683]];
const beltTop=[[398,807],[426,813],[481,818],[539,820],[595,816],[632,808]];
const beltBottom=[[397,839],[430,849],[487,858],[539,860],[601,852],[636,844]];
const shoeL=[[292,1412],[320,1416],[349,1414],[377,1423],[397,1431],[416,1437],[439,1433]];
const shoeR=[[539,1433],[557,1436],[579,1435],[605,1425],[636,1417],[665,1413],[686,1414]];
const cuffL=[[252,964],[268,966],[286,969],[306,976],[314,976]];
const cuffR=[[695,976],[709,975],[737,967],[755,964]];
const fly=[[840,516],[898,518],[955,515],[990,510],[1030,505],[1150,505],[1410,485]];
function owner(x,y){
  if(y<465){
    const u=Math.floor((x-170)*1122/684),v=Math.floor((y-55)*1402/855);
    if(u>=0&&u<1122&&v>=0&&v<1402&&faceAlpha.some(a=>a[(v*1122+u)*4+3]>=128))return 1;
  }
  if(y>=445&&y<572){
    const l=interp([[445,473],[482,473],[500,470],[519,482],[548,507],[572,523]],y);
    const r=interp([[445,551],[480,550],[507,554],[533,543],[572,523]],y);
    if(x>=l&&x<=r)return 1;
  }
  if(y<481||x<interp(leftEdge,y)&&y<781||x>interp(rightEdge,y)&&y<781)return 0;
  if(y<1106){
    const left=x<interp(leftSeam,y),right=x>interp(rightSeam,y);
    if(left||right){
      if(y<interp(left?cuffL:cuffR,x))return left?3:4;
      return left?5:6;
    }
  }
  if(y<interp(beltTop,x))return 2;
  if(y<interp(beltBottom,x))return 7;
  const left=x<interp(fly,y);
  if(y>=interp(left?shoeL:shoeR,x))return left?10:11;
  return left?8:9;
}
const labels=new Uint8Array(N).fill(255);
for(let i=0;i<N;i++)if(img.data[i*4+3])labels[i]=owner(i%W,Math.floor(i/W));
// Relax the sketched ownership boundaries within an 8 px band using painted RGB gradients.
// Fixed interior seeds propagate into the band at a cost proportional to local colour change.
const near=new Uint8Array(N).fill(255);
let front=[];
for(let i=W;i<N-W;i++)if(labels[i]!==255 && [-1,1,-W,W].some(d=>labels[i+d]!==255 && labels[i+d]!==labels[i])){near[i]=0;front.push(i);}
for(let r=1;r<=8;r++){
  const next=[];for(const i of front)for(const d of [-1,1,-W,W]){
    const j=i+d;if(labels[j]!==255&&near[j]===255){near[j]=r;next.push(j);}
  }
  front=next;
}
const costs=new Uint32Array(N).fill(0xffffffff),queue=[];
for(const i of front){costs[i]=0;(queue[0]??=[]).push(i);}
for(let cost=0;cost<queue.length;cost++){
  for(const i of queue[cost]||[]){
    if(cost!==costs[i])continue;
    for(const d of [-1,1,-W,W]){
      const j=i+d;if(near[j]>=8)continue;
      let delta=0;for(let c=0;c<3;c++)delta=Math.max(delta,Math.abs(src.data[i*4+c]-src.data[j*4+c]));
      const price=cost+5+delta*2;
      if(price>=costs[j])continue;
      costs[j]=price;labels[j]=labels[i];(queue[price]??=[]).push(j);
    }
  }
}
const parts=[];
for(let id=0;id<names.length;id++){
  let x0=W,y0=H,x1=-1,y1=-1,pixels=0;
  for(let i=0;i<N;i++)if(labels[i]===id){
    const x=i%W,y=Math.floor(i/W);x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);pixels++;
  }
  const tile=blank(x1-x0+1,y1-y0+1);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const i=y*W+x;if(labels[i]!==id)continue;
    tile.data.set(img.data.subarray(i*4,i*4+4),((y-y0)*tile.width+x-x0)*4);
  }
  const file='layers/'+names[id]+'.png';writePng(file,tile);
  parts.push({name:names[id],file,xy:[x0,y0],size:[tile.width,tile.height],pixels,sha256:hashFile(file)});
}
// Independently decode the saved patches. Test occupancy as well as neutral pixel identity.
const occ=new Uint8Array(N),comp=blank(W,H);
for(const part of parts){
  const raster=readPng(part.file),[ox,oy]=part.xy;
  for(let i=0;i<raster.width*raster.height;i++){
    if(!raster.data[i*4+3])continue;
    const j=(oy+Math.floor(i/raster.width))*W+ox+i%raster.width;
    occ[j]++;comp.data.set(raster.data.subarray(i*4,i*4+4),j*4);
  }
}
writePng('composite.png',comp);
const disk=readPng('transparent.png'),rec=readPng('composite.png'),diff=blank(W,H);
const counts={different:0,channels:[0,0,0,0],max:0,missing:0,duplicate:0,extra:0};
for(let i=0;i<N;i++){
  if(disk.data[i*4+3]&&!occ[i])counts.missing++;
  if(!disk.data[i*4+3]&&occ[i])counts.extra++;
  if(occ[i]>1)counts.duplicate++;
  let m=0;for(let c=0;c<4;c++){
    const v=Math.abs(rec.data[i*4+c]-disk.data[i*4+c]);if(v)counts.channels[c]++;m=Math.max(m,v);
  }
  if(m)counts.different++;counts.max=Math.max(counts.max,m);diff.data.set([m,m,m,255],i*4);
}
writePng('review/difference.png',diff);
if(counts.different||counts.missing||counts.duplicate||counts.extra)throw Error('Neutral verification failed');
const meta={canvas:[W,H],coordinateSystem:'Top-left origin, integer native pixels; L/R are viewer-left/right.',sources,bgStats,parts,counts,rgbaSHA256:sha(rec.data)};
fs.writeFileSync('evidence/verification.json',JSON.stringify(meta,null,2)+'\n');
console.log(parts.map(p=>[p.name,p.xy,p.size,p.pixels]));
