const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../../../../../..');
const sharp = createRequire(require.resolve(path.resolve(root, '../app-momee/apps/web/node_modules/next/package.json')))('sharp');
const registry = require('./selection.json');
const output = path.resolve(process.argv[2] || path.join(__dirname, 'review'));
const order = ['Dad', 'Boy', 'Girl', 'Mom'];
const figures = {};
const report = {};
const outputs = new Map();
function verify(asset) {
  const file = path.join(root, asset.path);
  assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex'), asset.sha256, asset.path);
  return file;
}
async function prepare(entry) {
  const source = verify(entry.source);
  for (const ref of [entry.visualAuthority, entry.generatorOriginal, entry.fallback]) if (ref) verify(ref);
  if (entry.reviewDerivative) return sharp(verify(entry.reviewDerivative)).extract(entry.bounds).png().toBuffer();
  // D0–D2 sky-distance key. Apply only to a review buffer.
  const {data,info} = await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const [r,g,b] = entry.skyKeyRGB;
  for (let i=0; i<data.length; i+=4) {
    const distance = Math.hypot(data[i]-r,data[i+1]-g,data[i+2]-b);
    const alpha = Math.min(1, Math.max(0,(distance-14)/34));
    data[i+3] = Math.round(255*alpha);
    if (alpha>0 && alpha<1) {
      for (let c=0;c<3;c++) data[i+c]=Math.min(255,Math.max(0,Math.round((data[i+c]-(1-alpha)*entry.skyKeyRGB[c])/alpha)));
    }
  }
  return sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).extract(entry.bounds).png().toBuffer();
}
async function sheet(name, title, w, h, baseline, centres, heights, background) {
  const layers = [];
  if (background) layers.push({input:await sharp(background).resize(w,h-58,{fit:'cover',position:'centre'}).png().toBuffer(),left:0,top:58});
  const put = (s,x,y,size,weight='normal',anchor='start') =>
    '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-family="Helvetica,Arial,sans-serif" font-size="'+size+'" font-weight="'+weight+'" fill="#43382e">'+s+'</text>';
  let type = put(title,16,24,19,'bold');
  const caption = background ? 'Adults '+heights[0]+' px   ·   Children '+heights[1]+' px' : 'Master standing heights on one floor';
  type += put(caption,16,46,14);
  report[name]={canvas:[w,h],floorRow:baseline-1,placements:{}};
  let lastEdge=0;
  for (const [index,id] of order.entries()) {
    const height=heights[index];
    const input=await sharp(figures[id]).resize({height}).png().toBuffer();
    const {data,info}=await sharp(input).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const left=Math.round(centres[index]-info.width/2), top=baseline-height;
    assert(left>=lastEdge && left+info.width<=w && top>=58 && baseline<=h,'placement collision or clipping');
    lastEdge=left+info.width;
    let first=height,last=-1;
    for (let y=0;y<height;y++) for (let x=0;x<info.width;x++) {
      if(data[(y*info.width+x)*4+3]>=128){first=Math.min(first,y);last=y;break;}
    }
    assert(first<=1 && last>=height-2,'unexpected crown or sole gap: '+id);
    layers.push({input,left,top});
    report[name].placements[id]={left,top,width:info.width,height,firstPaintRow:top+first,lastPaintRow:top+last};
    if(!background) type+=put(id+' B · '+height+' px',centres[index],baseline+28,15,'normal','middle');
  }
  layers.push({input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+type+'</svg>')});
  const png=await sharp({create:{width:w,height:h,channels:3,background:'#faf5eb'}}).composite(layers).png().toBuffer();
  outputs.set(name+'.png',png);
}
(async()=>{
  const room=verify(registry.references.bedroom);
  verify(registry.references.familyMaster);
  for (const id of order) figures[id]=await prepare(registry.characters[id]);
  await sheet('family-lineup','Shape-first Gouache family',762,526,473,[103,281,453,652],order.map(id=>registry.characters[id].portraitHeightPx));
  const views=[
    ['desktop','Desktop',548,380,[65,192,308,452]],
    ['phone-portrait','Phone portrait',390,338,[49,136,226,333]],
    ['landscape-dialogue','Landscape with dialogue',400,276,[51,145,236,338]]
  ];
  for(const [name,title,width,height,centres] of views){
    const heights=order.map(id=>Math.round(registry.characters[id].worldHeight*registry.cameraZooms[name]));
    await sheet(name,title,width,height,height-9,centres,heights,room);
  }
  outputs.set('placements.json',Buffer.from(JSON.stringify(report,null,2)+'\n'));
  fs.mkdirSync(output,{recursive:true});
  for (const [file,bytes] of outputs) {
    const target=path.join(output,file);
    if (fs.existsSync(target)) assert(fs.readFileSync(target).equals(bytes),'existing output differs: '+target);
  }
  for (const [file,bytes] of outputs) {
    const target=path.join(output,file);
    if (!fs.existsSync(target)) fs.writeFileSync(target,bytes,{flag:'wx'});
  }
})().catch(error=>{console.error(error.message);process.exitCode=1;});
