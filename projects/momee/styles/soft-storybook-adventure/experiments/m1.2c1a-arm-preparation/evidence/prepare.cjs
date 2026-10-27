/* Native-space cutouts and fixed articulation studies. Run from any directory. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const {PNG} = require('pngjs');
process.chdir(path.resolve(__dirname, '..'));
const B0 = '../m1.2b0-full-body-layer-preparation/';
const info = JSON.parse(fs.readFileSync(B0 + 'evidence/verification.json'));
const read = file => PNG.sync.read(fs.readFileSync(file));
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const blank = (w = 1024, h = 1576) => new PNG({width: w, height: h});
const index = (im,x,y) => 4 * (im.width*y+x);
const copy = (from,i,to,j) => from.data.copy(to.data,j,i,i+4);
const save = (file,im) => fs.writeFileSync(file, PNG.sync.write(im));
const neutral = read(B0 + 'composite.png');
const source = '../m1.2a-full-body-mom/selected/B.png';
assert.equal(hash(source), info.sources[source]);
assert.equal(hash(B0+'composite.png'), 'efc169afe117107a5953392aeb84f6d1565d7dbdab0591d75782d81ecafee2c5');

const upper = blank(), lower = blank(), hand = blank(), shirt = blank(), fixed = blank();
const contact = blank();
const cap = blank(), elbow = blank(), wrist = blank(), hair = blank(), side = blank(), hip = blank();
const owners = new Uint8Array(neutral.width*neutral.height);
const sleeveRows = new Map(), shirtRows = new Map(), hipRows = new Map(), hairRows = new Map();
const anchors = {shoulder:[658,563], elbow:[679,752], wrist:[727,968]};
function elbowCut(x) {
  const u = (x-anchors.elbow[0])/49;
  return 756 - 25*Math.sqrt(Math.max(0,1-u*u)) + 0.08*(x-679);
}
for (const p of info.parts) {
  assert.equal(hash(B0+p.file), p.sha256);
  const part = read(B0+p.file);
  for (let v=0;v<part.height;v++) for (let u=0;u<part.width;u++) {
    const i=index(part,u,v);
    if (!part.data[i+3]) continue;
    const x=u+p.xy[0], y=v+p.xy[1], j=index(neutral,x,y);
    let out=fixed;
    if (p.name==='sleeve-R') {
      out=y<elbowCut(x)?upper:lower;
      const ext=sleeveRows.get(y) || [x,x];
      ext[1]=x; sleeveRows.set(y,ext);
    } else if (p.name==='hand-R') out=hand;
    else if (p.name==='blouse') {out=shirt; shirtRows.set(y,x);}
    if (['leg-R','waistband'].includes(p.name))hipRows.set(y,Math.max(hipRows.get(y)||0,x));
    if (p.name==='hair' && x>664 && part.data[i+3]===255 && part.data[i]<207 && part.data[i+2]<92) {
      const row=hairRows.get(y)||[];row.push(x);hairRows.set(y,row);
    }
    copy(part,i,out,j); owners[j/4]++;
  }
}
// Take the mixed colour at the sleeve/hair contact with the cutout. The new
// fixed hair can then meet a clean hair sample once the shoulder moves.
for(const [y,row] of sleeveRows) {
  if(y<547||y>764)continue;
  const x=row[1]+1,j=index(neutral,x,y);
  if(fixed.data[j+3]===255 && fixed.data[j+7]===255 && neutral.data[j]>neutral.data[j+4]+7) {
    copy(fixed,j,y<elbowCut(x)?upper:lower,j);fixed.data.fill(0,j,j+4);row[1]=x;
  }
}
// Remove only joined, mixed garment-colour pixels along the visible hip edge
// from the stationary plate. Keep their original values in the lower sleeve.
for(const [y,row] of sleeveRows) {
  if(y<816||y>916||hipRows.get(y)!==row[0]-1)continue;
  for(let k=0;k<2;k++){
    const x=row[0]-1,j=index(neutral,x,y);
    if(fixed.data[j+3]!==255 || neutral.data[j+1]>=neutral.data[j-11]-5)break;
    copy(fixed,j,lower,j);fixed.data.fill(0,j,j+4);row[0]=x;hipRows.set(y,x-1);
  }
}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function contour(points,y) {
  if (y<=points[0][0]) return points[0][1];
  for (let k=1;k<points.length;k++) {
    const [y1,x1]=points[k-1], [y2,x2]=points[k];
    if (y<=y2) return x1+(x2-x1)*(y-y1)/(y2-y1);
  }
  return points.at(-1)[1];
}
// The dark wedge pressed between sleeve, shirt and hip in the neutral plate is
// contact shading. Its near-vertical edge is visible inside the painted sleeve.
const innerFold=[[740,630],[751,631],[766,634],[782,637],[797,638],[820,638],[841,640],[852,642],[866,645],[878,648]];
for(let y=740;y<=878;y++) {
  const [left]=sleeveRows.get(y);
  for(let x=left;x<Math.round(contour(innerFold,y));x++){
    const j=index(lower,x,y);
    if(lower.data[j+3]){copy(lower,j,contact,j);lower.data.fill(0,j,j+4);}
  }
}
const blouseEdge=[[546,670],[559,680],[579,685],[598,685],[620,677],[648,671],[685,657],[714,649],[747,636],[758,636],[777,642],[790,642],[802,637],[810,624],[819,621]];
const lockOuter=[[746,752],[756,744],[763,736],[767,728],[771,722],[776,712],[781,698],[784,686],[785,679]];
const lockInner=[[748,626],[760,638],[771,649],[780,658],[784,670],[785,679]];
function sample(out,x,y,sx,sy,coverage=1) {
  const i=index(neutral,Math.round(sx),Math.round(sy)), j=index(out,x,y);
  copy(neutral,i,out,j);
  out.data[j+3]=Math.round(255*clamp(coverage,0,1));
}
for (let y=534;y<=978;y++) for(let x=610;x<=778;x++) {
  const j=index(neutral,x,y), [l,r]=sleeveRows.get(y)||[0,0];
  // Inboard shoulder material sits under the fixed blouse. Use the actual cloth at rest.
  if (shirt.data[j+3]===255 && ((x-658)/31)**2+((y-573)/31)**2<1)
    copy(neutral,j,cap,j);
  if (lower.data[j+3]===255) {
    const rad=Math.hypot((x-679)/47,(y-752)/47);
    if (rad<1) sample(elbow,x,y,x,y,(1-rad)*47);
  }
  if (y>=945 && y<=976 && lower.data[j+3]===255) {
    const spread=26*Math.sqrt(Math.max(0,1-((y-973)/29)**2));
    const mid=727+(y-968)*0.18;
    if (Math.abs(x-mid)<spread) sample(wrist,x,y,729+(x-mid)*0.80,984+(970-y)*0.28,spread-Math.abs(x-mid));
  }
  if (upper.data[j+3]!==255 && lower.data[j+3]!==255 && contact.data[j+3]!==255) continue;
  if (y<=785) {
    const outer=y<746?r+2:contour(lockOuter,y);
    const inner=y<748?l-2:contour(lockInner,y);
    if (x>=inner-1 && x<=outer+1) {
      // Continue the adjacent dark rear lock. Away from the join, use a broader
      // patch farther up the same lock, before the visible tip narrows.
      const depth=Math.max(0,r-x);
      const inward=clamp(depth/24+Math.max(0,y-765)/12,0,1);
      const sy=Math.round(clamp(y-depth*.44-Math.max(0,y-729)*.62*inward,546,754));
      const far=sleeveRows.get(sy)[1]+1;
      let sx=far+3+Math.min(22,depth*.67)+Math.sin(depth*.11)*Math.min(2,depth*.12);
      const donors=hairRows.get(sy).filter(q=>q>=far);
      assert(donors.length,'rear-lock donor');
      sx=donors.reduce((best,q)=>Math.abs(q-sx)<Math.abs(best-sx)?q:best,donors[0]);
      const a=clamp(outer+0.5-x,0,1)*clamp(x-inner+0.5,0,1);
      sample(hair,x,y,sx,sy,a);
    }
  }
  if (shirtRows.has(y) && y<=819) {
    const seam=shirtRows.get(y), edge=contour(blouseEdge,y);
    if (x>seam && x<edge+1) sample(side,x,y,seam-3-(x-seam)*.82,y,edge+0.5-x);
  }
  // Only finish the visible waistband/hip silhouette along its B0 ownership boundary.
  if (y>=816 && y<=916 && hipRows.get(y)===l-1) {
    const reach=1.8*Math.min(1,(y-815)/7,(917-y)/7);
    if (x>=l && x<l+reach) sample(hip,x,y,l-5-(x-l),y,l+reach-x);
  }
}
function tight(im,file) {
  let left=im.width,top=im.height,right=-1,bottom=-1,pixels=0;
  for (let y=0;y<im.height;y++) for(let x=0;x<im.width;x++) if (im.data[index(im,x,y)+3]) {
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);pixels++;
  }
  assert(pixels); const tile=blank(right-left+1,bottom-top+1);
  PNG.bitblt(im,tile,left,top,tile.width,tile.height,0,0);
  if(file) save(file,tile);
  return {tile,left,top,file,width:tile.width,height:tile.height,pixels};
}
const records={};
function register(id,im,file) {records[id]=tight(im,file);}
register('upper',upper,'components/upper-sleeve.png');
register('lower',lower,'components/forearm-cuff.png');
register('hand',hand,'components/resting-hand.png');
register('hair',hair,'hidden/rear-lock.png');
register('side',side,'hidden/blouse-side.png');
register('hip',hip,'hidden/hip-edge.png');
register('contact',contact,'components/neutral-contact-shadow.png');
register('cap',cap,'hidden/shoulder-cap.png');
register('elbow',elbow,'hidden/elbow-underlap.png');
register('wrist',wrist,'hidden/wrist-under-cuff.png');
register('fixed',fixed);register('shirt',shirt);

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
const studies={neutral:[0,0,0],release:[-7,-14,0],raised:[-26,-105,8]};
const order=['fixed','hair','side','hip','contact','cap','elbow','upper','shirt','wrist','hand','lower'];
function render(angles,bodyOnly=false) {
  const out=blank(angles.some(Boolean)?1152:1024,1576);
  const s=[[anchors.shoulder,angles[0]]], e=[[anchors.elbow,angles[1]],...s], w=[[anchors.wrist,angles[2]],...e];
  // Filter each joined moving plate once. Sampling adjoining opaque masks
  // separately would introduce a translucent hairline at their common edge.
  const upperPlate=blank(), handPlate=blank();
  for(const id of ['cap','elbow','upper']) draw(upperPlate,records[id]);
  for(const id of ['wrist','hand']) draw(handPlate,records[id]);
  for(const id of order) {
    if(['cap','elbow','wrist'].includes(id))continue;
    if(id==='contact'&&(angles.some(Boolean)||bodyOnly))continue;
    const ops=({cap:s,elbow:s,upper:s,wrist:w,hand:w,lower:e})[id];
    if(!bodyOnly||!ops)draw(out,id==='upper'?tight(upperPlate):id==='hand'?tight(handPlate):records[id],ops);
  }return out;
}
const rebuilt=render(studies.neutral);
save('neutral.png',rebuilt);
const diff=blank(),stats={rgbaPixels:0,channels:[0,0,0,0],maximumDifference:0,missingOwnership:0,duplicateOwnership:0,missingAlpha:0,addedAlpha:0,visibleHiddenSamples:0,visibleSourcePixels:0};
for(let j=0;j<neutral.data.length;j+=4){
  const expected=neutral.data[j+3]>0;
  if(expected)stats.visibleSourcePixels++;
  if(expected&&!owners[j/4])stats.missingOwnership++;
  if(owners[j/4]>1)stats.duplicateOwnership++;
  if(expected&&!rebuilt.data[j+3]) stats.missingAlpha++;
  if(!expected&&rebuilt.data[j+3]) stats.addedAlpha++;
  let delta=0;
  for(let c=0;c<4;c++){const d=Math.abs(neutral.data[j+c]-rebuilt.data[j+c]);if(d)stats.channels[c]++;delta=Math.max(delta,d);}
  stats.maximumDifference=Math.max(stats.maximumDifference,delta);
  if(delta)stats.rgbaPixels++;
  diff.data[j]=delta?255:0;diff.data[j+3]=255;
  for(const [extra,cover] of [[cap,shirt],[elbow,lower],[wrist,lower],[hair,null],[side,null],[hip,null]]){
    if(extra.data[j+3] && (cover?cover.data[j+3]:Math.max(upper.data[j+3],lower.data[j+3],contact.data[j+3]))!==255)stats.visibleHiddenSamples++;
  }
}
save('review/difference.png',diff);
for(const key of ['rgbaPixels','missingOwnership','duplicateOwnership','missingAlpha','addedAlpha','visibleHiddenSamples'])assert.equal(stats[key],0,key);
const metadata={coordinates:'Native pixel centres, origin at top left. Angles in degrees, clockwise positive in image space. Relative wrist, then elbow, then shoulder transforms.',anchors,studies,drawOrder:order,parts:Object.fromEntries(Object.entries(records).map(([id,{tile,...m}])=>[id,m])),sources:{[source]:hash(source),[B0+'composite.png']:hash(B0+'composite.png')},stats};
fs.writeFileSync('evidence/measurements.json',JSON.stringify(metadata,null,2)+'\n');
module.exports={read,blank,save,neutral,records,render,studies,anchors,mapping,stats};
