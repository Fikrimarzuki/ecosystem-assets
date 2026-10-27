const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { PNG } = require('pngjs');
process.chdir(path.resolve(__dirname, '..'));
const e0 = '../m1.2e0-boy-neutral-blink-mask/';
const mom = '../m1.2b1-full-body-facial-adaptation/b1a/';
const registry = '../m1.2d3-family-visual-checkpoint/selection.json';
const root = path.resolve('../../../../../..');
const read = file => fs.readFileSync(file);
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const digests = {};
function check(file, expected) {
  const bytes = read(file);
  assert.equal(hash(bytes),expected,file);
  digests[file] = expected;
  return bytes;
}
function fromPacket(dir,file) {
  const row=read(dir+'SHA256SUMS').toString().split('\n').find(line=>line.trim().split(/\s+/)[1]?.replace(/^\.\//,'')===file);
  assert(row,file);return check(dir+file,row.slice(0,64));
}
const selection=JSON.parse(fromPacket('../m1.2d3-family-visual-checkpoint/','selection.json'));
const boy=selection.characters.Boy;
const original=path.relative(process.cwd(),path.join(root,boy.source.path));
const source=PNG.sync.read(check(original,boy.source.sha256));
const neutral=PNG.sync.read(fromPacket(e0,'neutral/registered.png'));
const registration=JSON.parse(fromPacket(e0,'evidence/registration.json'));
assert.equal(registration.canonical.sha256,boy.source.sha256);
const masks=Object.fromEntries(['left','right','combined'].map(k=>[k,PNG.sync.read(fromPacket(e0,'masks/'+k+'.png')).data]));
const donor=PNG.sync.read(fromPacket(mom,'local/donor-lids.png'));
const {width:w,height:h,data:N}=neutral;
const output=Buffer.from(N), sky=Buffer.from(source.data);
const byte=n=>Math.max(0,Math.min(255,Math.round(n)));
const unit=n=>Math.max(0,Math.min(1,n));
const offset=(x,y)=>4*(y*w+x);
const params={
  right:{target:[435,458],nativeDonor:[46.7,53.9],scale:[1.26,.65],degrees:-10,inkSample:[440,409],shift:[100,-34]},
  left:{target:[642,433],nativeDonor:[201.15,53.46],scale:[1.18,.61],degrees:1,inkSample:[636,384],shift:[-102,-11]}
};
// Remove donor skin from the scanned gouache strokes. Only their two different
// opacity profiles are transferred. Pigment comes from Boy's upper lids.
function coverage(x,y){
  if(x<0||y<0||x>=donor.width||y>=donor.height)return 0;
  const i=4*(y*donor.width+x);
  return donor.data[i+3]/255*unit((185-donor.data[i+1])/(185-48));
}
function stroke(x,y,par) {
  const a=par.degrees*Math.PI/180,dx=x-par.target[0],dy=y-par.target[1];
  const u=par.nativeDonor[0]+(dx*Math.cos(a)+dy*Math.sin(a))/par.scale[0];
  const v=par.nativeDonor[1]+(-dx*Math.sin(a)+dy*Math.cos(a))/par.scale[1];
  const i=Math.floor(u),j=Math.floor(v),fx=u-i,fy=v-j;
  return (1-fy)*((1-fx)*coverage(i,j)+fx*coverage(i+1,j))+fy*((1-fx)*coverage(i,j+1)+fx*coverage(i+1,j+1));
}
// Reflect the native bridge sample at its edges. A five-pixel local mean
// separates its fine brush grain from the independent skin-tone fit.
function reflect(x,lo,hi){
  const span=hi-lo;const t=((x-lo)%(2*span)+2*span)%(2*span);
  return lo+(t<=span?t:2*span-t);
}
function grain(x,y,c,par) {
  const tx=reflect(x+par.shift[0],495,582),ty=reflect(y+par.shift[1],407,466);
  let sum=0;
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)sum+=N[offset(tx+i,ty+j)+c];
  return N[offset(tx,ty)+c]-sum/25;
}
for(const [side,par] of Object.entries(params)){
  const [l,t,r,b]=registration.eyes[side].support.rect;
  const samples=[];
  for(let yy=t-22;yy<b+22;yy+=3)for(let xx=l-22;xx<r+22;xx+=3){
    const k=offset(xx,yy);
    if(masks.combined[k]||N[k]<245||N[k+1]<181||N[k+1]>215||N[k+2]<125||N[k+2]>172)continue;
    samples.push([xx,yy,N[k],N[k+1],N[k+2]]);
  }
  const ink=Array.from(N.subarray(offset(...par.inkSample),offset(...par.inkSample)+3));
  const lut=Array.from({length:40001},(_,d)=>1/((48+d)**1.65));
  const rw=r-l+2,rh=b-t+2,field=new Float64Array(rw*rh*3),initial=new Float64Array(field.length);
  const pidx=(x,y)=>((y-t+1)*rw+x-l+1)*3;
  for(let y=t-1;y<=b;y++)for(let x=l-1;x<=r;x++){
    const k=offset(x,y),pi=pidx(x,y);
    if(!masks[side][k] && ![-4,4,-4*w,4*w].some(d=>masks[side][k+d]))continue;
    let weight=0;const fit=[0,0,0];
    for(const s of samples){
      const d=(x-s[0])**2+(y-s[1])**2,wt=lut[d];
      weight+=wt;for(let c=0;c<3;c++)fit[c]+=wt*s[2+c];
    }
    assert(weight>0);
    const inkWeight=stroke(x,y,par);
    const nearby=[[],[],[]];
    if(!masks[side][k]){
      for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
        const q=offset(x+i,y+j);
        if(masks[side][q])continue;
        for(let c=0;c<3;c++)nearby[c].push(N[q+c]);
      }
      for(const channel of nearby)channel.sort((a,b)=>a-b);
    }
    // A very light warm turn on the closed lid follows its own local axis.
    const u=x-par.target[0],v=y-par.target[1]-u*Math.tan(par.degrees*Math.PI/180);
    const wash=Math.exp(-.5*((u/30)**2+((v+10)/9)**2));
    for(let c=0;c<3;c++){
      const base=fit[c]/weight+grain(x,y,c,par)-[.6,3.5,4.3][c]*wash;
      initial[pi+c]=(1-inkWeight)*base+inkWeight*ink[c];
      if(!masks[side][k]){
        // A protected single antialias sample should not create a new halo.
        const close=nearby[c],median=close[Math.floor(close.length/2)];
        const edge=Math.max(median-3,Math.min(median+3,N[k+c]));
        const fringeContact=side==='right' && y<399 && x>433 && x<473;
        const reach=fringeContact?35:5;
        field[pi+c]=Math.max(-reach,Math.min(reach,edge-base));
      }
    }
  }
  // Carry the colour of protected perimeter paint a few pixels inward. This
  // retains the fringe-shadow and cheek transitions where the core meets them.
  for(let pass=0;pass<34;pass++){
    const prev=field.slice();
    for(let y=t;y<b;y++)for(let x=l;x<r;x++){
      const k=offset(x,y),pi=pidx(x,y);
      if(!masks[side][k])continue;
      for(let c=0;c<3;c++){const q=pi+c;field[q]=.94*(prev[q-3]+prev[q+3]+prev[q-3*rw]+prev[q+3*rw])/4;}
    }
  }
  for(let y=t;y<b;y++)for(let x=l;x<r;x++){
    const k=offset(x,y),pi=pidx(x,y),a=masks[side][k]/255;
    if(!a)continue;
    assert.equal(N[k+3],255);assert.equal(masks.combined[k],masks[side][k]);
    for(let c=0;c<3;c++){
      assert.equal(source.data[k+c],N[k+c]);
      output[k+c]=sky[k+c]=byte(N[k+c]+a*(initial[pi+c]+field[pi+c]-N[k+c]));
    }
  }
}
fs.writeFileSync('registered-closed.png',PNG.sync.write({width:w,height:h,data:output}));
fs.writeFileSync('closed-eye.png',PNG.sync.write({width:w,height:h,data:sky},{colorType:2}));
fs.writeFileSync('evidence/provenance.json',JSON.stringify({generationCalls:0,prompts:[],inputs:digests,params,
  texture:'Native high-pass detail from the face bridge x495–582 y407–466; translated and reflected. Low-frequency colour estimated from intact local skin.',
  paint:'Each corresponding painted B1a lid supplies a coverage shape. RGB pigment sampled from the Boy upper lash. Per-eye blending uses the unmodified E0 grayscale weights.',
  canvas:[w,h],outputs:Object.fromEntries(['closed-eye.png','registered-closed.png'].map(f=>[f,hash(read(f))]))},null,2)+'\n');
