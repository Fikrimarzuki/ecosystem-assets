const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { PNG } = require('pngjs');

process.chdir(path.join(__dirname, '..'));
const f1 = '../m1.2f1-girl-facial-registration/';
const registry = '../m1.2d3-family-visual-checkpoint/selection.json';
const donorFile = '../m1.2b1-full-body-facial-adaptation/b1a/local/donor-lids.png';
const inputs = {};
const digest = data => crypto.createHash('sha256').update(data).digest('hex');
function verified(file, expected) {
  const data = fs.readFileSync(file);
  assert.equal(digest(data), expected, file);
  inputs[file] = expected;
  return data;
}
function packetFile(dir, name) {
  const records = fs.readFileSync(dir + 'SHA256SUMS', 'utf8').trim().split('\n');
  const row = records.find(line => line.split(/\s+/)[1].replace(/^\.\//, '') === name);
  assert(row, name);
  return verified(dir + name, row.slice(0, 64));
}
const girl = JSON.parse(packetFile(path.dirname(registry) + '/', 'selection.json')).characters.Girl;
verified(path.relative('.', path.resolve('../../../../../..', girl.source.path)), girl.source.sha256);
const neutral = PNG.sync.read(packetFile(f1, 'neutral/registered.png'));
const geometry = JSON.parse(packetFile(f1, 'evidence/registration.json'));
assert.equal(geometry.canonical.sha256, girl.source.sha256);
const masks = Object.fromEntries(['right','left','eyes'].map(name =>
  [name, PNG.sync.read(packetFile(f1, 'masks/' + name + '.png')).data]));
const donor = PNG.sync.read(verified(donorFile, '1c43c5753308741cf780c47326bb370ed1f4b58d6ba9234f5e880cddb8c7ad3e'));
const {width, height, data: base} = neutral;
const output = Buffer.from(base);
const offset = (x,y) => 4 * (x + y*width);
const clamp = value => Math.max(0, Math.min(1, value));
const byte = value => Math.max(0, Math.min(255, Math.round(value)));

// Native stroke opacity only. Skin and pigment come from Girl B.
const settings = {
  right: {target:[475.5,495.5], donorCenter:[46.7,53.9], scale:[1.37,0.78], degrees:-6, ink:[469,454]},
  left: {target:[660,472], donorCenter:[201.15,53.46], scale:[1.06,0.67], degrees:-10, ink:[656,431]}
};
function donorCoverage(x,y) {
  if (y<40 || y>66 || x<0 || x>=donor.width) return 0;
  const k = 4*(x+y*donor.width);
  return donor.data[k+3]/255 * clamp((146-donor.data[k+1])/94);
}
function stroke(x,y,p) {
  const a = p.degrees*Math.PI/180;
  const dx = x-p.target[0], dy = y-p.target[1];
  const u = p.donorCenter[0]+(dx*Math.cos(a)+dy*Math.sin(a))/p.scale[0];
  const v = p.donorCenter[1]+(-dx*Math.sin(a)+dy*Math.cos(a))/p.scale[1];
  const i = Math.floor(u), j = Math.floor(v), fx = u-i, fy = v-j;
  return (1-fy)*((1-fx)*donorCoverage(i,j)+fx*donorCoverage(i+1,j))+
    fy*((1-fx)*donorCoverage(i,j+1)+fx*donorCoverage(i+1,j+1));
}
function reflect(n,span) {
  const u = ((n % (2*span))+2*span) % (2*span);
  return Math.min(u,2*span-u);
}
function skinGrain(x,y,channel) {
  const sx = 541+reflect(x-441,54), sy = 447+reflect(y-452,42);
  let sum = 0;
  for (let j=-3;j<=3;j++) for (let i=-3;i<=3;i++) sum += base[offset(sx+i,sy+j)+channel];
  return base[offset(sx,sy)+channel]-sum/49;
}
for (const [side,p] of Object.entries(settings)) {
  const [l,t,r,b] = geometry.eyes[side].support.rect;
  const samples = [];
  for (let y=t-18;y<=b+18;y+=2) for (let x=l-18;x<=r+18;x+=2) {
    const k = offset(x,y);
    if (!masks.eyes[k] && base[k]>=246 && base[k+1]>=184 && base[k+1]<=215 &&
        base[k+2]>=130 && base[k+2]<=170) samples.push([x,y,k]);
  }
  const weights = Array.from({length:40001}, (_,d) => (24+d)**-1.6);
  for (let y=t;y<b;y++) for (let x=l;x<r;x++) {
    const k = offset(x,y), mask = masks[side][k]/255;
    if (!mask) continue;
    assert.equal(masks[side][k],masks.eyes[k]);
    assert.equal(base[k+3],255);
    const rgb = [0,0,0];
    let total = 0;
    for (const [sx,sy,index] of samples) {
      const weight = weights[(sx-x)**2+(sy-y)**2];
      total += weight;
      for (let c=0;c<3;c++) rgb[c] += weight*base[index+c];
    }
    assert(total>0);
    const coverage = stroke(x,y,p);
    const dx=x-p.target[0], dy=y-p.target[1]-dx*Math.tan(p.degrees*Math.PI/180);
    const wash = Math.exp(-0.5*((dx/(p.scale[0]*23))**2+((dy+8)/8)**2));
    for (let c=0;c<3;c++) {
      const detail = skinGrain(x,y,c);
      const skin = rgb[c]/total + detail - wash*[0.7,3.2,4.3][c];
      const pigment = base[offset(...p.ink)+c] + 0.65*detail;
      output[k+c] = byte(base[k+c]+mask*(skin+coverage*(pigment-skin)-base[k+c]));
    }
  }
}
const encoded = PNG.sync.write({width,height,data:output});
fs.writeFileSync('registered-closed.png', encoded);
fs.writeFileSync('evidence/provenance.json', JSON.stringify({
  sourceHashes:inputs, registeredClosedSHA256:digest(encoded), settings,
  grainSource:'Native face bridge x541–595, y447–489. A 7 × 7 local mean separates grain from color.',
  method:'E1 family lid coverage adapted independently. Local skin color interpolated from intact Girl B skin and blended at the exact F1 mask weights.',
  generationCalls:0, prompts:[]
},null,2)+'\n');
