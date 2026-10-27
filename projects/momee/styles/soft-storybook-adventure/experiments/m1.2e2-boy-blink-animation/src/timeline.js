(() => {
  const hold = 115;
  const manualStart = 150;
  const manualEnd = 950;
  const intervals = [3900, 5150, 3600, 4750];
  const period = intervals.reduce((a,b)=>a+b,0);
  const starts = [1350];
  for(const gap of intervals.slice(0,-1)) starts.push(starts.at(-1)+gap);
  function frame(mode,time){
    const phase = mode === 'manual' ? time : time % period;
    const cues = mode === 'manual' ? [manualStart] : starts;
    return cues.some(t=>phase>=t && phase<t+hold) ? 'closed' : 'neutral';
  }
  globalThis.BlinkTiming={frame,hold,manualStart,manualEnd,period,starts};
})();
