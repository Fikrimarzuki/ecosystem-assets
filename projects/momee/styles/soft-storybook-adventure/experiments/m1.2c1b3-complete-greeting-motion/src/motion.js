// One source clock for the arm, the C1b1 wrist sequence and the C0 facial cues.
const GreetingMotion = (() => {
  const ranges = {full:[0,7400], combined:[0,7400], release:[400,1080], lower:[1080,1980],
    upper:[1980,2940], wave:[2940,4880], reverse:[4660,7400], supported:[0,1080]};
  const keys = [[400,0,0],[1080,48,.05],[1980,96,.052],[2940,144,0]];
  function lift(t){
    if(t<=keys[0][0])return 0;
    for(let i=1;i<keys.length;i++){
      const [end,b,v1]=keys[i], [start,a,v0]=keys[i-1];
      if(t>end)continue;
      const dt=end-start,p=(t-start)/dt,q=1-p;
      return Math.round((1+2*p)*q*q*a+p*q*q*dt*v0+p*p*(3-2*p)*b-p*p*q*dt*v1);
    }
    return 144;
  }
  function sample(mode,elapsed){
    const [from,to]=ranges[mode],time=Math.min(to,Math.max(from,from+elapsed));
    let progress=time,angle=0;
    if(time>4880)progress=2940-(time-4880)*2540/2170;
    let tile=lift(progress),stage=tile===0?'Rest':tile<48?'Outward release':tile===48?'Small release':
      tile<96?'Opening the hand':tile===96?'Intermediate':tile<144?'Lifting the palm':'Raised greeting';
    if(time>=3080 && time<=4630){
      const wave=WaveStudy.sample('wave',1,1520+time-3080);
      angle=wave.angle;tile=156+Math.round(angle*2);stage='Wrist wave';
    }
    const face=MomMotion.sample('idle',time);
    const envelope=Math.min(1,(7400-time)/450);
    return {time,tile,angle,stage,face:mode==='combined'?face.frame:'neutral',
      scaleY:mode==='combined'?1+(face.scaleY-1)*envelope:1,duration:to-from,ended:time>=to};
  }
  return {ranges,sample};
})();
