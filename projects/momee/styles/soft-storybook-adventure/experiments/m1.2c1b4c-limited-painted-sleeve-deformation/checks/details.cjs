const fs=require('node:fs'),{sharp}=require('./art.cjs');
async function main(){
 const geometry=require('../review/geometry.json'),qa=require('../review/playback.json');
 const width=876,height=714,items=[],texts=[];
 function label(x,y,msg,size=15){texts.push('<text x="'+x+'" y="'+y+'" font-size="'+size+'">'+msg+'</text>');}
 label(16,30,'Sleeve, elbow and cuff at the release-side exchange',23);
 label(16,55,'Same native crop in every panel. The cloth narrows gradually in the right column. The hand keeps its original paint.');
 label(16,86,'C1b4b · baseline');label(450,86,'C1b4c · limited deformation');
 for(const [row,step] of [11,12].entries()){
   const origin=geometry.rows[step].step;
   for(const [col,variant] of ['baseline','deformed'].entries()){
     const source='review/'+variant+'-'+step+'.png',input=await sharp(source).extract({left:31,top:131,width:418,height:280}).flatten({background:'#303238'}).png().toBuffer();
     items.push({input,left:16+434*col,top:113+302*row});
   }
   label(16,107+302*row,'Frame '+origin);label(450,107+302*row,'Frame '+origin);
 }
 items.push({input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><g fill="#493b30" font-family="Helvetica,Arial">'+texts.join('')+'</g></svg>'),top:0,left:0});
 await sharp({create:{width,height,channels:3,background:'#faf6ec'}}).composite(items).png().toFile('review/joint-detail.png');
 const delivered={};
 for(const run of qa.runs){
  const frames=run.passes[0].frames,stats={};
  for(const key of ['denseBaseline','denseDeformed']){
   let peak=0;const mid=[];
   for(let i=1;i<frames.length;i++){
    const prev=geometry.rows[frames[i-1]][key],next=geometry.rows[frames[i]][key];
    peak=Math.max(peak,...next.map((v,j)=>Math.abs(v-prev[j])));
    mid.push(Math.abs(next[21]-prev[21]));
   }
   stats[key]={peakAnywhere:peak,peakAtMidpoint:Math.max(...mid)};
  }
  delivered[run.ground+' '+run.direction]=stats;
 }
 fs.writeFileSync('review/presented-widths.json',JSON.stringify(delivered,null,2)+'\n');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
