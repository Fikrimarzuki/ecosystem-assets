import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const experiment = fileURLToPath(new URL('../', import.meta.url));
const workspace = path.resolve(experiment, '../../../../../../..');
const assetTool = name => import(pathToFileURL(path.join(workspace, 'app-momee/scripts/assets', name)));
const {readPng, writePng} = await assetTool('png.mjs');
const {crop, resizeArea} = await assetTool('image.mjs');
const {keyImage} = await assetTool('key.mjs');
const {backgroundStats, inspectPng} = await assetTool('analyze-candidate.mjs');
const landmarks = {
  'H1-01':[44,1228,670,460], 'H1-02':[50,1230,666,455], 'H1-03':[38,1236,675,459],
  'H2-01':[44,1224,658,448], 'H2-02':[17,1247,663,452], 'H2-03':[49,1222,603,401],
};
const log = {};
const dest = path.join(experiment,'evidence','review-figures');
fs.mkdirSync(dest,{recursive:true});
for (const file of fs.readdirSync(path.join(experiment,'originals')).sort()) {
  const id = path.basename(file,'.png');
  const source = path.join(experiment,'originals',file);
  const raw = readPng(source);
  const [top,waist,chin,eye] = landmarks[id.slice(0,5)];
  // Left and right strips are unoccupied. The bottom border includes the blouse and trousers.
  const left = backgroundStats(crop(raw,0,0,12,raw.height),12);
  const right = backgroundStats(crop(raw,raw.width-12,0,12,raw.height),12);
  const bg = left.mean.map((v,c)=>Math.round((v+right.mean[c])/2));
  const k = 320/(waist-top);
  const small = resizeArea(crop(raw,0,top,raw.width,waist-top),Math.round(raw.width*k),320);
  const key = keyImage(small,{background:bg,tolerance:32,band:1,minSpeck:3});
  // Border flood fill cannot enter a blue pocket enclosed between drawn hair waves.
  let enclosed=0;
  for(let i=0;i<key.image.data.length;i+=4){
    const d=key.image.data;
    if(d[i+3] && bg.every((v,c)=>Math.abs(d[i+c]-v)<=32) && d[i+2]-d[i]>22) {
      d[i+3]=0; enclosed++;
    }
  }
  writePng(path.join(dest,file),key.image);
  const meta=inspectPng(source);
  log[id]={size:[raw.width,raw.height],sourceColourType:meta.colorType.name,alpha:meta.hasAlphaChannel,landmarks:{top,waist,chin,eye},
    left,right,background:bg,reviewKey:key.stats,enclosed};
}
fs.writeFileSync(path.join(experiment,'evidence','inspection.json'),JSON.stringify(log,null,2)+'\n');
