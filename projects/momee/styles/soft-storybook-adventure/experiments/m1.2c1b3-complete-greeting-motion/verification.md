# Motion verification and artwork reuse

## Registered artwork

All coordinates use B0 native pixels from the top left. The common source window starts at (128, 64), measures 1024 × 1446 and ends at the sole row, y = 1509. The original 1024 px sources receive transparent space on the right. C1b2’s 1088 px image uses the same origin, including the fingertip at x = 1072. The half-density preview measures 512 × 723. Each figure has a fixed bottom-center anchor. The independent arm update covers native (592, 344), 544 × 776. At each key, the reassembled preview and the independently filtered full registered image differed at **zero pixels across all four channels**. [Registration and sampled anchors](review/registration.json)

| Source packet | Reused material |
|---|---|
| M1.2A and B0 | Candidate B identity and B0 neutral composite. The contact pose at time zero also passes native decoded RGBA equality. |
| C1a | Registered original arm segments, pivots, hidden joint coverage, body repairs and contact shadow. The old release sampler handles leaving and settling against the hip. |
| C1b2 | The 444 × 242 intermediate arm at (629, 541) and the full 1088 × 1576 intermediate for the exact key. |
| C1b0 | Registered raised arm at (631, 379), the exact raised composite, its fixed shoulder and the wrist near (857, 516). |
| C1b1 | Native wave sampler, half-degree wrist samples and directly imported timing curve. The 1.55-second double sweep reaches +5.5°, −4.5°, +4.5° and −3.5°. Its expression sheet supplies the approved B1a blink. |
| C0 | Elapsed-time blink and vertical breath sampler, shared preview styling and bottom anchoring. Combined caps vertical scale change at 0.2% and settles to exactly neutral. |

The shoulder stays at (658, 563). The arm path interpolates the headings of the upper sleeve and forearm. Length follows the two neighboring painted registrations. Upper length spans 190.16–190.59 native px, forearm length 221.27–229.51. The painted forearm therefore lengthens by about one displayed pixel at 191 px over the entire upper passage. Each hand moves rigidly with its wrist. The shoulder and skin texture retain their source paint. Only small elbow/cuff overlaps blend sampling coordinates. A connectivity check removes stray resampling pixels from transformed arm samples. Each sample uses one painted arm, and the four key images come from the registered references. [Offline sampler](checks/build.cjs)

## Timing and what failed

The shared playhead holds briefly at rest, passes small release at 1.08 s and intermediate at 1.98 s, and settles at raised by 2.94 s. The wrist wave runs from 3.08 to 4.63 s. Lowering starts at 4.88 s and settles by 7.05 s. The 7.40-second endpoint includes a neutral hold. A cubic curve preserves velocity across the release and intermediate keys. The return retraces the same sampled arc over 2.17 seconds. [Timeline](src/motion.js)

| Drawing exchange | Motion evidence | Same-position silhouette test at 191 px |
|---|---|---|
| Release → intermediate at 1.525 s, back at 6.089 s | The elbow travels outward and the wrist rises smoothly. Both paintings attach to the shoulder. Sleeve volume and hand direction change abruptly together. On the return the wrist moves down while the forearm appears to puff out. | 65 differing distal pixels at wrist (912, 848), with the same forearm axis about 28° below horizontal. |
| Intermediate → raised at 2.356 s, back at 5.380 s | The wrist and cuff stay together while the palm turns front-on and two fingers uncurl in a single sample. The rounded inner elbow also changes fold. The reverse makes the open palm narrow instantly. | 74 differing distal pixels at wrist (935, 610), with the same forearm axis about 33° above horizontal. |

The silhouette counts use a 41 × 41 resampling of a 310 px native square, threshold alpha 128, on the hand side of a line through the shared wrist. They measure the difference after removing wrist travel. At normal speed the two local changes are visible against charcoal and cream. The bedroom reduces finger contrast, especially at 191 px. The arm remains attached throughout the rendered sequence. The shoulder, hair, head and body hold position in the greeting-only run. The localized changes at the two exchanges were the observed flicker. [Matched-position crops](review/joints-and-hands.png) · [Measured geometry](review/handoffs.json) · [Gameplay-size comparison](review/gameplay-191.png)

## Rendered playback and performance

Chromium 156.0.8078.4 opened the local file in the existing Phaser 4.2.1 Canvas runtime. A second run served the same allowlisted files through a local Playwright route for lossless canvas inspection. The full test on cream, the reverse on charcoal and Combined in the bedroom ran in real time. Both feet of all three figures stayed on stage row 321 in every sampled presentation. The full and combined runs each had zero changed pixels between the starting and final stage. Combined showed both open and closed eyes. Pause, resume, quarter speed, replay, individual clips, the supported hold and the mobile layout were exercised. The browser reported zero page errors. [Playback measurements](review/playback.json)

The two VP9 recordings were decoded at normal speed after capture. The full greeting presented 222 video frames through 7.374 s and the return presented 82 through 2.698 s. The sampled frame strips retain the original recording order in both directions. The underlying screen captures show the 299, 255 and 191 px figures concurrently. [Decode evidence and frame times](review/recording-check.json)

A separate pass without recording or pixel readback measured 439 post-render intervals. Median was 16.7 ms, 95th percentile 17.4 ms, maximum 18.0 ms, with zero intervals over 25 ms. This measures desktop headless frame delivery. Phone performance and production-scene load remain unmeasured. The preview keeps six prefiltered PNG sheets in memory and refreshes one shared texture when its sample changes. A production implementation could reuse the common anchors, local wrist motion and elapsed-time sampler. The dense inspection sheets and three simultaneous display sizes belong to this experiment.

## Reproduction

Run from this directory using the checkout’s existing dependencies. The browser checks use the installed Chromium. Each command writes only the corresponding experiment outputs.

```sh
python3 checks/sources.py
node checks/build.cjs
node checks/joints.cjs
node checks/playback.cjs
node checks/inspect.cjs
shasum -a 256 -c SHA256SUMS
```

The checksum manifest verifies the delivered packet. Browser recordings, timestamps and timing statistics can change on a fresh run. The first five commands rebuild measurements and review outputs; use the checksum command on the delivered files before rebuilding when checking their integrity.

The animation uses the local character-animation guidance on fixed rest anchors, Momee’s same-size comparison and enlarged-detail workflow, and the registered Phaser 4 animation skill’s frame and playback conventions. [Phaser 4 animation guidance at the ecosystem registry revision](https://raw.githubusercontent.com/phaserjs/phaser/02d8931b626d9764c133cbb3fbf99966c03c757c/skills/animations/SKILL.md)

