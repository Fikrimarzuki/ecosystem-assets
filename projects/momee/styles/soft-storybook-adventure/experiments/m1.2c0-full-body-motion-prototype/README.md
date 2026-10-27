# Momee M1.2C0 · Standing Mom in motion

**Experimental prototype for owner review.** Open [the interactive preview](index.html) in a browser from this checkout. It uses the existing Phaser 4.2.1 installation in the sibling app-momee repository and the four verified PNGs from B0, B1a and B1b. The [12-second recording](review/combined.webm) also plays independently of the checkout.

The three figures run in sync at 299, 255 and 191 CSS px standing height at 100% browser zoom. Idle and Combined loop. Blink plays one closure; Talk plays two speaking beats and settles on neutral. Pause holds the playhead, Resume continues, and Replay starts the selected mode at zero. The preview suspends elapsed time in a hidden tab and initially pauses when the device requests reduced motion.

## Motion design

| Motion | Implementation and review |
| --- | --- |
| Breathing | One slow vertical scale change about the bottom of the shoes. The four-second cycle rises over 1.65 s and settles over 2.35 s with zero velocity at both ends. At maximum inhale the scale is 1.002. Width and horizontal position stay fixed. Intended crown travel is 0.60, 0.51 and 0.38 CSS px. The effect is faintest at 191 px. |
| Blink | The single-blink control holds the approved drawing for 115 ms. In Combined, closures start at 0.90, 5.94 and 9.87 s and last 115, 105 and 120 ms. The varying gaps leave time for the eye to reopen fully. Two eye drawings give a crisp closure. |
| Talk | Neutral → small → wide → small → neutral. Opening, wide hold and release last 125/180/115 ms on the first beat and 105/145/115 ms on the second. The shallow opening makes a visible intermediate step, while the deeper shape carries the clearest speaking cue at 191 px. This silent gesture has a repeatable rhythm. |
| Combined | One elapsed-time sample chooses the breathing scale and face for all three figures. Blinks occur in speech rests so the four approved frames suffice. The loop closes at the breathing baseline and neutral expression. |

Each complete frame uses the same 637 × 1446 source rectangle at (191, 64) on the registered 1024 × 1576 canvas. The last included row is the sole row at y = 1509. The three display textures per frame are filtered once during preload at twice display resolution. Each Phaser Image keeps a bottom-center origin and the same screen position through every expression change. Horizontal placement within the sole line has no effect on a vertical-only transform.

## Limits and reuse

The breathing test moves the complete painted figure together. B0 records unfinished neck and rear hair beneath the head and blouse, hidden shoulders beneath sleeves, and missing hip, knee and ankle overlaps. Independent joint movement would uncover those areas. The floor test establishes stable neutral contact during breathing; stepped or lifted feet remain untested. The speech and blink tests use successive expressions. The skin and paint belong to the existing approved frames.

For later gameplay, reuse [the elapsed-time sampler](src/timeline.js), the common crop and sole origin, and the single texture swap in [the Phaser scene](src/preview.js). A scene needs one display image per character and only the textures for the chosen display scale. Feed scene-active elapsed time to the sampler so pause and visibility changes preserve phase. Keep the three-size layout, review instrumentation and recording harness in this experiment.

## Review materials

- [Interactive preview](index.html), [layout and controls](src/preview.css), [scene code](src/preview.js), and [motion definitions](src/timeline.js).
- [Full screenshot](review/preview.png) and individual views at [299 px](review/size-299.png), [255 px](review/size-255.png) and [191 px](review/size-191.png).
- [Combined recording](review/combined.webm) and [191 px samples taken from the running loop](review/motion-samples-191.png).
- [Verification and performance findings](verification.md), [raw measurements and input digests](review/verification.json), and [browser verification script](checks/verify.cjs). Running `node checks/verify.cjs` in this directory uses the installed Playwright and Chromium and refreshes the review captures.
- [Checksums](SHA256SUMS) cover the files delivered in this experiment.

The working tree gained only this untracked experiment in ecosystem-assets. Eight earlier untracked experiments remain. Both ecosystem-skills and app-momee were clean at preflight. The prototype uses existing artwork throughout and ends at owner review.
