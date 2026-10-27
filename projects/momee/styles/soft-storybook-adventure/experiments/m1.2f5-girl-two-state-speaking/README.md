# M1.2F5 · Girl B two-state speaking

**Recommendation B. One additional small-open mouth is needed for ordinary dialogue.** At 132 px, the single coral opening in the short reply reads as a gentle acknowledgment. Over the six-beat phrase, the small upward smile widens and relaxes repeatedly. The rhythm is visible when watching her mouth, but the impression of speaking is weak when watching the full figure. This experiment stops at that finding. [Short reply at 1×](review/short.webm) · [Long utterance at 1×](review/long.webm) · [Bedroom sequence at 132 px](review/long-cadence-132.png)

## Interactive review

Open [index.html](index.html) directly in a desktop browser from the existing workspace. Use 100% browser zoom to see the intended standing heights. The preview starts at rest. Select **Short reply**, **Long utterance**, **Blink once**, **Automatic blink** or **Speech + blink**. Replay starts the selected clip again. Pause, resume, ¼× speed and single-frame stepping act on one F0 playhead. The nine figures share the same cue time.

The bottom row shows 132 px characters on cream, charcoal and the existing bedroom painting. At 206 and 176 px the coral interior is easier to follow. At 132 px the live-rendered open-mouth and resting tiles differ at 23 displayed pixels per ground. Four of those pixels differ by at least 40 levels in an RGB channel. All six opening and closing pairs still survive video encoding on all three backgrounds. This distinguishes legible state changes from the visual judgment about ordinary speech. [Four facial states on all three grounds](review/four-states-132.png)

The face stays gentle throughout. The hairline, cheeks, mouth center, body and soles stay steady, and the last frame settles exactly on the F4 listening smile. During the overlapping fourth beat the eyes close on the original smile. The mouth returns to rest while the eyes are still closed, then both eyes reopen onto that resting smile. No texture flash or extra expression appeared at either switch. [Combined recording](review/combined.webm) · [Combined at quarter speed](review/slow.webm)

Boy B's E4 comparison found that his broad grin gave every syllable an excited accent. E6 gave his ordinary beats a quieter opening. Girl's smile already stays gentle. Her limiting feature is the shallow opening and raised corners at the smallest size. The smallest useful addition would be **one modestly deeper central opening with less lift at the corners**, keeping F1's mouth center and painted palette. Keep the original smile for a cheerful reply. Owner review comes before any further artwork.

## Cues and source mapping

The adapter inherits F3's Girl B geometry and uses the elapsed-time sampler, frame resolver, placement and playhead from F0. It exposes four registered paintings. F4 supplies the two listening states. The original F1 smile and F2 blink supply the corresponding open-mouth states. The expressive slot is unavailable. For Girl, the fifth-beat emphasis flag is removed from a local copy of the six F0 beats. That beat uses the ordinary opening at its established time.

| Clip | Timeline |
| --- | --- |
| Rest | F4 listening smile, held |
| Short reply | 1,400 ms. The first E4/F0 opening runs from 300 to 445 ms. The second opening is omitted for the requested single rest → open → rest test. |
| Long | 2,900 ms. Open during [300,455), [625,745), [940,1140), [1275,1415), [1780,1950) and [2145,2275) ms. |
| Combined | Same long beats. F3's 115 ms blink runs from 1350 ms up to 1465 ms. |
| Blink only | F0 single closure at [150,265) ms, or the F3 automatic schedule in a 17,400 ms cycle. |

## Verification

- Ten upstream checksum inventories passed, including D3, E2, E4, E6 and F0–F4. The canonical Girl, bedroom plate, runtime adapter assets and masks were hash-checked. Both ready-made F4 combinations were used directly.
- All four native paintings share the 1055 × 1491 canvas, 737 × 1289 crop at (136,111) and sole anchor (504.5,1400). Comparing the registered files found 1,168 mouth pixels and 13,560 eye pixels changed. The masks are disjoint. Alpha differences and changes outside the authorized regions were zero.
- A fresh rasterization of each approved input matched the live canvas at the sampled rest, speech, overlap and final states across all nine views. The reopened, final resting canvas also matched the starting resting canvas pixel for pixel.
- The long and combined cue boundaries matched the E4 regression fixture. All four recordings showed the planned transition order. The independent video decoder sampled 80 short, 180 long, 177 combined and 700 quarter-speed frames. The three 132 px views agreed on the eye and mouth state at every sampled frame.
- One hundred repeated four-state sequences retained the same texture objects and allocated zero new textures. No sprite transform changed during the recordings. Pause, replay and frame-step checks passed. [Source and cue verification](review/integrity.json) · [Live renderer measurements](review/verification.json) · [Decoded recording checks](review/decoded.json)

## Desktop performance

Phaser 4.2.1 Canvas in local headless Chromium 156.0.8078.4, device scale 1, all nine figures displayed. The 132 px view models the established gameplay scale. Physical phones and recorded speech were outside this test.

| Recording | Frames | Mean fps | Median interval | 95th percentile | Maximum |
| --- | ---: | ---: | ---: | ---: | ---: |
| Short, 1× | 89 | 60.13 | 16.7 ms | 17.3 ms | 17.5 ms |
| Long, 1× | 185 | 60.00 | 16.7 ms | 17.5 ms | 17.6 ms |
| Combined, 1× | 184 | 60.00 | 16.7 ms | 17.3 ms | 17.6 ms |
| Combined, ¼× | 713 | 60.00 | 16.7 ms | 17.4 ms | 17.8 ms |

## Exact file inventory

| Path | Contents |
| --- | --- |
| `index.html` | Standalone controls and preview |
| `src/browser.ts` | Four-state adapter, supported cues and F0 imports |
| `src/preview.js` | Phaser scene and playback controls |
| `preview.bundle.js` | Built adapter and shared functions for direct browser use |
| `tsconfig.json` | TypeScript checking settings |
| `checks/build.cjs` | Type-check and rebuild |
| `checks/integrity.mjs` | Source hashes, native pixels, geometry and cue checks |
| `checks/capture.cjs` | Live rendering, control checks and four captures |
| `checks/playback.cjs` | Independent video playback and eye/mouth classification |
| `review/short.webm` | Single cheerful reply |
| `review/long.webm` | Six-beat speaking test |
| `review/combined.webm` | Six beats with the approved blink |
| `review/slow.webm` | Full combined sequence at ¼× |
| `review/four-states-132.png` | Four rendered facial states at 132 px on the three grounds |
| `review/long-cadence-132.png` | Actual-size bedroom samples from the decoded long recording |
| `review/integrity.json` | Source digests, masks, placement and logical schedules |
| `review/verification.json` | Render comparisons, texture and frame-interval measurements |
| `review/decoded.json` | Sample counts and measured movie transition times |
| `README.md` | Review findings and inventory |
| `SHA256SUMS` | Digests of the other nineteen files |

For a read-only audit, run `shasum -a 256 -c SHA256SUMS` in this directory. To reproduce with the existing workspace dependencies, run `node checks/build.cjs`, `node checks/integrity.mjs`, `node checks/capture.cjs` and `node checks/playback.cjs` in order. Fresh recordings have run-specific frame intervals and file hashes.
