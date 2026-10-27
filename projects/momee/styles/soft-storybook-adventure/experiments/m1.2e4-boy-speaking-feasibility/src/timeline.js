(() => {
  const short = [[300,445],[620,805]];
  const long = [[300,455],[625,745],[940,1140],[1275,1415],[1780,1950],[2145,2275]];
  const durations = {short:1400,long:2900,combined:2900,blink:BlinkTiming.manualEnd,auto:Infinity};
  function state(mode, elapsed) {
    const cues = mode==='short' ? short : long;
    const speaking = mode==='short' || mode==='long' || mode==='combined';
    const open = speaking && cues.some(([start,end])=>elapsed>=start && elapsed<end);
    const blinkMode = mode==='blink'?'manual':'auto';
    const closed = (mode==='combined' || mode==='blink' || mode==='auto') && BlinkTiming.frame(blinkMode,elapsed)==='closed';
    return (closed?'closed':'eyes')+'-'+(open?'open':'rest');
  }
  globalThis.SpeechTiming={short,long,durations,state};
})();
