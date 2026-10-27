// Both sides read the very same E4 schedule and E2 eye channel. Only
// the mouth assigned to an active speaking beat differs on the right.
(() => {
  const accent = SpeechTiming.long[4];
  function candidate(mode, elapsed) {
    const baseline = SpeechTiming.state(mode, elapsed);
    if (!baseline.endsWith('-open')) return baseline;
    const emphasized = mode !== 'short' && elapsed >= accent[0] && elapsed < accent[1];
    return emphasized ? baseline : baseline.replace('-open', '-small');
  }
  globalThis.ThreeStateSpeech = { candidate };
})();
