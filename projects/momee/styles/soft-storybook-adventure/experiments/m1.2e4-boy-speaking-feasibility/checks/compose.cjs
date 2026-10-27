const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const {PNG} = require('pngjs');
process.chdir(path.resolve(__dirname, '..'));
const root = path.resolve('../../../../../..');
const d3 = '../m1.2d3-family-visual-checkpoint';
const e0 = '../m1.2e0-boy-neutral-blink-mask';
const e1 = '../m1.2e1-boy-closed-eye-artwork';
const e2 = '../m1.2e2-boy-blink-animation';
const e3 = '../m1.2e3-boy-resting-mouth-artwork';
const registry = require(path.resolve(d3,'selection.json'));
const sha = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const verified = {};
for (const dir of [d3,e0,e1,e2,e3]) {
  const log = execFileSync('shasum',['-a','256','-c','SHA256SUMS'],{cwd:dir,encoding:'utf8'});
  verified[dir] = {entries:log.trim().split('\n').length,inventorySHA256:sha(dir+'/SHA256SUMS')};
}
const inputs = {};
function checkRegistry(ref) {
  if (ref && ref.path && ref.sha256) {
    assert.equal(sha(path.join(root,ref.path)),ref.sha256);
    inputs[ref.path]=ref.sha256;
  } else if(ref && typeof ref==='object') Object.values(ref).forEach(checkRegistry);
}
checkRegistry(registry);
const paths = [e0+'/neutral/registered.png',e1+'/registered-closed.png',e3+'/registered-resting-mouth.png',e0+'/masks/combined.png',e3+'/mouth-edit-mask.png'];
for (const f of [...paths,e2+'/src/timeline.js',e0+'/evidence/registration.json']) inputs[path.relative(root,path.resolve(f))]=sha(f);
const [open,blink,rest,eye,mouth]=paths.map(f=>PNG.sync.read(fs.readFileSync(f)));
const {width,height}=open;
for(const img of [blink,rest,eye,mouth]) assert.deepEqual([img.width,img.height],[width,height]);
const merged=Buffer.from(open.data);
let eyeChanges=0, mouthChanges=0, bothChanges=0;
for(let k=0;k<merged.length;k+=4){
  const eyeAllowed=eye.data[k]>0, mouthAllowed=mouth.data[k]>0;
  assert(!(eyeAllowed && mouthAllowed));
  const orig=open.data.readUInt32BE(k), shut=blink.data.readUInt32BE(k), smile=rest.data.readUInt32BE(k);
  assert.equal(open.data[k+3],blink.data[k+3]);assert.equal(open.data[k+3],rest.data[k+3]);
  if(shut!==orig){assert(eyeAllowed);eyeChanges++;}
  if(smile!==orig){assert(mouthAllowed);mouthChanges++;}
  // The approved RGB already incorporates the feather. Copy each supported
  // pixel once, including soft edges, without multiplying its weight again.
  const pixel=eyeAllowed?shut:mouthAllowed?smile:orig;
  merged.writeUInt32BE(pixel,k);
  assert.equal(pixel!==smile,shut!==orig);
  assert.equal(pixel!==shut,smile!==orig);
  if(pixel!==orig)bothChanges++;
}
assert.equal(eyeChanges,17850);assert.equal(mouthChanges,6834);assert.equal(bothChanges,eyeChanges+mouthChanges);
const out='composite/closed-resting.png';
const encoded=PNG.sync.write({width,height,data:merged});
if(fs.existsSync(out)) assert.deepEqual(fs.readFileSync(out),encoded);
else fs.writeFileSync(out,encoded,{flag:'wx'});
assert.deepEqual(PNG.sync.read(fs.readFileSync(out)).data,merged);
fs.writeFileSync('review/integrity.json',JSON.stringify({verified,inputs,size:[width,height],standingBounds:registry.characters.Boy.bounds,
  soleAnchor:[495.5,1505],eyeChanges,mouthChanges,bothChanges,alphaChanges:0,maskOverlap:0,outsideMaskChanges:0,closedRestingSHA256:sha(out)},null,2)+'\n');
