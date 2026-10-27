// All cue times and clip lengths are milliseconds. One sample drives every view.
const MomMotion = (() => {
  const durations = { idle: 12000, blink: 1400, talk: 2500, combined: 12000 };
  const blinks = [[900, 115], [5940, 105], [9870, 120]];
  // Onset, opening in-between, wide hold, closing in-between.
  const phrase = [[0, 125, 180, 115], [800, 105, 145, 115]];

  function mouthAt(time) {
    for (const [onset, opening, wide, closing] of phrase) {
      const age = time - onset;
      if (age < 0) break;
      if (age < opening) return 'mouth-small';
      if (age < opening + wide) return 'mouth-wide';
      if (age < opening + wide + closing) return 'mouth-small';
    }
    return 'neutral';
  }

  function sample(mode, elapsed) {
    const looping = mode === 'combined' || mode === 'idle';
    const duration = durations[mode];
    const t = looping ? elapsed % duration : Math.min(duration, elapsed);
    let frame = 'neutral';
    if (mode === 'talk') frame = mouthAt(t - 400);
    if (mode === 'combined') frame = mouthAt(t - (t < 6500 ? 1700 : 7100));
    const cues = mode === 'blink' ? [[480, 115]] : blinks;
    if (mode !== 'talk' && cues.some(([start, hold]) => t >= start && t < start + hold)) frame = 'blink';
    // Three four-second breaths per combined loop. Both joins have zero velocity.
    const cycle = t % 4000;
    const phase = cycle < 1650 ? cycle / 1650 : (4000 - cycle) / 2350;
    const breath = looping ? .001 * (1 - Math.cos(Math.PI * phase)) : 0;
    return { frame, scaleY: 1 + breath, t, duration, ended: !looping && t === duration };
  }
  return { sample };
})();
