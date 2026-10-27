# Lower transition verification

## What changed in the motion

The reference column reads cells 48–96 directly from the existing C1b3 atlases. The two tests use the same 49 arm positions, 512 × 723 filtered canvas, shoulder at native (658, 563) and sole line at y = 1509. The C1b2 extension stays entirely to the right. The review window includes the intermediate fingertips.

| Test | Component and frame logic |
|---|---|
| A | Let t = frame / 48. Rotate the C1a upper sleeve by −7 − 9t degrees about its shoulder, the forearm by a relative −14 − 48t about its elbow, and the hand by a relative −26t about its wrist. Use the original cap, elbow underlap and wrist underlap in the registered order. Keep these pieces through frame 47. Use the exact intermediate key at 48. |
| B | Follow A through 17. On frames 18–31, carry the C1b2 hand on the same registered wrist, using the angular difference from the intermediate hand heading. An existing painted edge inside the cuff provides the overlap. The rotated C1a forearm/cuff covers that edge. From 32 onward use the C1b3 intermediate-arm samples. |
| Clock | Import the C1b3 elapsed-time sampler. Outward travel lasts 900 ms. Return retraces the same lower arc in approximately 769 ms using C1b3’s return velocity. The preview adds 230 ms inspection holds. Both trials have the same timing as their baseline column. Reverse reads the same samples backward. |

The samples use rotations, translations, normal edge resampling and source-over composition of the existing painted components. There is no new painted frame. The original underlaps, stationary torso, rear hair and hip repair are reused. The failed geometry supplied the stop condition for timing adjustments. [Sampler](checks/build.cjs) · [Playback controls and timing](src/preview.js)

## Cause of the discontinuity

- **Sprite replacement and sleeve outlines.** At a common wrist and elbow, the C1b3 exchange changes mid-forearm width by 53 native px. In trial B the isolated hand change leaves all five measured sleeve cross-sections identical. The later sleeve-only change still removes the large rounded underside and introduces the curved elbow crease.
- **Pivot and limb geometry.** Both endpoint registrations have an upper-arm length of 190.16 and a forearm length of 221.27 native px. The common shoulder, elbow and wrist trajectory works for both paintings. Rigidly rotating the wider forearm preserves its cross-section. Moving a pivot cannot supply the missing cloth contour while retaining the registered joint centers.
- **Hand, cuff and concealed coverage.** Shoulder-to-elbow, wrist and palm cores remained connected at half alpha on both sides of all four matched exchanges. The existing hidden paint supplies contact through these tested poses. One cross-section about 9 native px beyond the hybrid wrist at frame 32 has two occupied runs. The wrist center itself has one continuous span, and the palm remains attached. The test establishes coverage along this lower arc only.
- **Appearance.** The body and proximal shoulder remain steady. A exposes the angular bend and bunched cuff of a hanging sleeve. B preserves the advancing hand across the later sleeve swap, but the earlier change from grouped to separated fingers is still visible. All three heights show the cloth snapping inward on the lift and outward on the return. The texture stays painted within each source. The fold changes abruptly when its source changes.

The same-position checks sample alpha ≥ 128 on perpendicular sections at 10%, 25%, 50%, 75% and 90% of forearm length. The distal/proximal comparison downsamples a 520 × 540 native crop to 69 × 71, approximately the scale of a 191 px figure. The line through the wrist perpendicular to the forearm divides the hand-side and sleeve-side counts. These counts describe silhouette differences with the joint travel removed. The film pairs also show the travel between successive samples.

| Matched exchange | Mid-forearm width, native px | Sleeve-side pixels changed at 191 px | Hand-side pixels changed at 191 px |
|---|---:|---:|---:|
| Baseline, frame 24 | 118 → 65 | 162 | 62 |
| B hand, frame 18 | 117 → 117 | 0 | 62 |
| B sleeve, frame 32 | 118 → 65 | 163 | 0 |
| A endpoint, frame 48 | 117 → 65 | 172 | 60 |

[Raw measurements, anchors and connectivity tests](review/geometry.json) · [Matched arm crops and silhouettes](review/joint-silhouettes.png)

## Rendered review

The installed Chromium 156 opened the direct-file Phaser 4.2.1 preview. A local Playwright route enabled uncompressed canvas readback of the same files. Both directions ran on each of the three backgrounds at all three heights, with all three columns visible together. Each quarter-speed recording presented all 49 distinct poses. The resulting VP9 forward and reverse files decoded at normal speed through 6.775 s and 6.121 s. The recorded passes include inspection holds. Frame stepping, scrubbing, direction, speed, pause, resume, replay and the complete out-and-back clip were exercised. Browser page errors were zero. [Playback and decode evidence](review/playback.json)

The endpoint textures match byte-for-byte across all three methods. Comparing identical endpoints drawn at three different screen x coordinates produced small rasterization differences, up to 10 channel levels in the stage readback. The same-position round-trip check compared each entire stage with its own starting screenshot on each background and found **zero changed pixels**. The detected sole rows stayed fixed at 317, 597 and 817 for the three rows of figures. [Round-trip verification](review/round-trip.json)

[All sizes on cream](review/playback-cream.png) · [All sizes on charcoal](review/playback-charcoal.png) · [All sizes in the bedroom](review/playback-bedroom.png)

## Integrity and reproduction

Preflight and final checks verified 222 entries in ten source manifests, including all 31 entries of C1b3. The report also identifies the exact bedroom image and installed Phaser runtime by hash. The new directory was the only addition to the existing ecosystem-assets status. The ecosystem-skills and app-momee working trees were clean at both checks. [Source manifest verification](review/source-verification.json)

From this directory, run `shasum -a 256 -c SHA256SUMS` to check the delivered files. For reproduction, `python3 checks/sources.py` checks the inputs, `node checks/build.cjs` samples the arm, `node checks/playback.cjs` records both directions, `node checks/sheets.cjs` builds the joint and motion sheets, and `node checks/gameplay.cjs` checks the round trip and captures the 191 px sheet. Chrome presentation counts and recording bytes may vary between runs.

