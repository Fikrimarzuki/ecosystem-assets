const fs = require('node:fs');
const path = require('node:path');
const {createRequire} = require('node:module');
const {PNG} = require('pngjs');
process.chdir(path.join(__dirname,'..'));
const root = path.resolve('../../../../../..');
const sharp = createRequire(require.resolve(path.join(root,'../app-momee/apps/web/node_modules/next/package.json')))('sharp');
const f1 = '../m1.2f1-girl-facial-registration/';
const registry = require('../../m1.2d3-family-visual-checkpoint/selection.json');
const registration = require('../../m1.2f1-girl-facial-registration/evidence/registration.json');
const open = f1+'neutral/registered.png', closed='registered-closed.png';
const decode = file => PNG.sync.read(fs.readFileSync(file));
const A=decode(open), B=decode(closed), support=decode(f1+'masks/eyes.png').data;
const diff=Buffer.from(B.data), contour=Buffer.from(B.data);
for(let i=0;i<diff.length;i+=4) {
  const boundary=support[i] && [-4,4,-4*A.width,4*A.width].some(d=>!support[i+d]);
  const changed=A.data.readUInt32BE(i)!==B.data.readUInt32BE(i);
  if(boundary) { contour[i]=0; contour[i+1]=124; contour[i+2]=139; }
  if(boundary||changed) {
    const ink=boundary?[0,124,139]:[175,45,109];
    for(let c=0;c<3;c++) diff[i+c]=Math.round(0.70*ink[c]+0.30*diff[i+c]);
  }
}
const png=data=>PNG.sync.write({width:A.width,height:A.height,data});
const limits=png(contour), differences=png(diff);
const label=(x,y,s,size=16)=>'<text x="'+x+'" y="'+y+'" font-family="Helvetica,Arial,sans-serif" font-size="'+size+'" fill="#453933">'+s+'</text>';
async function sheet(name,w,h,panels,labels) {
  const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+labels.join('')+'</svg>');
  await sharp({create:{width:w,height:h,channels:3,background:'#fffaf2'}})
    .composite([...panels,{input:svg}]).png().toFile('review/'+name+'.png');
}
async function crop(input,box,scale) {
  return sharp(input).extract(box).resize(box.width*scale,box.height*scale,{kernel:'nearest'}).png().toBuffer();
}
async function render(){
  const nativeBox={left:308,top:279,width:440,height:377};
  const native=await Promise.all([open,closed].map(async(f,j)=>({input:await crop(f,nativeBox,1),left:12+j*452,top:42})));
  await sheet('native-face',916,433,native,[label(12,27,'Registered neutral'),label(464,27,'Closed eyes')]);
  const panels=[],labels=[];
  const boxes=[{left:390,top:409,width:164,height:161},{left:583,top:385,width:164,height:161}];
  const rows=[['Neutral',open],['Closed',closed],['F1 boundary',limits],['Changed RGB',differences]];
  labels.push(label(116,26,'Anatomical right · viewer-left'),label(459,26,'Anatomical left · viewer-right'));
  for(const [j,[name,input]] of rows.entries()){
    const y=39+j*330;
    labels.push(label(10,y+165,name,14));
    for(const [k,box] of boxes.entries())panels.push({input:await crop(input,box,2),left:116+k*343,top:y});
  }
  labels.push(label(12,1369,'2× native pixels · teal marks mask limits · plum marks changed RGB',14));
  await sheet('eyelids-and-boundaries-2x',802,1383,panels,labels);
  const bedroom=path.resolve(root,registry.references.bedroom.path);
  for(const {height:h,width:w} of registration.display) {
    const sprites=await Promise.all([open,closed].map(f=>sharp(f).extract(registry.characters.Girl.bounds).resize(w,h,{fit:'fill'}).png().toBuffer()));
    const cell=145,ph=h+18,tiles=[],titles=[label(12,24,'Girl B · '+h+' px standing height',19)];
    for(const [j,name] of ['Cream','Charcoal','Bedroom'].entries()){
      const col=12+j*300;titles.push(label(col,51,name));
      const ground=name==='Bedroom'?await sharp(bedroom).resize(cell,ph,{fit:'cover'}).png().toBuffer():
        await sharp({create:{width:cell,height:ph,channels:3,background:j?'#343137':'#fffaf2'}}).png().toBuffer();
      for(const [k,input] of sprites.entries()){
        const left=col+k*cell;
        const tile=await sharp(ground).composite([{input,left:Math.round((cell-w)/2),top:9}]).png().toBuffer();
        tiles.push({input:tile,left,top:62}); titles.push(label(left+32,ph+84,k?'Closed':'Neutral',14));
      }
    }
    await sheet('gameplay-'+h,914,ph+97,tiles,titles);
  }
}
render().catch(e=>{console.error(e);process.exitCode=1});
