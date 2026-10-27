# M1.2F3 · Girl B isolated blink

Open [the interactive preview](index.html) in a desktop browser with the sibling repositories in their usual workspace locations. It opens directly from disk. All nine views show the same blink at 206, 176 and 132 px on cream, charcoal and the bedroom painting. **Blink once** starts a single closure. **Automatic** cycles through varied intervals. Replay restarts the selected mode. Pause, resume, quarter speed and the two frame-step controls support close inspection.

[Normal-speed recording](review/normal.webm) · [Quarter-speed recording](review/slow.webm) · [132 px comparison](review/gameplay-132.png)

## Owner review

**The isolated blink passes the experimental desktop checks.** At 132 px both eyes close together and reopen to Girl B's original sideways gaze. The shorter viewer-right lid stays clear of the temple hair. The original blush, brows, fringe, smile and planted shoes hold throughout. F2's faint flecks above the viewer-left blush are visible in its enlarged native artwork. They did not form a second lid or produce a distracting flash in either recording. The longer quarter-speed closure makes the two separate paintings easier to distinguish. [Normal-speed transition details](review/normal-transitions.png) · [Quarter-speed transition details](review/slow-transitions.png) · [F2 native eyelid inspection](../m1.2f2-girl-closed-eye-artwork/review/eyelids-and-boundaries-2x.png)

Keep the shared **115 ms** closure. The manual blink starts at 150 ms, reopens at 265 ms and finishes at 950 ms. Automatic starts are 1.35, 5.25, 10.40 and 14.00 seconds in a 17.40-second cycle. Onset intervals range from 3.60 to 5.15 seconds. A step advances the playhead by one sixtieth of a second. The ¼× setting gives a nominal 460 ms visible closure, subject to display-frame boundaries.

## Implementation and integrity

The F3 adapter extends F1's Girl B registration with the one approved F2 closed frame. Only `open/resting` and `closed/resting` resolve. The preview imports F0's single and automatic clips, elapsed-time sampler, playhead, frame resolver and placement function. E2 supplies the inspection layout and capture procedure. Phaser 4.2.1 swaps preloaded textures at the requested standing sizes.

Both registered source PNGs are 1055 × 1491. Their crop begins at (136, 111), measures 737 × 1289 and shares the sole anchor (504.5, 1400). The rendered figures measure 118 × 206, 101 × 176 and 75 × 132. Comparing source RGBA found 13,560 changed RGB pixels, all inside F1's eye mask, and zero alpha differences. F2's measured eyelid-center line rises 7.263° toward viewer-right.

The open, closed and reopened Phaser canvases each matched an independent rasterization of the corresponding approved painting with zero differing pixels. At the three sizes, 383, 282 and 185 displayed pixels respectively changed per figure, within the resampled eye regions. Sprite position, scale, rotation and opacity held through every recorded transition. Texture objects stayed identical across 100 repeated blinks, with zero texture additions during those cycles and both captures.

The native checks verified eight upstream inventories plus the inputs recorded in F2's provenance. They also checked the runtime adapter's source hashes. Deterministic checks covered both edges of every auto closure across three cycles, manual boundaries, frame stepping, pause and replay. The movie verifier classified each eye separately in every one of the nine views. Both eyes agreed across the sampled playback frames, including the first reopened frame. Exact pixel comparisons use the live canvas because WebM encoding is lossy. [Native and rendered checks](review/verification.json) · [Decoded movie measurements](review/decoded-playback.json)

## Desktop performance

Local headless Chromium 156.0.8078.4, Phaser Canvas, device scale 1, nine simultaneous figures. Phone portrait and landscape were represented by their standing sizes on desktop. Physical-phone performance remains unmeasured.

| Recording | Rendered frames | Mean fps | Median interval | 95th percentile | Longest interval | Intervals over 25 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Automatic, 1× | 416 | 60.00 | 16.7 ms | 17.3 ms | 17.8 ms | 0 |
| Single blink, ¼× | 233 | 60.00 | 16.7 ms | 17.3 ms | 17.6 ms | 0 |

The normal recording shows two closures, about 117 and 100 ms. The quarter-speed recording shows one closure lasting about 450 ms. The differences from the logical duration reflect sampling at display frames.

## Exact file inventory

| File | Contents |
| --- | --- |
| `index.html` | Interactive preview and controls |
| `src/browser.ts` | Girl B adapter and F0 imports |
| `src/preview.js` | Phaser rendering and control bindings |
| `preview.bundle.js` | Browser build of the adapter and shared F0 functions |
| `tsconfig.json` | Experimental TypeScript build settings |
| `checks/build.cjs` | Type-check and build with existing workspace tooling |
| `checks/verify.cjs` | Hash, registration, render, timing and texture checks, capture and review sheet generation |
| `checks/playback.cjs` | Decode both movies, inspect each eye and verify replay |
| `review/normal.webm` | Two automatic blinks at normal speed |
| `review/slow.webm` | One manual blink at quarter speed |
| `review/neutral-closed-neutral.png` | Registered sequence at three standing heights |
| `review/gameplay-132.png` | Smallest-size comparison on all three grounds |
| `review/eyelids-and-fringe.png` | Enlarged live-rendered upper face through the blink |
| `review/normal-transitions.png` | Five decoded 132 px bedroom face samples at the first automatic blink |
| `review/slow-transitions.png` | Corresponding samples from the quarter-speed movie |
| `review/verification.json` | Source, timing, native pixel, display pixel and performance measurements |
| `review/decoded-playback.json` | Movie transitions, sampled counts, eye agreement and replay check |
| `README.md` | Findings, reproduction and owner review |
| `SHA256SUMS` | Digests of the other eighteen files |

Run `shasum -a 256 -c SHA256SUMS` from this directory for a read-only audit. To reproduce the preview and measurements locally, run `node checks/build.cjs`, `node checks/verify.cjs`, then `node checks/playback.cjs`. The capture checks refresh the F3 review outputs and their timing measurements may differ between runs.

After owner review, the smallest next facial-expression milestone is one static, subtle small-open mouth against Girl B's existing smile using the F1 mouth region. Judge the pair at 132 px before considering a speaking test.
