const fs=require('node:fs'),path=require('node:path');
const {createRequire}=require('node:module');
const {PNG}=require('pngjs');
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve('../../../../../..');
const sharp=createRequire(require.resolve(path.join(root,'../app-momee/apps/web/node_modules/next/package.json')))('sharp');
const registry=require('../../m1.2d3-family-visual-checkpoint/selection.json');
const geometry=require('../../m1.2f1-girl-facial-registration/evidence/registration.json');
const f1='../m1.2f1-girl-facial-registration/';
const original=f1+'neutral/registered.png',rest='registered-resting-mouth.png';
const blink='../m1.2f2-girl-closed-eye-artwork/registered-closed.png',both='registered-blink-resting-mouth.png';
const room=path.join(root,registry.references.bedroom.path);
const grounds=['Cream','Charcoal','Bedroom'];
const label=(x,y,s,size=16)=>'<text x="'+x+'" y="'+y+'" font-family="Helvetica,Arial,sans-serif" font-size="'+size+'" fill="#41342e">'+s+'</text>';
async function sheet(name,width,height,parts,labels){
  const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'">'+labels.join('')+'</svg>');
  await sharp({create:{width,height,channels:3,background:'#fffaf2'}}).composite([...parts,{input:svg}]).png().toFile('review/'+name+'.png');
}
function bg(j,width,height){
  return j===2?sharp(room).resize(width,height,{fit:'cover'}).png().toBuffer():
    sharp({create:{width,height,channels:3,background:j?'#343137':'#fffaf2'}}).png().toBuffer();
}
async function crop(file,box,zoom=1){
  return sharp(file).extract(box).resize(box.width*zoom,box.height*zoom,{kernel:'nearest'}).png().toBuffer();
}
async function render(){
  const face={left:296,top:275,width:472,height:380};
  const facePair=await Promise.all([original,rest].map(f=>crop(f,face)));
  const np=[],nl=[];
  for(const [j,name] of grounds.entries()){
    const plate=await bg(j,face.width,face.height);
    for(const [k,input] of facePair.entries()){
      const x=12+k*(face.width+12),y=37+j*(face.height+44);
      np.push({input:await sharp(plate).composite([{input}]).png().toBuffer(),left:x,top:y});
      nl.push(label(x,y-12,name+' · '+(k?'Resting smile':'Original smile')));
    }
  }
  await sheet('native',980,1281,np,nl);
  const four=[],fourLabels=[];
  for(const [i,file] of [original,rest,blink,both].entries()){
    const x=12+(i%2)*(face.width+12),y=38+Math.floor(i/2)*(face.height+42);
    four.push({input:await crop(file,face),left:x,top:y});
    fourLabels.push(label(x,y-12,(i<2?'Open eyes':'Closed eyes')+' · '+(i%2?'Resting smile':'Original smile')));
  }
  await sheet('four-states',980,850,four,fourLabels);
  const decode=f=>PNG.sync.read(fs.readFileSync(f));
  const a=decode(original),b=decode(rest),mask=decode(f1+'masks/mouth.png');
  const overlay=Buffer.from(b.data);
  for(let k=0;k<overlay.length;k+=4){
    if(!mask.data[k]) continue;
    const edge=[4,-4,4*a.width,-4*a.width].some(n=>!mask.data[k+n]);
    if(edge || a.data.readUInt32BE(k)!==b.data.readUInt32BE(k)){
      const tint=edge?[0,105,123]:[155,49,100];
      for(let c=0;c<3;c++) overlay[k+c]=Math.round(.65*tint[c]+.35*overlay[k+c]);
    }
  }
  const detail={left:507,top:519,width:145,height:91},parts=[],titles=[];
  for(const [i,file] of [original,rest,PNG.sync.write({width:a.width,height:a.height,data:overlay})].entries()){
    const x=12+i*302;parts.push({input:await crop(file,detail,2),left:x,top:35});
    titles.push(label(x,23,['Original smile','Resting smile','Changed RGB and F1 boundary'][i]));
  }
  titles.push(label(12,244,'2× native · plum marks changes · teal marks the permitted boundary',14));
  await sheet('mouth-and-cheek-2x',918,260,parts,titles);
  for(const {height:h,width:w} of geometry.display){
    const tiles=await Promise.all([original,rest].map(f=>sharp(f).extract(registry.characters.Girl.bounds).resize(w,h,{fit:'fill'}).png().toBuffer()));
    const ph=h+18,cell=145,parts=[],words=[label(12,24,'Girl B · '+h+' px standing height',19)];
    for(const [j,name] of grounds.entries()){
      const ground=await bg(j,cell,ph),col=12+j*300;words.push(label(col,51,name));
      for(const [k,input] of tiles.entries()){
        const left=col+k*cell;
        parts.push({input:await sharp(ground).composite([{input,left:Math.round((cell-w)/2),top:9}]).png().toBuffer(),left,top:62});
        words.push(label(left+21,ph+84,k?'Resting smile':'Original smile',14));
      }
    }
    await sheet('gameplay-'+h,914,ph+97,parts,words);
  }
}
render().catch(e=>{console.error(e);process.exitCode=1});
