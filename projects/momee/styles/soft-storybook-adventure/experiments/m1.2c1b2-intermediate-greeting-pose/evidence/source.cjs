const path=require('node:path'),fs=require('node:fs');
const here=path.resolve(__dirname,'..');
const p=require(path.resolve(here,'../m1.2c1b0-static-greeting-pose/evidence/plates.cjs'));
process.chdir(here);
const c1a='../m1.2c1a-arm-preparation/',c1b0='../m1.2c1b0-static-greeting-pose/';
const meta=require(path.resolve(c1a+'evidence/measurements.json'));
const {shoulder,elbow,wrist}=meta.anchors;
const sm=[[shoulder,-16]],em=[[elbow,-62],...sm],wm=[[wrist,-26],...em];
const proximal=p.arm([-16,-62,-26],true);
function project(point,transforms){
  let [x,y]=point;
  for(const [[cx,cy],deg] of transforms){
    const a=deg*Math.PI/180,dx=x-cx,dy=y-cy;
    [x,y]=[cx+dx*Math.cos(a)-dy*Math.sin(a),cy+dx*Math.sin(a)+dy*Math.cos(a)];
  }return [x,y];
}
function part(id){const m=meta.parts[id];return {...m,tile:p.read(c1a+m.file)};}
function guide(){
  const im=p.blank(1152,1576);p.PNG.bitblt(proximal,im,0,0,1024,1576,0,0);
  for(const [id,xf] of [['wrist',wm],['hand',wm],['lower',em]])p.draw(im,part(id),xf);
  return im;
}
if(require.main===module)p.sharp(p.PNG.sync.write(p.crop(guide(),590,427,512,512))).resize(1024,1024).png().toFile('evidence/guide.png');
module.exports={...p,here,c1a,c1b0,meta,proximal,guide,part,sm,em,wm,project,fs,path};
