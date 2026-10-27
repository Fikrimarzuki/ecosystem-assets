# Boy B isolated blink · M1.2E2

Open [the Phaser preview](index.html) directly from this checkout. It uses the existing Phaser 4.2.1 runtime in the sibling app-momee checkout. The three rows show 206, 176 and 132 px standing heights. Each row uses the same sole line across cream, charcoal and the existing Momee bedroom. View at 100% browser zoom for the intended sizes.

**Automatic** repeats four blink intervals. **Blink once** starts a single blink with a 150 ms neutral lead-in. Both modes hold the closed painting for 115 ms of timeline time. **Pause** freezes the current state, **Resume** continues it, and **Replay** restarts the selected mode at the selected speed. The speed menu offers 1× and ¼×. The two frame buttons pause and move the timeline by 1/60 second. A reduced-motion preference starts the preview paused.

## Owner review

Watch the [normal-speed recording](review/normal.webm) for the two automatic blinks, then the [quarter-speed recording](review/slow.webm) for the close and reopen. Compare the [132 px views on all three backgrounds](review/gameplay-132.png) and the [three-height frame sequence](review/neutral-closed-neutral.png).

The closed lids follow the head tilt. At 132 px the eyes briefly close while the grin, fringe and feet hold their positions. The faint lower-eye paint from E1 is easiest to pick out while paused. The sampled playback shows one closure and one reopening per blink. The two-painting switch becomes clear at quarter speed. The technical checks pass for this experimental preview. Owner review is pending.

## Files

| Path | Purpose |
|---|---|
| index.html | Standalone preview and playback controls |
| src/preview.js | Phaser scene, artwork loading, registration and playback controls |
| src/preview.css | Preview layout |
| src/timeline.js | Deterministic eye-state selection and timing |
| checks/verify.cjs | Source checks, independent pixel comparison, Phaser controls, recording and inspection-sheet capture |
| checks/playback.cjs | Independent decode and eye-state check on both saved movies |
| review/normal.webm | Normal-speed automatic playback |
| review/slow.webm | Quarter-speed manual playback |
| review/neutral-closed-neutral.png | Three-height inspection sheet on cream |
| review/gameplay-132.png | Actual-size neutral, closed and reopened states on all three grounds |
| review/verification.json | Hashes, changed pixels, transform and allocation checks, frame intervals |
| review/decoded-playback.json | Presented-frame counts and eye-state transitions from the movie decoder |
| verification.md | Timing, visual findings, source registration, test limits and recommendation |
| SHA256SUMS | SHA-256 inventory of all other E2 files |
| README.md | Controls and file inventory |

To verify the delivered files in place, run `shasum -a 256 -c SHA256SUMS` from this directory. To make a fresh measurement, run `node checks/verify.cjs` then `node checks/playback.cjs` from a separate copy with the same relative checkout layout. A fresh run writes new review files and its measured timings and recording hashes will differ.
