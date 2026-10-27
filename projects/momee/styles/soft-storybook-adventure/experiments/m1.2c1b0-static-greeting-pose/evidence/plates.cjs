// Static native-space composition. Draw/mapping below are the C1a sampler.
const path=require('node:path'), fs=require('node:fs'),{PNG}=require('pngjs');
process.chdir(path.join(__dirname,'..'));
const ca='../m1.2c1a-arm-preparation/', b0='../m1.2b0-full-body-layer-preparation/';
const data=require(path.resolve(ca+'evidence/measurements.json'));
const sharp=require('node:module').createRequire(require.resolve(path.resolve('../../../../../../../app-momee/apps/web/node_modules/next/package.json')))('sharp');
const read=f=>PNG.sync.read(fs.readFileSync(f));
const write=(p,f)=>fs.writeFileSync(f,PNG.sync.write(p));
const blank=(w=1024,h=1576)=>new PNG({width:w,height:h});
const index=(im,x,y)=>4*(im.width*y+x);
function crop(im,x,y,w,h){const o=blank(w,h);PNG.bitblt(im,o,x,y,w,h,0,0);return o;}
const source=read(b0+'composite.png');
const body=crop(source,0,0,1024,1576);
const parts={};
for(const [id,m] of Object.entries(data.parts))if(m.file) parts[id]={...m,tile:read(ca+m.file)};
parts.shirt={...data.parts.shirt,tile:read(b0+'layers/blouse.png')};
for(const id of ['upper','lower','hand','contact','shirt']){
  const {tile,left,top}=parts[id];
  for(let y=0;y<tile.height;y++)for(let x=0;x<tile.width;x++)if(tile.data[index(tile,x,y)+3]){
    const j=index(body,x+left,y+top);body.data.fill(0,j,j+4);
  }
}
function over(out,j,r,g,b,a) {
  if (a<=0) return;
  const d=out.data;
  if (a>=255) {d[j]=r;d[j+1]=g;d[j+2]=b;d[j+3]=255;return;}
  const keep=d[j+3]*(1-a/255), sum=a+keep;
  d[j]=Math.round((r*a+d[j]*keep)/sum);
  d[j+1]=Math.round((g*a+d[j+1]*keep)/sum);
  d[j+2]=Math.round((b*a+d[j+2]*keep)/sum);
  d[j+3]=Math.round(sum);
}
// A single native-to-sheet affine per cutout, inverse sampled at pixel centres.
function mapping(operations) {
  function point(x,y) {
    for (const [[a,b],deg] of operations) {
      const t=deg*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
      [x,y]=[a+(x-a)*c-(y-b)*s,b+(x-a)*s+(y-b)*c];
    }
    return [x,y];
  }
  return point;
}
function draw(out,part,ops=[]) {
  const {tile,left,top}=part;
  if (!ops.some(op=>op[1])) {
    for(let y=0;y<tile.height;y++) for(let x=0;x<tile.width;x++){
      const i=index(tile,x,y), j=index(out,left+x,top+y), d=tile.data;
      if(d[i+3]) over(out,j,d[i],d[i+1],d[i+2],d[i+3]);
    }return;
  }
  const f=mapping(ops), inv=mapping(ops.slice().reverse().map(([p,a])=>[p,-a]));
  const corners=[[-1,-1],[tile.width,-1],[-1,tile.height],[tile.width,tile.height]].map(([x,y])=>f(x+left,y+top));
  const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1]);
  const xmax=Math.min(out.width-1,Math.ceil(Math.max(...xs))),ymax=Math.min(out.height-1,Math.ceil(Math.max(...ys)));
  for(let y=Math.max(0,Math.floor(Math.min(...ys)));y<=ymax;y++) for(let x=Math.max(0,Math.floor(Math.min(...xs)));x<=xmax;x++){
    let [u,v]=inv(x,y);u-=left;v-=top;
    const u0=Math.floor(u),v0=Math.floor(v);
    let a=0,r=0,g=0,b=0;
    for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){
      const xx=u0+dx,yy=v0+dy;if(xx<0||yy<0||xx>=tile.width||yy>=tile.height)continue;
      const i=index(tile,xx,yy),d=tile.data,k=d[i+3]*(1-Math.abs(u-xx))*(1-Math.abs(v-yy));
      a+=k;r+=d[i]*k;g+=d[i+1]*k;b+=d[i+2]*k;
    }
    if(a>=0.5)over(out,index(out,x,y),Math.round(r/a),Math.round(g/a),Math.round(b/a),Math.round(a));
  }
}
const joined=ids=>{
  const im=blank();
  for(const id of ids)draw(im,parts[id]);
  return {tile:crop(im,600,520,180,590),left:600,top:520};
};
const u=joined(['cap','elbow','upper']),hand=joined(['wrist','hand']);
const {anchors}=data;
function arm(angles,justUpper=false){
  const s=[[anchors.shoulder,angles[0]]],e=[[anchors.elbow,angles[1]],...s],w=[[anchors.wrist,angles[2]],...e];
  const out=blank();draw(out,u,s);
  if(!justUpper){draw(out,hand,w);draw(out,parts.lower,e);}
  return out;
}
function smallRelease(){
  const a=data.studies.release, s=[[anchors.shoulder,a[0]]],e=[[anchors.elbow,a[1]],...s],w=[[anchors.wrist,a[2]],...e];
  const frame=crop(body,0,0,1024,1576);
  for(const id of ['hair','side','hip'])draw(frame,parts[id]);
  draw(frame,u,s);draw(frame,parts.shirt);draw(frame,hand,w);draw(frame,parts.lower,e);
  return frame;
}
function assemble(limb){
  const frame=crop(body,0,0,1024,1576);
  for(const id of ['hair','side','hip'])draw(frame,parts[id]);
  draw(frame,{tile:limb,left:0,top:0});draw(frame,parts.shirt);
  return frame;
}
const pose=[-26,-119,-19];
if(require.main===module){
  const guide=crop(arm(pose),510,302,512,512);
  sharp(PNG.sync.write(guide)).resize(1024,1024).png().toFile('evidence/arm-guide.png');
}
module.exports={arm,smallRelease,assemble,pose,source,sharp,PNG,blank,read,write,crop,draw,index,over};
