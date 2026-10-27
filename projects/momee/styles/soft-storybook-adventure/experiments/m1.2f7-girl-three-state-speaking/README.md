# M1.2F7 · Girl B three-state speaking

**A. Three-state speaking passes for basic stylized dialogue in this experimental preview.** In the normal-speed 132 px comparison, F5 widens to the same upturned smile on every beat. F7's compact coral opening reads as a quiet syllable. On beat five, after the pause, the wider smile gives the line one warm accent. The sixth beat returns to the smaller opening and the face settles back into the listening smile. [Watch the paired 132 px recording](review/long-132.webm) · [Inspect the decoded bedroom sequence](review/long-comparison-132.png)

## Owner review

Open [the Phaser preview](index.html) directly in the workspace at 100% browser zoom. Each ground has F5 on the left and F7 on the right. All 18 figures use one playhead. Select short, long, blink or combined playback. Pause, replay, quarter speed and stepping by 1/60 second are available. The three rows are 206, 176 and 132 px standing height.

The short F5 reply still works as a cheerful acknowledgment. The F7 reply reads more quietly. In the long example, the first four F7 openings remain perceptible on cream, charcoal and the bedroom. The change is modest at 132 px and easiest to see around the center of the mouth. The difference between the first four beats and the wider fifth beat survives at normal speed. Across the whole face, Girl retains her gentle expression. [Short at 1×](review/short.webm) · [Long at 1×](review/long.webm)

The fourth beat overlaps the blink. Girl closes her eyes on the small opening at 1350 ms. Her mouth settles at 1415 ms while the eyes are still closed. At 1465 ms her sideways gaze returns on the resting smile. The temple hair, blush, head and feet remain steady. I saw no intervening flash or displacement. [Combined at 1×](review/combined.webm) · [Combined at ¼×](review/slow.webm) · [Six approved facial combinations](review/six-states-132.png)

## Controlled comparison

| Clip | Duration | Open-mouth windows in elapsed milliseconds |
| --- | ---: | --- |
| Short | 1,400 ms | [300, 445) |
| Long and combined | 2,900 ms | [300, 455), [625, 745), [940, 1140), [1275, 1415), **[1780, 1950)**, [2145, 2275) |

Both columns use F4 resting artwork for pauses. F5 uses the original cheerful smile on every opening. F7 uses F6 for ordinary beats and the original smile only during the bold fifth window. The short sequence retains F5's single beat. F3's shared 115 ms blink remains in place. The left column resolves to the same source file and SHA-256 as the original F5 adapter at every tested millisecond.

The F7 adapter inherits Girl's registration and approved source map from F5. F0 supplies cue sampling, elapsed-time control, pose resolution and sole placement. The six poses point directly to the approved F1, F2, F4 and F6 PNG files. Boy B's E6 comparison supplied the side-by-side review method and fifth-beat accent convention.

## Integrity and rendering

- Twelve upstream checksum inventories passed. The native frames share the 1055 × 1491 canvas, crop (136, 111, 737, 1289) and sole anchor (504.5, 1400). Relative to open-eyed rest, the ordinary mouth changes 633 native RGB pixels and the cheerful mouth changes 1,168. Each closed-eye counterpart has exactly 13,560 eye-pixel changes. Eye and mouth supports are disjoint. Alpha and out-of-mask changes are zero.
- The short and long windows, clip duration, and blink events were checked against the F5 implementation. All sampled paired canvases matched independent rasterizations of their registered sources. The final long rest also matched the starting render pixel for pixel.
- At 132 px, the Phaser-rendered ordinary opening changes 19 pixels from rest. Comparing ordinary with cheerful changes 25 pixels on each ground. The visual judgment above comes from the timed sequence. These counts describe how small the marks are at this scale.
- Independent video playback identified both characters' eye/mouth states on all three 132 px grounds. All expected transitions were present in order. The samples covered 87 short, 171 long, 154 combined and 702 quarter-speed frames, with zero cross-background disagreements. A further 162 samples verified the dedicated 132 px movie.
- One hundred repeated sequences preserved the texture objects and added zero textures. Sprite transforms were stable throughout all four captures. Frame stepping crossed the mouth change within the blink, pause held its elapsed time, and replay restored the initial state. [Source hashes and schedules](review/integrity.json) · [Render and performance checks](review/verification.json) · [Decoded movies](review/decoded.json)

## Desktop performance

Phaser 4.2.1 Canvas, local headless Chromium 156.0.8078.4, device scale 1 and 18 visible figures. Physical-phone performance and alignment to recorded speech remain unmeasured.

| Capture | Rendered frames | Mean fps | Median interval | 95th percentile | Maximum |
| --- | ---: | ---: | ---: | ---: | ---: |
| Short, 1× | 89 | 60.01 | 16.6 ms | 17.6 ms | 17.7 ms |
| Long, 1× | 184 | 59.99 | 16.7 ms | 17.5 ms | 17.7 ms |
| Combined, 1× | 184 | 59.99 | 16.7 ms | 17.4 ms | 17.7 ms |
| Combined, ¼× | 713 | 60.00 | 16.7 ms | 17.4 ms | 17.9 ms |

## Exact inventory

| File | Contents |
| --- | --- |
| `index.html` | Standalone interactive comparison |
| `src/browser.ts` | Six-state Girl adapter and shared cue imports |
| `src/preview.js` | Paired Phaser scene and controls |
| `preview.bundle.js` | Browser bundle for direct opening from disk |
| `tsconfig.json` | Type checking configuration |
| `checks/build.cjs` | Type check and local bundle build |
| `checks/integrity.mjs` | Native, hash, registration and F5 timing checks |
| `checks/capture.cjs` | Live rendering, reference comparisons and video capture |
| `checks/playback.cjs` | Decode movies, classify paired states and review the smallest row |
| `review/short.webm` | Synchronized short replies at 1× |
| `review/long.webm` | Synchronized six-beat long utterances at 1× |
| `review/combined.webm` | Long utterances with the approved blink |
| `review/slow.webm` | Complete combined sequence at ¼× |
| `review/long-132.webm` | Actual-size 132 px row from the normal-speed long movie |
| `review/six-states-132.png` | Six rendered eye/mouth combinations on three grounds |
| `review/long-comparison-132.png` | Timed bedroom samples from the two recorded figures |
| `review/integrity.json` | Upstream hashes, approved frames, pixel checks and schedules |
| `review/verification.json` | Timing, texture reuse and live pixel comparisons |
| `review/decoded.json` | Movie sample counts and detected transitions |
| `README.md` | Review, findings and inventory |
| `SHA256SUMS` | Digests of the other twenty files |

For a read-only audit, run `shasum -a 256 -c SHA256SUMS` in this directory. To reproduce with the existing workspace tooling, run `node checks/build.cjs`, `node checks/integrity.mjs`, `node checks/capture.cjs` and `node checks/playback.cjs` in order. Measurements and movie digests vary on recapture.

**Owner decision:** After visual approval, close Girl B's foundational facial-animation work. Dad B's neutral registration is the recommended next milestone.
