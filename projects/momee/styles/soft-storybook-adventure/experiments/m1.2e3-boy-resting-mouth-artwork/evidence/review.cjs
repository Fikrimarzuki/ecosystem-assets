const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { createRequire } = require('node:module');
const { PNG } = require('pngjs');
process.chdir(path.resolve(__dirname, '..'));
const root = path.resolve('../../../../../..');
const sharp = createRequire(require.resolve(path.resolve(root, '../app-momee/apps/web/node_modules/next/package.json')))('sharp');
const e0 = '../m1.2e0-boy-neutral-blink-mask';
const registry = require(path.resolve('../m1.2d3-family-visual-checkpoint/selection.json'));
const registration = require(path.resolve(e0,'evidence/registration.json'));
const neutral = e0 + '/neutral/registered.png';
const resting = 'registered-resting-mouth.png';
const room = path.join(root,registry.references.bedroom.path);
const mask = 'mouth-edit-mask.png';
const load = f => PNG.sync.read(fs.readFileSync(f));
const sha = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const original = path.join(root, registry.characters.Boy.source.path);
const inventory = {};
for(const dir of ['m1.2d3-family-visual-checkpoint','m1.2e0-boy-neutral-blink-mask','m1.2e1-boy-closed-eye-artwork','m1.2e2-boy-blink-animation']) {
  const result = execFileSync('shasum',['-a','256','-c','SHA256SUMS'],{cwd:'../'+dir,encoding:'utf8'});
  inventory[dir] = {verifiedFiles:result.trim().split('\n').length,listSHA256:sha('../'+dir+'/SHA256SUMS')};
}
assert.equal(sha(original),registry.characters.Boy.source.sha256);
assert.equal(sha(room),registry.references.bedroom.sha256);
const files = [original,neutral,e0+'/evidence/registration.json',e0+'/masks/combined.png',room,resting,mask,'evidence/paint.cjs'];
const hashes = Object.fromEntries(files.map(f=>[path.relative(root,path.resolve(f)),sha(f)]));
const open = load(neutral), shut = load(resting), m = load(mask), eyes = load(e0+'/masks/combined.png');
const {width:w,height:h} = open;
for(const img of [shut,m,eyes]) assert.deepEqual([img.width,img.height],[w,h]);
const overlay = Buffer.from(shut.data);
const report = {hashes,inventory,canvas:[w,h],standingBounds:registration.standingBoundsAtHalfAlpha,anchor:[495.5,1505],
  changed:0, outside:0, alphaChanges:0, maskOverlapWithEyes:0, rgbaPixelsCompared:w*h, maskPixels:0,fullWeight:0,
  protectedRegionChanges:{},display:{}};
for(const key of Object.keys(registration.protectedRects).filter(k=>k!=='mouth'))report.protectedRegionChanges[key]=0;
const changes=[w,h,0,0],support=[w,h,0,0], steps=[[],[]];
function extend(box,x,y) {
  box[0]=Math.min(x,box[0]);box[1]=Math.min(y,box[1]);box[2]=Math.max(x+1,box[2]);box[3]=Math.max(y+1,box[3]);
}
for(let i=0;i<w*h;i++){
  const k=4*i,x=i%w,y=Math.floor(i/w);
  const changed=open.data.readUInt32BE(k)!==shut.data.readUInt32BE(k);
  report.alphaChanges+=Number(open.data[k+3]!==shut.data[k+3]);
  if(changed){
    report.changed++;extend(changes,x,y);
    for(const name of Object.keys(report.protectedRegionChanges)){
      const [l,t,r,b]=registration.protectedRects[name];
      if(x>=l && x<r && y>=t && y<b) report.protectedRegionChanges[name]++;
    }
    if(!m.data[k]) report.outside++;
  }
  if(!m.data[k])continue;
  extend(support,x,y);report.maskPixels++;
  if(m.data[k]===255) report.fullWeight++;
  if(eyes.data[k]) report.maskOverlapWithEyes++;
  const neighbours=[k-4,k+4,k-4*w,k+4*w].filter(q=>!m.data[q]);
  for(const q of neighbours)for(const [j,img] of [open,shut].entries())
    steps[j].push(Math.max(...[0,1,2].map(c=>Math.abs(img.data[k+c]-img.data[q+c]))));
  if(neighbours.length)overlay.set([14,103,112],k);
}
assert(report.changed>0 && report.fullWeight>0);
assert.equal(report.alphaChanges+report.outside+report.maskOverlapWithEyes,0);
assert(Object.values(report.protectedRegionChanges).every(v=>v===0));
const distribution=v=>{v.sort((a,b)=>a-b);return {pairs:v.length,p95:v[Math.floor((v.length-1)*.95)],max:v.at(-1)};};
report.boundary={original:distribution(steps[0]),resting:distribution(steps[1])};
report.changedBoundsExclusive=changes;report.maskBoundsExclusive=support;
const overlayPNG=PNG.sync.write({width:w,height:h,data:overlay});
const cream='#faf5eb',charcoal='#343137';
const caption=(s,x,y,size=16)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-family="Helvetica, Arial, sans-serif" fill="#43352c">'+s+'</text>';
async function sheet(file,width,height,layers,labels){
  const title=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'">'+labels.join('')+'</svg>');
  await sharp({create:{width,height,channels:3,background:cream}}).composite([...layers,{input:title,left:0,top:0}]).png().toFile('review/'+file+'.png');
}
async function detail(name,rect,zoom,files,labels,heading){
  const parts=[],texts=[caption(heading,14,25,19)];
  for(const [j,img] of files.entries()){
    const l=14+j*(rect.width*zoom+12);
    const input=await sharp(img).extract(rect).resize(rect.width*zoom,rect.height*zoom,{kernel:'nearest'}).flatten({background:cream}).png().toBuffer();
    parts.push({input,left:l,top:60});texts.push(caption(labels[j],l,50,14));
  }
  await sheet(name,16+files.length*(rect.width*zoom+12),72+rect.height*zoom,parts,texts);
}
(async()=>{
  await detail('native',{left:272,top:260,width:475,height:376},1,[neutral,resting],['Original open smile','Resting smile'],'Boy B · native expression comparison');
  await detail('mouth-seams',{left:458,top:477,width:184,height:126},2,[neutral,resting,overlayPNG],['Original open smile','Resting smile','Resting smile with mask boundary'],'Mouth, cheeks and chin · 2× native');
  for(const height of [206,176,132]){
    const crop=registry.characters.Boy.bounds;
    const sprites=await Promise.all([neutral,resting].map(f=>sharp(f).extract(crop).resize({height}).png().toBuffer()));
    const [a,b]=sprites.map(data=>PNG.sync.read(data)),box=[a.width,height,0,0];
    let changed=0,strong=0;
    for(let i=0;i<a.width*height;i++){
      const k=4*i,delta=Math.max(...[0,1,2].map(c=>Math.abs(a.data[k+c]-b.data[k+c])));
      if(delta){changed++;extend(box,i%a.width,Math.floor(i/a.width));}
      if(delta>=40)strong++;
    }
    assert(strong>0);
    report.display[height]={width:a.width,changedPixels:changed,atLeast40ChannelLevels:strong,boundsExclusive:box};
    const cell=132,ph=height+16,parts=[],labels=[caption('Boy B · '+height+' px standing height',14,24,19)];
    for(const [j,bg] of ['Cream','Charcoal','Bedroom'].entries()){
      const x=14+j*(cell*2+12);
      labels.push(caption(bg,x,52,15));
      const plate=bg==='Bedroom'?await sharp(room).resize(cell,ph,{fit:'cover'}).png().toBuffer():
        await sharp({create:{width:cell,height:ph,channels:3,background:bg==='Cream'?cream:charcoal}}).png().toBuffer();
      for(const [i,sprite] of sprites.entries()){
        const l=x+i*cell;
        parts.push({input:plate,left:l,top:64},{input:sprite,left:l+Math.round((cell-a.width)/2),top:72});
        labels.push(caption(i?'Resting':'Open',l+cell/2-19,ph+85,14));
      }
    }
    await sheet('gameplay-'+height,844,ph+96,parts,labels);
  }
  fs.writeFileSync('evidence/verification.json',JSON.stringify(report,null,2)+'\n');
})().catch(err=>{console.error(err);process.exitCode=1;});
