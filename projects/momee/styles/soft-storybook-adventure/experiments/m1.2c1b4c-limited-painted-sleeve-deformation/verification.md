# M1.2C1b4c verification

## One bounded trial

We reused the C1b4b lower arc with 49 registered samples, the three painted keys at 0, 24 and 48, and the original painting exchanges at 12 and 36. Outward travel takes 900 ms and return travel approximately 769 ms. The display adds 230 ms inspection holds. The forearm length is 221.27 native pixels. The elbow and wrist coordinates in each sample come from the existing C1b3 geometry. One elapsed clock controls both columns and all three heights.

For each non-key pose, five sections perpendicular to the forearm measure the extents of the current painting and its neighboring painting, at the same joint positions. The stations are 32, 58, 94, 121 and 155 native px from the elbow. Two corrections drive the warp at each station, a transverse width adjustment capped at ±18% and a center offset capped at ±4 native px. These values are derived from the two outlines. They are sampled measurements, with no individually animated mesh handles.

The target moves between the two outlines with a cubic smoothstep across the 24-sample interval. Either painting receives the fraction needed to approach that target while it is displayed. Linear spatial interpolation connects the measured stations. The influence rises smoothly from zero at 12 px past the elbow to full strength at 55 px, holds through 140 px, and returns to zero at 166 px. This leaves about 55 px before the wrist rigid. All motion outside this band follows the original C1b4b sample. The registered keys bypass the warp. A single alpha-weighted bilinear sample reads the selected painting. The body, shoulder, elbow core, cuff, hand and fingers receive the original paint. [Warp](checks/deform.cjs) · [Frame construction and checks](checks/build.cjs)

## Silhouette and paint

The reported maxima compare all 48 neighboring frame pairs. The wider survey covers 44 sections from 8% to 94% of forearm length, spaced every 2%. Width is occupied length at half alpha, measured to native pixel precision in the moving limb’s local coordinates. The figures at gameplay scale are projections using the 1446 px standing crop. C1b4b’s earlier 28 px release-side figure measured the two paintings at identical joint positions. Here the baseline gives 27 px at the middle in adjacent moving samples and 28 px elsewhere on the sleeve.

| Section along the forearm | Baseline maximum step, native px | Deformed maximum step, native px |
|---|---:|---:|
| 10% · near elbow | 7 | 4 |
| 25% | 20 | 2 |
| 50% | 27 | 3 |
| 65% | 28 | 5 |
| 75% · cuff approach | 22 | 22 |
| 90% · protected distal region | 9 | 9 |

Across all measured sections, the worst deformed step is 23 px at frame 11 → 12 near the cuff. At standing heights 299, 255 and 191 this is respectively 4.76, 4.06 and 3.04 px. The baseline maximum of 28 px projects to 5.79, 4.94 and 3.70 px. The same maxima occurred for the sample indices actually presented in each normal-speed browser pass, in either direction. At identical joint positions, the number of differing sleeve-side silhouette pixels at 191 px fell from 90 to 48 at the first drawing exchange and from 76 to 31 at the second. The hand-side differences stayed at 51 and 32. [Width and silhouette data](review/geometry.json) · [Presented-frame comparisons](review/presented-widths.json)

Texture measurements use the local linear transformation of opaque paint. The observed transverse scale ranged from 0.870 to 1.180. Including shear, the extreme directional scale factors were 0.764 and 1.334. The largest sample-level 95th percentile of absolute directional strain was 18.2%. Maximum displacement of an opaque sample was 9.69 native px. These numbers describe the additional warp. They exclude the existing joint rotations and the final gameplay reduction. In the native crop the broad shadow and brush grain remain recognizable. The return shows a short, locally swollen section above the cuff and the painted crease changes abruptly. There is no persistent triangular hole or visible detachment. [Native before/after crops](review/joint-detail.png)

## Rendered review and integrity

The installed Phaser 4.2.1 Canvas preview ran directly from the checkout. Replay, scrub, pause/resume, directional playback and single-frame stepping were exercised. Normal and quarter speed were checked at 299, 255 and 191 px on cream, charcoal and the bedroom. Quarter-speed round trips visited all 49 positions on each ground and returned the whole stage with zero changed pixels. The two recordings were decoded after capture. The normal-speed comparison samples the first pass of each recording with the two columns on the same clock. Charcoal gives the clearest view of the return. The bedroom reduces contrast around the hand, while the cuff-side step remains visible. At the larger heights the painted elbow fold exchange is easier to see. [Normal-speed crops](review/normal-191.png) · [Playback results](review/playback.json) · [Round trips](review/round-trip.json)

Every sample had a connected half-alpha path from shoulder to elbow, wrist and palm, and a single continuous span through the wrist center. A full native arm comparison found zero altered pixels outside the longitudinal warp band. The two endpoint textures, the midpoint texture and the neutral texture matched the complete independently filtered registered sources byte-for-byte. C1a’s native neutral still equals the B0 reconstruction. The geometry trajectory comes from the unchanged baseline and the same deformed frame is used in reverse. [Full-pose key checks](review/keys.json)

During a separate normal-speed out-and-back pass with recording and pixel readback disabled, desktop headless Chromium presented 142 frames, with a median interval of 16.7 ms, 95th percentile of 17.4 ms, and maximum of 18.0 ms. No interval exceeded 25 ms. The warp was precomputed into two local atlases. The measurement covers playback with six figures and two shared textures. Runtime deformation and mobile hardware performance were outside this test.

The experiment verified 343 entries in twelve upstream manifests, including the 61 entries from C1b4b. Image-generation calls used 0. The new experiment directory was the only Git status addition. Both ecosystem-skills and app-momee remained clean. [Source checks](review/source-verification.json) · [Experiment inventory](SHA256SUMS)

## Reproduction

Use the existing workspace dependencies. From this folder, run the following commands in order to rebuild the diagnostic outputs. Browser presentation times and recording bytes can vary across runs. To check the delivered packet itself, run the checksum command before rebuilding.

```sh
shasum -a 256 -c SHA256SUMS
python3 checks/sources.py
node checks/build.cjs
node checks/keys.cjs
node checks/playback.cjs
node checks/gameplay.cjs
node checks/normal.cjs
node checks/details.cjs
```
