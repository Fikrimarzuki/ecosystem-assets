const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
process.chdir(path.join(__dirname,'..'));
const {PNG}=require(path.resolve('../../../../../..','node_modules/pngjs'));
const m=require('./verification.json');
const read=f=>PNG.sync.read(fs.readFileSync(f));
const digest=data=>crypto.createHash('sha256').update(data).digest('hex');
const derivative=read('transparent.png'),composite=read('composite.png'),source=read('../m1.2a-full-body-mom/selected/B.png');
const [W,H]=m.canvas,stack=Buffer.alloc(W*H*4),counts=new Uint8Array(W*H);
for(const p of m.parts){
  assert.equal(digest(fs.readFileSync(p.file)),p.sha256);
  const im=read(p.file);
  for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++){
    const s=(y*im.width+x)*4,j=(p.xy[1]+y)*W+p.xy[0]+x,k=j*4;
    const a=im.data[s+3]/255;if(!a)continue;
    counts[j]++;const b=stack[k+3]/255,total=a+b*(1-a);
    for(let c=0;c<3;c++)stack[k+c]=Math.round((im.data[s+c]*a+stack[k+c]*b*(1-a))/total);
    stack[k+3]=Math.round(total*255);
  }
}
assert(stack.equals(derivative.data));assert(stack.equals(composite.data));assert.equal(digest(stack),m.rgbaSHA256);
let lostWarm=0,opaqueChanges=0,visible=0;
for(let i=0;i<W*H;i++){
  const k=i*4,a=derivative.data[k+3];
  assert.equal(counts[i],a?1:0);
  if(a)visible++;else if(source.data[k]-source.data[k+2]>35)lostWarm++;
  if(a===255&&[0,1,2].some(c=>source.data[k+c]!==derivative.data[k+c]))opaqueChanges++;
}
assert.equal(lostWarm,0);assert.equal(opaqueChanges,0);
for(const [f,hash] of Object.entries(m.sources))assert.equal(digest(fs.readFileSync(f)),hash);
console.log(JSON.stringify({method:'pngjs decode and straight-alpha source-over',canvasPixels:W*H,visible,rgbaDifferences:0,missing:0,duplicates:0,sourcePixelsRedMinusBlueOver35FullyRemoved:lostWarm,opaqueChanges,decodedSHA256:digest(stack)},null,2));
