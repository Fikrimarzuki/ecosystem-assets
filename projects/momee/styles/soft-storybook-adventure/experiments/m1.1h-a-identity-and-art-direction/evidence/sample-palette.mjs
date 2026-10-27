// Read-only palette sampler for Momee M1.1h-A. Reads two registered reference sheets, writes JSON to stdout.
// Regions are hand-placed rectangles in source pixels of each crop; colours are per-channel medians of the
// pixels inside a lightness band of the region (band = percentile range of CIELAB L within the region).
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import {createRequire} from 'node:module';
const EA=process.env.ECOSYSTEM_ASSETS_ROOT||process.cwd();
const {PNG}=createRequire(path.join(EA,'package.json'))('pngjs');
const REF=path.join(EA,'projects/momee/styles/soft-storybook-adventure/references');
const sheets={exploration:'mom-art-direction-exploration-v1.png',master:'momee-soft-storybook-master-reference-v1.png'};
const crops={ 'candidate-b-portrait':{sheet:'exploration',xywh:[541,191,294,351]}, 'master-mom-figure':{sheet:'master',xywh:[600,27,181,376]} };
const regions=[
 // [crop, name, x0,y0,x1,y1 (crop px), Lband lo,hi, note]
 ['candidate-b-portrait','skin',143,100,187,123,.25,.75,'forehead'],
 ['candidate-b-portrait','skin-shadow',150,256,178,266,.25,.75,'neck under chin'],
 ['candidate-b-portrait','blush',84,198,112,214,.25,.75,'viewer-left cheek'],
 ['candidate-b-portrait','hair-mid',233,95,262,165,.40,.60,'viewer-right side mass'],
 ['candidate-b-portrait','hair-shadow',100,236,124,262,.25,.75,'under the jaw, viewer-left'],
 ['candidate-b-portrait','hair-light',95,45,165,90,.85,.97,'crown and fringe, lightest band'],
 ['candidate-b-portrait','hair-mid-2',95,45,165,90,.40,.60,'crown and fringe, middle band'],
 ['candidate-b-portrait','line',0,0,294,351,.004,.02,'darkest 0.4-2% of the whole crop = outline and lash colour'],
 ['candidate-b-portrait','brow',186,132,214,140,.10,.50,'viewer-right brow'],
 ['candidate-b-portrait','iris-light',107,183,120,191,.40,.80,'lower iris, viewer-left eye'],
 ['candidate-b-portrait','eye-white',94,168,99,182,.50,.90,'viewer-left eye, outer white'],
 ['candidate-b-portrait','iris-dark',105,158,122,165,.10,.50,'upper iris, viewer-left eye'],
 ['candidate-b-portrait','mouth',133,213,171,223,.02,.15,'mouth line'],
 ['candidate-b-portrait','blouse',67,318,100,347,.30,.70,'viewer-left chest'],
 ['candidate-b-portrait','blouse-line',100,270,200,330,.02,.10,'collar outline'],
 ['candidate-b-portrait','background',4,4,30,30,.25,.75,'sheet panel behind the portrait'],
 ['master-mom-figure','skin',86,84,102,98,.30,.80,'cheek and nose area'],
 ['master-mom-figure','hair-mid',16,120,44,168,.40,.60,'viewer-left waves'],
 ['master-mom-figure','hair-shadow',16,120,44,168,.05,.20,'viewer-left waves, darkest band'],
 ['master-mom-figure','hair-light',70,12,95,30,.85,.97,'crown, lightest band'],
 ['master-mom-figure','hair-mid-2',70,12,95,30,.40,.60,'crown, middle band'],
 ['master-mom-figure','blouse',64,128,112,168,.30,.70,'torso'],
 ['master-mom-figure','blouse-shadow',64,128,112,168,.03,.15,'torso folds'],
 ['master-mom-figure','trousers',48,240,80,320,.30,.70,'viewer-left leg'],
 ['master-mom-figure','line',0,0,181,376,.004,.02,'darkest 0.4-2% of the crop'],
];
const f=v=>{v/=255;return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4};
function lab(r,g,b){r=f(r);g=f(g);b=f(b);let x=(r*0.4124+g*0.3576+b*0.1805)/0.95047,y=r*0.2126+g*0.7152+b*0.0722,z=(r*0.0193+g*0.1192+b*0.9505)/1.08883;const h=t=>t>0.008856?Math.cbrt(t):7.787*t+16/116;x=h(x);y=h(y);z=h(z);return[116*y-16,500*(x-y),200*(y-z)];}
const med=a=>{a=[...a].sort((p,q)=>p-q);return a[Math.floor(a.length/2)];};
const hex=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const img={},out={generated_by:'sample-palette.mjs',method:'per-channel sRGB median of pixels inside a CIELAB-L percentile band of a hand-placed rectangle; crop coordinates are relative to the crop origin',sources:{},crops,samples:[]};
for(const [k,file] of Object.entries(sheets)){const buf=fs.readFileSync(path.join(REF,file));img[k]=PNG.sync.read(buf);out.sources[k]={file:'projects/momee/styles/soft-storybook-adventure/references/'+file,sha256:crypto.createHash('sha256').update(buf).digest('hex'),size:[img[k].width,img[k].height]};}
for(const [crop,name,x0,y0,x1,y1,lo,hi,note] of regions){const c=crops[crop],p=img[c.sheet],px=[];
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=((c.xywh[1]+y)*p.width+c.xywh[0]+x)*4;const rgb=[p.data[i],p.data[i+1],p.data[i+2]];px.push({rgb,L:lab(...rgb)[0]});}
 px.sort((a,b)=>a.L-b.L);const band=px.slice(Math.floor(lo*px.length),Math.max(Math.floor(lo*px.length)+1,Math.ceil(hi*px.length)));
 const rgb=[0,1,2].map(ch=>med(band.map(q=>q.rgb[ch])));const L=lab(...rgb);
 out.samples.push({reference:crop,name,hex:hex(rgb),lab:{L:+L[0].toFixed(1),chroma:+Math.hypot(L[1],L[2]).toFixed(1),hue_deg:+((Math.atan2(L[2],L[1])*180/Math.PI+360)%360).toFixed(0)},rect_crop_px:[x0,y0,x1,y1],L_band_percentiles:[lo,hi],pixels_in_band:band.length,note});}
console.log(JSON.stringify(out,null,2));
