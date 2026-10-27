# M1.2E2 verification

**Result.** Boy B's isolated blink passes the registration, pixel, playback and timing checks on the tested Chromium desktop renderer. The 115 ms closure is suitable for owner visual review.

## Source and registration

The E0, E1 and D3 checksum inventories passed before and after capture (14, 12 and 10 entries). Boy B's canonical D0 original and the room plate also matched D3. Full SHA-256 values are in [verification.json](review/verification.json).

| Input | Path from E2 |
|---|---|
| Canonical Boy B | ../m1.2d0-first-child-shape-first-gouache/originals/B.png |
| Family registry | ../m1.2d3-family-visual-checkpoint/selection.json |
| Registered neutral | ../m1.2e0-boy-neutral-blink-mask/neutral/registered.png |
| Registration | ../m1.2e0-boy-neutral-blink-mask/evidence/registration.json |
| Eye support | ../m1.2e0-boy-neutral-blink-mask/masks/combined.png |
| Approved closed frame | ../m1.2e1-boy-closed-eye-artwork/registered-closed.png |
| Bedroom | ../../../../review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png |

Both expression sources are 1010 × 1557. The same standing crop starts at (172, 31) and measures 647 × 1474. The display textures are 90 × 206, 77 × 176 and 58 × 132. Each pair shares one integer bottom anchor per cell. The scene loads both paintings once and prefilters the six display textures at startup.

At native resolution 17,850 pixels differ, all within the E0 combined eye support. Every alpha byte matches. At display size, the neutral, closed and reopened canvases each matched their independently rasterized reference with zero mismatched RGBA pixels. Neutral-to-closed changes measured 381, 324 and 171 displayed pixels at the three respective heights on each ground. All differences fell inside the projected eye rectangles including a two-display-pixel resampling allowance. No sprite changed its position, origin, size, rotation or opacity between the tested states. Reopening restored the exact registered neutral rendering.

## Timing and actual playback

Manual closure occupies [150, 265) ms. Playback returns to the neutral painting at 265 ms and ends paused at 950 ms. Automatic closure starts at 1350, 5250, 10400 and 14000 ms of a repeating 17400 ms cycle. Onset-to-onset gaps are 3.90, 5.15, 3.60 and 4.75 seconds. Elapsed time selects the frame directly. Tests sampled the boundaries across three cycles. Frame stepping crosses the reopening correctly, and elapsed time holds while paused.

| Capture | Rendered frames | Average fps | Median interval | 95th percentile | Longest interval | Intervals over 25 ms |
|---|---:|---:|---:|---:|---:|---:|
| Normal automatic, 6.92 s | 416 | 60.00 | 16.7 ms | 18.2 ms | 18.7 ms | 0 |
| Manual at ¼×, 3.87 s | 233 | 60.02 | 16.7 ms | 18.2 ms | 18.6 ms | 0 |

The two normal-speed closures occupied 101 and 101 ms in the saved video. The quarter-speed closure occupied 449 ms. The logical interval stays at 115 ms, with its visible boundaries rounded to available frames. A second browser pass played the encoded movies and classified the eyes against the open and closed rendered references. All nine cells agreed on all 410 sampled normal-speed frames and all 226 sampled slow frames. Both clips ended open. The renderer logged zero texture additions during capture. A further 100 blink cycles preserved the same texture objects and count.

## Visual findings and limits

At 132 px the dark open eyes give way together to two lighter, sloped eyelid strokes. The smile and cheek paint hold through the switch. The bedroom has the most background detail, but the expression is still readable against the hair and skin. At 176 and 206 px the lid angle is easier to inspect. The cropped fringe, brows, head silhouette and planted shoes remain steady on all three grounds. There is no intervening bright or displaced frame in the captured sequences. The accepted lower-eye traces are more apparent on a held closed frame than during the short blink.

These results cover local headless Chromium 156.0.8078.4 with the Phaser 4.2.1 Canvas renderer at device scale 1. Phone layouts were checked at their established standing heights. Physical phones, other browser engines and production gameplay performance remain unmeasured. The WebM files are lossy visual records. Exact pixel claims come from the source PNGs and live canvas buffers.

**Next milestone after owner approval.** Test a single registered resting-mouth still for Boy B against his existing open smile at 132 px. That small comparison would establish whether a future speaking pair is readable while retaining his grin and cheek texture.
