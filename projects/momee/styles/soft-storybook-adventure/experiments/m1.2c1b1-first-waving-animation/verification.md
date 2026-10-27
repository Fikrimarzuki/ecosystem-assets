# C1b1 playback verification

**The small release, raised wrist wave and return from release passed the local playback checks. The resting-to-greeting transition failed visual review.** All results below come from this experiment’s artwork or rendered playback.

## Intermediate motion and seams

A live diagnostic played 33 sampled lift positions into the approved greeting, then back down. At mid-lift the sleeve’s cast-in fold turns into a pointed elbow, the cuff reveals a small notch, and the edge-on fingers remain grouped. At the final aligned exchange, 4,555 pixels of the 260 × 381 displayed crop changed by more than 40 summed RGB levels in a single frame. The reverse exchange changed the same number. At native resolution 41,247 RGBA pixels differed within the tested arm rectangle. Changing the easing would change when this swap happens. The missing three-quarter palm and bent sleeve determine its appearance. [Diagnostic recording](review/lift-test.webm) · [Captured intermediate poses](review/intermediate.png)

The release begins with a byte-exact decoded B0 neutral and reaches the C1b0 small-release sampler exactly. In the raised-wave stress checks at ±6°, all pixels outside the upper wrist/hand window matched the approved greeting. All 48 wrist/cuff scanlines retained one continuous span at half alpha. Across the two delivered waves the shoulder and elbow hold their painted edges. The softened movement at the cuff remains small enough that its contact with the wrist reads continuously at gameplay size. [Joint crops](review/joints.png) · [Native checks](review/art-checks.json)

## Actual playback

The installed Chromium opened the direct-file entry point. A second run loaded the same local files through a Playwright in-memory origin for uncompressed canvas readback and recording. It exercised all three modes, both manual cuts, pause/resume, replay and a 390 px viewport. Browser errors recorded during the run were zero.

| Standing height | Horizontal travel of upper-finger centroid during Wave | Detected sole row throughout |
|---|---:|---:|
| 299 px | 2.79 px | 322 |
| 255 px | 2.28 px | 322 |
| 191 px | 1.71 px | 322 |

The centroid measures a fixed strip near the upper fingers. Individual fingertips travel different distances. The measurements use the uncompressed stage canvas with separate search windows for the two shoes. On cream and in the bedroom, the isolated wave kept the face still. On charcoal, Combined displayed blink, small-open and wide-open frames during the same playhead. All three runs returned zero differing channel values between rendered start and end. The last neutral is the same registered preview texture used for rest. [Cream](review/playback-cream.png) · [Charcoal](review/playback-charcoal.png) · [Bedroom](review/playback-bedroom.png)

A separate decode of the delivered combined WebM observed 154 presented video frames through 5.131 seconds, including the two inspection holds. Both shoes at all three sizes stayed on recording row 386 after the 64 px title strip. The unsuccessful lift film also decoded through the return. Frame presentation counts and the upper-finger trace are available for inspection. [Combined recording](review/combined.webm) · [Decoded evidence](review/recording-check.json)

## Performance and reproduction

On headless desktop Chromium 156.0.8078.4 with Phaser 4.2.1 Canvas, 92 display intervals during the wrist sweeps had a median of 16.7 ms, a 95th percentile of 16.7 ms and a maximum of 16.8 ms. The separate 160-interval idle run had a median of 16.7 ms and a 95th percentile of 16.8 ms. These are browser presentation intervals with recording and pixel sampling disabled. Mobile hardware, GPU timings and production-scene load remain unmeasured. [Playback measurements](review/playback.json)

From this directory, `shasum -a 256 -c SHA256SUMS` checks the saved files without rewriting them. For reproduction, `node checks/art.cjs` builds the local motion atlas from the existing sources, `node checks/details.cjs` renders the native joint sheet, `node checks/playback.cjs` exercises the live browser and records both films, and `node checks/recording.cjs` reopens and measures the delivered recordings. Browser timings and encoded recording checksums vary between captures.
