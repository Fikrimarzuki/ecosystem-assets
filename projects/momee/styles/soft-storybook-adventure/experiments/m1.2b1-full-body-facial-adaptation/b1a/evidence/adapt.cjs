const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {createRequire} = require('node:module');
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve('../../../../../../../..');
const sharp=createRequire(require.resolve(path.join(root,'app-momee/apps/web/node_modules/next/package.json')))('sharp');
const {PNG}=require(path.join(root,'ecosystem-assets/node_modules/pngjs'));
const old='../../m1.1i-b-facial-animation', b0='../../m1.2b0-full-body-layer-preparation';
const neutral=b0+'/composite.png', selected='../../m1.2a-full-body-mom/selected/B.png';
const donor=old+'/b1/candidates/blink.png', oldMask=old+'/b0/masks/blink.png';
const stored=JSON.parse(fs.readFileSync(b0+'/evidence/verification.json'));
const digest=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const inputs={};
for(const [file,hash] of [[neutral,digest(b0+'/transparent.png')],...[selected,donor,oldMask].map(p=>[p,stored.sources[p.slice(3)]])]){
  if(digest(file)!==hash)throw Error('Input checksum mismatch: '+file);inputs[file]=hash;
}
const source=PNG.sync.read(fs.readFileSync(neutral)), {width:W,height:H}=source;
const out=Buffer.from(source.data);
const roi={left:396,top:277,width:248,height:88};
const {left:X,top:Y,width:w,height:h}=roi;
const limit=new Uint8Array(w*h),edit=new Uint8Array(w*h),ink=new Uint8Array(w*h);
const stroke=new Uint8Array(w*h*4),patch=new Uint8Array(w*h*4);
const at=(x,y)=>(y*W+x)*4,clamp=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const crease=[[567,299],[571,296],[576,293],[581,290],[586,288.5],[591,288.5],[596,289],[599,289.5]];
function distance(x,y,line){
  let best=Infinity;
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i],u=c-a,v=d-b,t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v));
    best=Math.min(best,Math.hypot(x-a-t*u,y-b-t*v));
  }
  return best;
}
(async()=>{
  const E=await sharp(donor).resize(684,855,{fit:'fill',kernel:'lanczos3'}).ensureAlpha().raw().toBuffer();
  const M=await sharp(oldMask).resize(684,855,{fit:'fill',kernel:'linear'}).greyscale().raw().toBuffer();
  const get=(x,y)=>(y-55)*684+x-170;
  const eyeCore=new Uint8Array(w*h);
  for(let j=0;j<h;j++)for(const [a,b] of [[404,482],[557,635]]){
    const y=Y+j;let xmin=Infinity,xmax=-1;
    for(let x=a;x<=b;x++){
      const k=at(x,y),p=source.data;
      if(M[get(x,y)] && (p[k]<218 || p[k+1]>210 || p[k+2]>171)){
        xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);
      }
    }
    for(let x=xmin;x<=xmax;x++)eyeCore[j*w+x-X]=1;
  }
  // Match the low-frequency tone against intact B skin near each eye.
  // Each contiguous texture sample comes from the bridge of B's own face.
  const samples=[[],[]];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=X+i,y=Y+j,k=at(x,y),side=x<520?0:1;
    if(M[get(x,y)] || distance(x,y,crease)<6)continue;
    if(x<403 || x>635 || (x>484 && x<555))continue;
    const donorK=at(x+(side?-78:77),y+(side?-12:-9));
    const p=source.data;
    const skin=k=>p[k]>=248 && p[k+1]>=183 && p[k+1]<=205 && p[k+2]>=130 && p[k+2]<=162;
    if(skin(k)&&skin(donorK))samples[side].push([x,y,...[0,1,2].map(c=>p[k+c]-p[donorK+c])]);
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=X+i,y=Y+j,idx=j*w+i,k=at(x,y),m=get(x,y),side=x<520?0:1;
    const arcDist=distance(x,y,crease),arc=smooth((4.1-arcDist)/1.7);
    limit[idx]=M[m]||arc>0?255:0;
    if(!limit[idx])continue;
    let d=10;
    if(M[m])for(let v=-4;v<=4;v++)for(let u=-4;u<=4;u++){
      const j2=j+v,i2=i+u;
      if(j2>=0&&j2<h&&i2>=0&&i2<w&&eyeCore[j2*w+i2])d=Math.min(d,Math.hypot(u,v));
    }
    let eye=M[m]?smooth((3.1-d)/2):0;
    // Exclude the undisturbed blush discs and fringe shadow outside the open-eye pigment.
    if(!eyeCore[idx] && source.data[k]>242 && source.data[k+1]<178 && source.data[k+2]<122)eye=0;
    let weight=Math.max(eye,arc);
    if(!weight)continue;
    const R=source.data,tex=at(x+(side?-78:77),y+(side?-12:-9));
    const offsets=[0,0,0];let total=0;
    for(const [sx,sy,r,g,b] of samples[side]){
      const dist=(sx-x)**2+(sy-y)**2;if(dist>2200)continue;
      const f=Math.exp(-dist/300);total+=f;offsets[0]+=f*r;offsets[1]+=f*g;offsets[2]+=f*b;
    }
    // Donor eyelids are dark isolated brushstrokes inside the registered band.
    // Transfer their core RGB. Limit edge mixing to the actual antialiased ink.
    const donorK=m*4;
    const darkness=193-E[donorK+1];
    let touchesInk=false;
    if(y>=317&&y<=342&&M[m])for(const shift of [-685,-684,-683,-1,0,1,683,684,685]){
      if(E[(m+shift)*4+1]<125){touchesInk=true;break;}
    }
    const inkWeight=touchesInk?smooth((darkness-5)/22):0;
    ink[idx]=Math.round(255*inkWeight);
    for(let c=0;c<3;c++){
      const skin=R[tex+c]+(total?offsets[c]/total:0);
      const paint=skin+(E[donorK+c]-skin)*inkWeight;
      out[k+c]=Math.max(0,Math.min(255,Math.round(R[k+c]+(paint-R[k+c])*weight)));
      stroke[idx*4+c]=E[donorK+c];patch[idx*4+c]=out[k+c];
    }
    edit[idx]=Math.round(weight*255);stroke[idx*4+3]=ink[idx];patch[idx*4+3]=255;
  }
  fs.writeFileSync('blink.png',PNG.sync.write({width:W,height:H,data:out}));
  for(const [file,buf] of [['authorized',limit],['skin-and-lid-weight',edit],['lid-weight',ink]]){
    await sharp(buf,{raw:{width:w,height:h,channels:1}}).greyscale().png().toFile('local/'+file+'.png');
  }
  // A binary-alpha patch contains final pixels, avoiding a second feather on reuse.
  for(let i=0;i<w*h;i++)patch[i*4+3]=edit[i]||[0,1,2].some(c=>patch[4*i+3]&&patch[4*i+c]!==source.data[at(X+i%w,Y+Math.floor(i/w))+c])?255:0;
  fs.writeFileSync('local/final-patch.png',PNG.sync.write({width:w,height:h,data:Buffer.from(patch)}));
  fs.writeFileSync('local/donor-lids.png',PNG.sync.write({width:w,height:h,data:Buffer.from(stroke)}));
  fs.writeFileSync('evidence/provenance.json',JSON.stringify({date:'2026-12-02',generationCalls:0,inputs,roi,sourceCanvas:[1122,1402],placement:{size:[684,855],offset:[170,55]},crease,creaseRadius:4.1,textureSourceOffsets:[[77,-9],[-78,-12]],files:{blink:digest('blink.png'),patch:digest('local/final-patch.png')}},null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1;});
