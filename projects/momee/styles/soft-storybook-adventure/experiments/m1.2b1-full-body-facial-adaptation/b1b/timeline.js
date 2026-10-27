// Milliseconds, sampled from a single elapsed clock at every display size.
const speakingStudy = (() => {
  const cues = [
    ['neutral', 500], ['small', 125], ['wide', 180], ['small', 115], ['neutral', 380],
    ['small', 105], ['wide', 145], ['small', 115], ['neutral', 480],
    ['blink', 115], ['neutral', 740]
  ];
  const period = cues.reduce((sum, cue) => sum + cue[1], 0);
  function sample(elapsed) {
    let t = elapsed % period;
    for (const [frame, duration] of cues) {
      if (t < duration) return frame;
      t -= duration;
    }
    return 'neutral';
  }
  return { cues, period, sample };
})();
