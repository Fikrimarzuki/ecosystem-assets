// Milliseconds. Each section ends at the last supported drawing.
const WaveStudy=(()=>{
  const ends=[1100,3270,4000],starts=[0,1100,3270];
  const eased=x=>{const p=Math.max(0,Math.min(1,x));return p*p*(3-2*p)};
  const wristKeys=[[1520,0],[1730,5.5],[2010,-4.5],[2250,0],[2490,4.5],[2790,-3.5],[3070,0]];
  function wrist(t){
    for(let i=1;i<wristKeys.length;i++){
      const [to,b]=wristKeys[i],[from,a]=wristKeys[i-1];
      if(t<=to)return a+(b-a)*eased((t-from)/(to-from));
    }
    return 0;
  }
  function sample(mode,section,elapsed){
    const idle=mode==='idle';
    const t=idle?elapsed%12000:Math.max(starts[section],Math.min(ends[section],elapsed));
    const face=MomMotion.sample(mode==='combined'?'combined':'idle',t);
    let tile=0,stage='Rest',angle=0;
    if(!idle&&section===0&&t>450){tile=Math.round(48*eased((t-450)/650));stage='Arm release';}
    if(!idle&&section===1){angle=Math.round(wrist(t)*2)/2;tile=61+angle*2;stage=t<1520||t>=3070?'Greeting hold':'Wrist wave';}
    if(!idle&&section===2){tile=Math.round(48*(1-eased((t-3270)/620)));stage=tile?'Return from release':'Rest';}
    return {t,tile,angle,stage,scaleY:mode==='wave'?1:face.scaleY,face:mode==='wave'?'neutral':face.frame,
      end:!idle&&t===ends[section],duration:idle?12000:4000};
  }
  return {sample,starts,ends};
})();
