const fs=require('node:fs'),path=require('node:path');
const {release,wave,trial,greeting,crop,encode,sharp}=require('./art.cjs');
const here=path.resolve(__dirname,'..');process.chdir(here);
const title=(w,h,labels)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><g font-family="Helvetica,Arial,sans-serif" fill="#493b32">'+labels.map(([x,y,s,t])=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'">'+t+'</text>').join('')+'</g></svg>');
async function sheet(){
  const imgs=[],labels=[[20,33,23,'Shoulder, elbow and cuff during the arm study'],[20,57,14,'Native pixels on charcoal. Each row follows the same three joints.']];
  const rows=[
    ['Small release',release(1),[[624,539],[650,706],[769,883]]],
    ['Mid-lift test',trial(23/32),[[624,539],[682,682],[911,596]]],
    ['Greeting hold',greeting,[[624,539],[698,658],[801,471]]],
    ['Wrist outward',wave(5.5),[[624,539],[698,658],[801,471]]],
    ['Wrist inward',wave(-4.5),[[624,539],[698,658],[801,471]]]];
  const w=790,h=825;
  ['Shoulder','Elbow','Wrist and cuff'].forEach((t,i)=>labels.push([161+205*i,92,16,t]));
  for(let n=0;n<rows.length;n++){
    const [name,img,areas]=rows[n],top=103+n*142;
    labels.push([20,top+62,15,name]);
    for(let c=0;c<3;c++){
      const [x,y]=areas[c],im=await sharp(encode(crop(img,x,y,183,132))).flatten({background:'#303238'}).png().toBuffer();
      imgs.push({input:im,left:161+205*c,top});
    }
  }
  await sharp({create:{width:w,height:h,channels:3,background:'#faf6ed'}}).composite([...imgs,{input:title(w,h,labels),left:0,top:0}]).png().toFile('review/joints.png');
}
sheet().catch(e=>{console.error(e);process.exitCode=1});
