const fs=require('node:fs'),path=require('node:path');
const {sharp,PNG}=require('../../m1.2c1b3-complete-greeting-motion/checks/build.cjs');
process.chdir(path.resolve(__dirname,'..'));
const rows=require('../review/geometry.json').rows;
const ink='#46372f',paper='#faf6ec',dark='#303238';
function page(w,h){
  const layers=[],texts=[];
  return {text(x,y,s,size=15){texts.push('<text x="'+x+'" y="'+y+'" font-size="'+size+'">'+s+'</text>');},
    image(input,left,top){layers.push({input,left,top});},
    async save(file){const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><g fill="'+ink+'" font-family="Helvetica,Arial,sans-serif">'+texts.join('')+'</g></svg>';
      layers.push({input:Buffer.from(svg),top:0,left:0});await sharp({create:{width:w,height:h,channels:3,background:paper}}).composite(layers).png().toFile('review/'+file+'.png');}};
}
async function main(){
 const p=page(981,842);
 p.text(18,31,'Lower arm · same-position joint and silhouette checks',24);
 p.text(18,56,'Both paintings use the same shoulder, elbow and wrist. Teal gains area, rust loses it, and cream marks shared coverage.');
 p.text(18,83,'Before exchange');p.text(266,83,'After exchange');p.text(519,83,'191 px silhouette · 3×');p.text(748,83,'Matched geometry');
 for(const [i,r] of rows.slice(0,3).entries()){
   const y=98+i*242,rasters=[];
   for(const j of [0,1]){
     const input=fs.readFileSync('review/'+r.which.toLowerCase().replaceAll(' ','-')+'-'+j+'.png');
     const figure=await sharp(input).resize(234,222,{fit:'contain',background:dark}).flatten({background:dark}).png().toBuffer();
     p.image(figure,18+248*j,y);
     rasters.push(await sharp(input).resize(69,71,{fit:'fill'}).raw().toBuffer());
   }
   const rgba=Buffer.alloc(69*71*3);
   for(let j=0;j<69*71;j++){
     const a=rasters[0][4*j+3]>=128,b=rasters[1][4*j+3]>=128;
     const color=a?(b?[248,230,200]:[211,109,78]):(b?[88,192,177]:[48,50,56]);
     for(let k=0;k<3;k++)rgba[3*j+k]=color[k];
   }
   p.image(await sharp(rgba,{raw:{width:69,height:71,channels:3}}).resize(207,213,{kernel:'nearest'}).png().toBuffer(),519,y+4);
   p.text(748,y+44,r.which,17);p.text(748,y+70,'Pose frame '+r.step);
   p.text(748,y+109,'Mid-forearm width');
   p.text(748,y+133,r.widthsBefore[2]+' → '+r.widthsAfter[2]+' native px',19);
   p.text(748,y+172,r.sleevePixels+' sleeve-side pixels');
   p.text(748,y+193,r.handPixels+' hand-side pixels');
 }
 await p.save('joint-silhouettes');
 for(const dir of ['forward','reverse']){
   const s=page(957,650);s.text(18,32,(dir==='forward'?'Lift':'Return')+' · rendered exchanges at 299 px',24);
   s.text(18,58,'Each pair shows consecutive real-time Phaser samples captured during quarter-speed playback. Read from left to right.');
   const examples=[[0,23,24,'C1b3 · original exchange'],[2,23,24,'C1b4b · across midpoint'],[2,11,12,'C1b4b · release-side exchange'],[2,35,36,'C1b4b · intermediate-side exchange']];
   for(const [j,[col,before,after,title]] of examples.entries()){
     const y=81+Math.floor(j/2)*276,x=18+(j%2)*472;
     s.text(x,y+20,title,19);
     const keys=dir==='forward'?[before,after]:[after,before];
     for(const [k,n] of keys.entries()){
       const input=await sharp('review/'+dir+'-frame-'+n+'.png').extract({left:105*col,top:0,width:105,height:124}).resize(169,198,{fit:'fill'}).png().toBuffer();
       s.image(input,x+k*188,y+44);s.text(x+k*188,y+261,'Frame '+n);
     }
   }
   await s.save('motion-'+dir);
 }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
