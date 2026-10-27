// Transverse cloth adjustment in registered forearm coordinates.
const {geometry,span,crop}=require('./art.cjs');
const length=221.26906697502932;
const stations=[32,58,94,121,155];
const band=[12,55,140,166];
const widthLimit=.18,shiftLimit=4;
const clamp=(v,low,high)=>Math.max(low,Math.min(high,v));
const ease=v=>{const x=clamp(v,0,1);return x*x*(3-2*x);};
function apply(source,other,step,weight){
 const {points,angles}=geometry(0,step/48),[ex,ey]=points[1];
 const ax=Math.cos(angles[1]),ay=Math.sin(angles[1]);
 const output=crop(source,0,0,source.width,source.height);
 const profile=stations.map(d=>{
   const a=span(source,points[1],angles[1],d/length);
   const b=span(other,points[1],angles[1],d/length);
   const ca=(a.max+a.min)/2,cb=(b.max+b.min)/2;
   const dilation=clamp(weight*(b.width/a.width-1),-widthLimit,widthLimit);
   const shift=clamp(weight*(cb-ca),-shiftLimit,shiftLimit);
   return {d,dilation,offset:shift-ca*dilation};
 });
 function coefficients(d){
   let hi=1;while(hi<stations.length-1&&d>stations[hi])hi++;
   const lo=hi-1,ratio=clamp((d-stations[lo])/(stations[hi]-stations[lo]),0,1);
   const blend=(key)=>profile[lo][key]+ratio*(profile[hi][key]-profile[lo][key]);
   const mask=ease((d-band[0])/(band[1]-band[0]))*ease((band[3]-d)/(band[3]-band[2]));
   return [1+mask*blend('dilation'),mask*blend('offset')];
 }
 const changes={pixels:0,maxDisplacement:0,minStretch:1,maxStretch:1,strains:[],minAcross:1,maxAcross:1};
 const width=source.width;
 for(let y=Math.floor(ey-95);y<=Math.ceil(ey+235);y++)for(let x=Math.floor(ex-85);x<=Math.ceil(ex+235);x++){
   const dx=x-ex,dy=y-ey,d=dx*ax+dy*ay,k=-dx*ay+dy*ax;
   if(d<=band[0]||d>=band[3]||Math.abs(k)>88)continue;
   const [scale,offset]=coefficients(d),srcK=(k-offset)/scale,delta=srcK-k;
   if(Math.abs(delta)<.0001)continue;
   const u=x-delta*ay,v=y+delta*ax,ix=Math.floor(u),iy=Math.floor(v),at=4*(y*width+x);
   let alpha=0,r=0,g=0,b=0;
   for(let yy=iy;yy<=iy+1;yy++)for(let xx=ix;xx<=ix+1;xx++){
     const i=4*(yy*width+xx),w=source.data[i+3]*(1-Math.abs(xx-u))*(1-Math.abs(yy-v));
     alpha+=w;r+=source.data[i]*w;g+=source.data[i+1]*w;b+=source.data[i+2]*w;
   }
   if(alpha<.5)output.data.fill(0,at,at+4);
   else{output.data[at]=Math.round(r/alpha);output.data[at+1]=Math.round(g/alpha);output.data[at+2]=Math.round(b/alpha);output.data[at+3]=Math.round(alpha);}
   if(!source.data.subarray(at,at+4).equals(output.data.subarray(at,at+4)))changes.pixels++;
   if(alpha<248)continue;
   changes.maxDisplacement=Math.max(changes.maxDisplacement,Math.abs(delta));
   changes.minAcross=Math.min(changes.minAcross,scale);changes.maxAcross=Math.max(changes.maxAcross,scale);
   const [qs,hs]=coefficients(d+.5),[qp,hp]=coefficients(d-.5);
   const shear=srcK*(qs-qp)+hs-hp,trace=1+shear*shear+scale*scale;
   const smax=Math.sqrt((trace+Math.sqrt(Math.max(0,trace*trace-4*scale*scale)))/2),smin=scale/smax;
   changes.minStretch=Math.min(changes.minStretch,smin);changes.maxStretch=Math.max(changes.maxStretch,smax);
   changes.strains.push(Math.max(smax-1,1-smin));
 }
 changes.strains.sort((a,b)=>a-b);
 changes.p95Strain=changes.strains[Math.floor(changes.strains.length*.95)]||0;delete changes.strains;
 return {output,changes};
}
module.exports={apply,ease,stations,band,widthLimit,shiftLimit,length};
