# C0 playback verification

**The standing prototype passed the local playback checks at 299, 255 and 191 px.** The left and right soles each stayed on one row in the live renderer and independently in the decoded combined recording. This test supports the planted whole-figure breath and registered expression swaps.

## Motion observed and measured

| Standing height | Estimated crown travel over one breath | Live bottom row, left / right sole | Changed display pixels, neutral → blink / small / wide |
| --- | ---: | --- | --- |
| 299 px | 0.57 px | 333 / 333 | 393 / 47 / 68 |
| 255 px | 0.51 px | 333 / 333 | 283 / 37 / 48 |
| 191 px | 0.43 px | 333 / 333 | 165 / 23 / 29 |

The verifier sampled the uncompressed Phaser canvas 62 times per size through one complete idle breath. It estimated fractional crown travel from five narrow columns of painted-edge coverage and tested the two sole contours separately. Downsampling and soft brush edges affect the crown estimate. The measured travel is subpixel at every size, and the width scale stays constant.

The full 12-second combined capture showed three closures and two pairs of speaking beats in the expected order. The closed eyes held for 117, 100 and 133 ms on the observed browser frames. This gives a short, readable closure without a rapid double blink. In the first speaking beat the rendered small, wide and small states lasted 133, 183 and 100 ms. The second beat contracted to 117, 133 and 117 ms. At 191 px the warmer, darker mouth reads as speech on opening and release; when held by itself the shallow state can still read as a smile. [Recorded motion](review/combined.webm) · [Sampled 191 px sequence](review/motion-samples-191.png)

Comparing the isolated rendered expressions with the neutral figure found zero changes outside the projected eye or mouth windows, with two pixels allowed for filtering. Replaying each expression produced identical displayed pixels. The head, hair, blouse and shoes hold through each isolated swap. During the combined sequence they undergo only the shared breathing transform. There was no conspicuous scale pulse, flashing patch or foot slide in the reviewed sequence. The crisp two-drawing blink and repetition of the second speech phrase are visible limits.

An independent playback of the VP9 recording analyzed **359 presented frames**, through 11.961 s. The detected sole row was 381 on both shoes at every size, including the recording’s 48 px header. The outer horizontal silhouette crossed at most one pixel and the top edge at most two rows in the compressed film. Those threshold crossings include codec and edge-filter variation. The uncompressed canvas measurements above give a better estimate of breath amplitude. The PNG screenshots preserve the displayed paint without video compression.

## Performance and controls

Phaser 4.2.1 used the Canvas renderer in headless desktop Chromium 156.0.8078.4. Across 192 idle intervals in 3.2 seconds, the median interval was **16.7 ms**, the 95th percentile **16.8 ms**, and the longest **16.9 ms**. Recording and pixel readbacks were disabled during this measurement. The scene draws three images. The twelve prefiltered textures account for about **5.13 MiB** of raw RGBA pixels, excluding engine surfaces and temporary input decodes. This short desktop benchmark leaves production-scene load and mobile-device performance open.

The direct-file entry point loaded from the checkout. Pause held the playhead, Resume finished the one-shot, Replay restarted from zero, the narrow layout fit a 360 px viewport, and reduced-motion startup paused correctly. Numerical sampling at 30, 60, 120 and 144 Hz produced the same 23 ordered states including the initial neutral; each combined cycle had three blinks and four wide openings.

## Provenance and scope

Preflight and final checksum checks covered all 87 listed files of M1.2A, M1.2B0, M1.2B1a and M1.2B1b. The selected source and four playback PNG hashes are recorded with the raw results. M1.1i-C provided the existing isolated Phaser scene and review harness. C0 adapts the standing crop, sole origin, breathing amplitude and timing, approved full-body speech holds and per-foot verification. The existing Phaser animation skill and Momee character animation-readiness guidance informed pose selection and hidden-overlap constraints. Independent head, hair and limb movement remains outside this review. [Measurements and hashes](review/verification.json)
