const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto'),{execFileSync}=require('node:child_process');
const {PNG}=require('pngjs');
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve('../../../../../..');
const sharp=require('node:module').createRequire(require.resolve(path.resolve(root,'../app-momee/apps/web/node_modules/next/package.json')))('sharp');
const e0='../m1.2e0-boy-neutral-blink-mask',e1='../m1.2e1-boy-closed-eye-artwork',e3='../m1.2e3-boy-resting-mouth-artwork',e4='../m1.2e4-boy-speaking-feasibility';
const rest=e3+'/registered-resting-mouth.png',small='registered-small-open.png',wide=e0+'/neutral/registered.png';
const shut=e1+'/registered-closed.png',combined='registered-blink-small-open.png';
const files=[rest,small,wide],names=['Resting smile','Small opening','Broad grin'];
const digest=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const registry=require(path.resolve('../m1.2d3-family-visual-checkpoint/selection.json'));
const room=path.resolve(root,registry.references.bedroom.path);
const meta=require(path.resolve(e0,'evidence/registration.json'));
const inputProof=require(path.resolve(e4,'review/integrity.json')), inventories={};
for(const [file,hash] of Object.entries(inputProof.inputs))assert.equal(digest(path.resolve(root,file)),hash,file);
for(const dir of [...Object.keys(inputProof.verified),e4,'../m1.2b1-full-body-facial-adaptation/b1b']){
  const lines=execFileSync('shasum',['-a','256','-c','SHA256SUMS'],{cwd:dir,encoding:'utf8'});
  const hash=digest(dir+'/SHA256SUMS');
  if(inputProof.verified[dir])assert.equal(hash,inputProof.verified[dir].inventorySHA256);
  inventories[dir]={count:lines.trim().split('\n').length,sha256:hash};
}
const mask=e3+'/mouth-edit-mask.png',eyes=e0+'/masks/combined.png';
const load=f=>PNG.sync.read(fs.readFileSync(f));
const [r,s,g,b,h,m,e]=[...files,shut,combined,mask,eyes].map(load);
const {width,height}=g;
for(const img of [r,s,b,h,m,e])assert.deepEqual([img.width,img.height],[width,height]);
const report={sources:inputProof.inputs,inventories,canvas:[width,height],standingBounds:meta.standingBoundsAtHalfAlpha,soleAnchor:[495.5,1505],
  generationCalls:0, comparedPixels:width*height,changesFromRest:0,changesFromGrin:0,blinkChanges:0,maskOverlap:0,alphaChanges:0,outsideMouth:0,
  blinkMismatch:0,maskBoundaryMaxStep:{rest:0,small:0},pigmentGeometry:{},gameplay:{}};
const overlay=Buffer.from(s.data);
for(let k=0;k<g.data.length;k+=4){
  const src=g.data.readUInt32BE(k),resting=r.data.readUInt32BE(k),candidate=s.data.readUInt32BE(k),blink=b.data.readUInt32BE(k),withBlink=h.data.readUInt32BE(k);
  report.changesFromRest+=Number(candidate!==resting);
  report.changesFromGrin+=Number(candidate!==src);
  report.alphaChanges+=Number(g.data[k+3]!==s.data[k+3] || g.data[k+3]!==h.data[k+3]);
  report.outsideMouth+=Number(!m.data[k] && (candidate!==src || candidate!==resting || withBlink!==blink));
  report.maskOverlap+=Number(m.data[k]>0 && e.data[k]>0);
  report.blinkChanges+=Number(withBlink!==candidate);
  report.blinkMismatch+=Number(withBlink!==(e.data[k]?blink:candidate) || ((candidate!==withBlink)!==(src!==blink)));
  if(!m.data[k])continue;
  for(const d of [-width*4,-4,4,width*4])if(!m.data[k+d]){
    overlay.set([21,115,111],k);
    for(const [id,img] of [['rest',r],['small',s]])for(let c=0;c<3;c++)
      report.maskBoundaryMaxStep[id]=Math.max(report.maskBoundaryMaxStep[id],Math.abs(img.data[k+c]-img.data[k+d+c]));
  }
}
assert.equal(report.outsideMouth+report.maskOverlap+report.alphaChanges+report.blinkMismatch,0);
assert.equal(report.blinkChanges,inputProof.eyeChanges);
for(const [j,img] of [r,s,g].entries()){
  const box=[width,height,0,0],axis=[];let n=0;
  for(let y=504;y<586;y++)for(let x=488;x<612;x++){
    const k=4*(y*width+x);
    if(img.data[k+1]>=160 || img.data[k]-img.data[k+1]<=65)continue;
    box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y);
    n++;if(x===550)axis.push(y);
  }
  report.pigmentGeometry[names[j]]={count:n,boundsInclusive:box,horizontalMidpoint:(box[0]+box[2])/2,centreColumnEndpoints:[axis[0],axis.at(-1)],centreColumnHeight:axis.length,centreColumnMidpoint:(axis[0]+axis.at(-1))/2};
}
const [a,middle,c]=Object.values(report.pigmentGeometry);
assert(a.count<middle.count && middle.count<c.count);
assert(Math.abs(middle.horizontalMidpoint-a.horizontalMidpoint)<=1 && Math.abs(middle.centreColumnMidpoint-a.centreColumnMidpoint)<=2);
const outlined=PNG.sync.write({width,height,data:overlay});
const caption=(s,x,y,size=15)=>'<text x="'+x+'" y="'+y+'" font-family="Helvetica,Arial,sans-serif" font-size="'+size+'" fill="#44372e">'+s+'</text>';
async function sheet(file,w,h,parts,labels){
  const type=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+labels.join('')+'</svg>');
  await sharp({create:{width:w,height:h,channels:3,background:'#faf5eb'}}).composite([...parts,{input:type}]).png().toFile('review/'+file+'.png');
}
async function details(file,rect,zoom,imgs,labels,heading){
  const tiles=[],text=[caption(heading,14,25,19)];
  for(const [j,img] of imgs.entries()){
    const left=14+j*(rect.width*zoom+12);
    const input=await sharp(img).extract(rect).resize(rect.width*zoom,rect.height*zoom,{kernel:'nearest'}).flatten({background:'#faf5eb'}).png().toBuffer();
    tiles.push({input,left,top:62});text.push(caption(labels[j],left,51));
  }
  await sheet(file,16+imgs.length*(rect.width*zoom+12),76+rect.height*zoom,tiles,text);
}
(async()=>{
  await details('native',{left:300,top:284,width:427,height:337},1,files,names,'Boy B · registered expressions at native scale');
  await details('mouth-seams-2x',{left:461,top:479,width:178,height:121},2,[rest,small,outlined,wide],[...names.slice(0,2),'Small opening with E3 mask boundary','Broad grin'],'Mouth corners, cheeks and chin · 2× native');
  await details('blink-compatibility',{left:300,top:284,width:427,height:337},1,[small,combined],['Open eyes','Approved closed eyes'],'Boy B · same small-open mouth');
  for(const h of [206,176,132]){
    const pics=await Promise.all(files.map(f=>sharp(f).extract(registry.characters.Boy.bounds).resize({height:h}).png().toBuffer()));
    const imgs=pics.map(buffer=>PNG.sync.read(buffer));
    const rowHeight=h+12,cell=145,w=14+3*(cell+9),dest=[],labels=[caption(h+' px standing height',12,24,19)];
    names.forEach((name,i)=>labels.push(caption(name,14+i*(cell+9),50)));
    report.gameplay[h]={};
    for(const [j,name] of ['Cream','Charcoal','Bedroom'].entries()){
      const y=81+j*(rowHeight+33);
      labels.push(caption(name,14,y-6,13));
      const ground=name==='Bedroom'?await sharp(room).resize(cell,rowHeight,{fit:'cover'}).png().toBuffer():await sharp({create:{width:cell,height:rowHeight,channels:3,background:name==='Cream'?'#fffaf2':'#343137'}}).png().toBuffer();
      const tiles=[];
      for(const [i,pic] of pics.entries()){
        const tile=await sharp(ground).composite([{input:pic,left:Math.round((cell-imgs[i].width)/2),top:6}]).png().toBuffer();
        dest.push({input:tile,left:14+i*(cell+9),top:y});tiles.push(PNG.sync.read(tile));
      }
      report.gameplay[h][name]={};
      for(const [i,j] of [[0,1],[1,2],[0,2]]){
        let changed=0,strong=0;
        for(let k=0;k<tiles[i].data.length;k+=4){
          const delta=Math.max(...[0,1,2].map(c=>Math.abs(tiles[i].data[k+c]-tiles[j].data[k+c])));
          if(delta)changed++;if(delta>=40)strong++;
        }
        report.gameplay[h][name][names[i]+' / '+names[j]]={changed,atLeast40:strong};
        assert(strong>0);
      }
    }
    await sheet('gameplay-'+h,w,81+3*rowHeight+2*33+14,dest,labels);
  }
  for(const name of [small,combined])report[name]=digest(name);
  fs.writeFileSync('evidence/verification.json',JSON.stringify(report,null,2)+'\n');
})().catch(err=>{console.error(err);process.exitCode=1;});
