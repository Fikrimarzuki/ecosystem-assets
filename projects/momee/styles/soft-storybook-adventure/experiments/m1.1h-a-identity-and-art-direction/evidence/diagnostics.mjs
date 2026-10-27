// Momee M1.1h diagnostics (read-only). Prints style-distance and hair-tone numbers for figure images that
// were already normalised to the same figure height. These numbers are DIAGNOSTICS for the reviewer. They are
// not acceptance rules: a candidate can score well here and still fail visual review, and the reverse.
//
// Usage, from the ecosystem-assets root:
//   node <this file> "Label=path/to/figure.png" "Label2=path/to/other.png" ...
// Images may be RGBA (composited over cream here) or opaque. All must have the same height.
import fs from 'node:fs'; import path from 'node:path'; import {createRequire} from 'node:module';
const ROOT=process.env.ECOSYSTEM_ASSETS_ROOT||process.cwd();
const {PNG}=createRequire(path.join(ROOT,'package.json'))('pngjs');
const CREAM=[247,240,230];
const lin=v=>{v/=255;return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4};
function lab(r,g,b){r=lin(r);g=lin(g);b=lin(b);let x=(r*0.4124+g*0.3576+b*0.1805)/0.95047,y=r*0.2126+g*0.7152+b*0.0722,z=(r*0.0193+g*0.1192+b*0.9505)/1.08883;
 const h=t=>t>0.008856?Math.cbrt(t):7.787*t+16/116;x=h(x);y=h(y);z=h(z);return[116*y-16,500*(x-y),200*(y-z)];}
const items=process.argv.slice(2).map(a=>{const i=a.indexOf('=');if(i<1)throw new Error('expected Label=path: '+a);return{label:a.slice(0,i),png:PNG.sync.read(fs.readFileSync(path.resolve(ROOT,a.slice(i+1))))};});
if(items.length<1)throw new Error('no images given');
const H=items[0].png.height;for(const it of items)if(it.png.height!==H)throw new Error(`height mismatch: ${it.label} is ${it.png.height}, expected ${H}`);
const W=Math.max(...items.map(i=>i.png.width));
// Lab grid, centred on a common width, figure mask = alpha>=50% (opaque images: everything is "figure",
// so crop opaque references to the figure before using them here).
function grid(p){const off=Math.floor((W-p.width)/2),L=new Float32Array(W*H*3),M=new Uint8Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const sx=x-off;let c=CREAM,a=0;if(sx>=0&&sx<p.width){const i=(y*p.width+sx)*4;a=p.data[i+3]/255;c=[0,1,2].map(k=>p.data[i+k]*a+CREAM[k]*(1-a));}
  const l=lab(...c),o=(y*W+x)*3;L[o]=l[0];L[o+1]=l[1];L[o+2]=l[2];M[y*W+x]=a>=0.5?1:0;}return{L,M,W,H};}
function box(g,k){const w=Math.floor(g.W/k),h=Math.floor(g.H/k),L=new Float32Array(w*h*3),M=new Uint8Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const s=[0,0,0];let m=0;for(let dy=0;dy<k;dy++)for(let dx=0;dx<k;dx++){const o=(y*k+dy)*g.W+x*k+dx;s[0]+=g.L[o*3];s[1]+=g.L[o*3+1];s[2]+=g.L[o*3+2];m+=g.M[o];}
  const o=(y*w+x)*3;L[o]=s[0]/k/k;L[o+1]=s[1]/k/k;L[o+2]=s[2]/k/k;M[y*w+x]=m*2>=k*k?1:0;}return{L,M,W:w,H:h};}
const dE=(a,b)=>{let s=0,n=0;for(let i=0;i<a.M.length;i++){if(!(a.M[i]||b.M[i]))continue;const o=i*3;s+=Math.hypot(a.L[o]-b.L[o],a.L[o+1]-b.L[o+1],a.L[o+2]-b.L[o+2]);n++;}return s/n;};
for(const it of items){it.g=grid(it.png);it.g4=box(it.g,4);}
const pad=(s,n)=>String(s).padEnd(n),num=(v,d=1)=>v.toFixed(d).padStart(6);
console.log(`figure height ${H} px; ${items.length} image(s); composited over cream ${JSON.stringify(CREAM)}\n`);
console.log('WHOLE FIGURE');console.log(pad('label',16),' meanL    sdL chroma  dark%   (meanL = lightness 0-100; dark% = share of figure with L<35)');
for(const it of items){const g=it.g;let n=0,sL=0,sL2=0,sC=0,dark=0;for(let i=0;i<g.M.length;i++){if(!g.M[i])continue;const L=g.L[i*3];n++;sL+=L;sL2+=L*L;sC+=Math.hypot(g.L[i*3+1],g.L[i*3+2]);if(L<35)dark++;}
 const m=sL/n;console.log(pad(it.label,16),num(m),num(Math.sqrt(sL2/n-m*m)),num(sC/n),num(100*dark/n));}
console.log('\nHAIR (top 60% of the figure; pixels with L<70, chroma>18, a*>8)');
console.log(pad('label',16),'  L p05    p50    p95   lift  area>  chroma   hue   (lift = p95-p50; area> = share of hair lighter than p50+12)');
for(const it of items){const g=it.g,Ls=[];let sa=0,sb=0,sC=0;for(let y=0;y<g.H*0.6;y++)for(let x=0;x<g.W;x++){const i=y*g.W+x;if(!g.M[i])continue;const L=g.L[i*3],a=g.L[i*3+1],b=g.L[i*3+2],C=Math.hypot(a,b);if(L<70&&C>18&&a>8){Ls.push(L);sa+=a;sb+=b;sC+=C;}}
 Ls.sort((p,q)=>p-q);const n=Ls.length,q=t=>Ls[Math.floor(t*(n-1))],med=q(.5);
 console.log(pad(it.label,16),num(q(.05),0),num(med,0),num(q(.95),0),num(q(.95)-med,0),num(100*Ls.filter(l=>l>med+12).length/n,0)+'%',num(sC/n,0),num(Math.atan2(sb/n,sa/n)*180/Math.PI,0));}
if(items.length>1){console.log('\nPAIRWISE DISTANCE (mean CIELAB dE76 over the union of both figures; second number = after 4x box averaging,\n i.e. only large-scale colour and value. Sensitive to misalignment: compare like with like.)');
 for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++)console.log(pad(items[i].label+' vs '+items[j].label,34),num(dE(items[i].g,items[j].g)),' / ',dE(items[i].g4,items[j].g4).toFixed(1));}
