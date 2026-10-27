const fs=require('node:fs'),path=require('node:path'),{createRequire}=require('node:module');
process.chdir(path.resolve(__dirname,'..'));
const sharp=createRequire(require.resolve(path.resolve('../../../../../../../../app-momee/apps/web/node_modules/next/package.json')))('sharp');
(async()=>{
  const files=['../../m1.2b0-full-body-layer-preparation/composite.png','mouth-small.png','mouth-wide.png'];
  const items=[],labels=[];
  for(const [i,f] of files.entries()){
    const input=await sharp(f).extract({left:352,top:219,width:318,height:250}).png().toBuffer();
    items.push({input,left:12+i*327,top:84});
    labels.push([['Neutral','Small-open','Wide-open'][i],12+i*327,69,17]);
  }
  const names=['Neutral','Small-open','Wide-open','Small-open','Neutral'];
  const trace=JSON.parse(fs.readFileSync('evidence/playback.json'));
  for(let i=0;i<5;i++){
    const input=await sharp('review/speaking.webp',{page:i}).extract({left:447,top:167,width:104,height:201}).png().toBuffer();
    const x=62+i*192;items.push({input,left:x,top:408});
    labels.push([names[i]+' · '+trace.events[i].t+' ms',x-10,631,14]);
  }
  labels.push(['Speaking shapes at native face scale',12,33,25],['First speaking beat at 191 px · samples from browser playback',12,385,22]);
  const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="994" height="655"><g font-family="Helvetica,Arial" fill="#48372e">'+labels.map(([s,x,y,z])=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'">'+s+'</text>').join('')+'</g></svg>');
  await sharp({create:{width:994,height:655,channels:3,background:'#faf6ef'}}).composite([...items,{input:svg,left:0,top:0}]).png().toFile('review/comparison.png');
})().catch(e=>{console.error(e);process.exitCode=1;});
