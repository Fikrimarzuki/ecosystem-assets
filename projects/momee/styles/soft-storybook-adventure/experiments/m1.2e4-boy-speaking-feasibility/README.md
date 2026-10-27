# M1.2E4 · Boy B speaking feasibility

**Recommendation B.** The two approved paintings pass for a short, cheerful reply at 132 px. The longer utterance fails the test for ordinary speech. Boy lands on the same broad coral grin six times. The mid-phrase pause separates two groups of beats, but every opening still carries the same excited emphasis. One shallow, relaxed open mouth at the existing mouth centre would supply the missing quieter beat. The original grin could then carry an occasional accent. This recommendation awaits owner review.

## Review the motion

Open [the interactive Phaser preview](index.html) directly in the existing checkout. It starts paused on the E3 resting smile. Select **Speak · short** or **Speak · long** to trigger a single example. **Blink once** and **Automatic blink** isolate the E2 motion on the resting mouth. **Speech + blink** uses the long utterance with E2’s automatic schedule. Pause, resume, replay, ¼× speed and ±1 logical frame are available in each mode. Step size is 1/60 second. View at 100% browser zoom for the intended heights.

| Clip or sheet | What to look for |
|---|---|
| [Short utterance, normal speed](review/short.webm) | Two openings with different holds read as a bright reply |
| [Long utterance, normal speed](review/long.webm) | The longer pause breaks the rhythm, but the same grin returns at full strength |
| [Speech and blink, normal speed](review/combined.webm) | The mouth closes during the blink, then the eyes reopen on the resting mouth |
| [Combined at quarter speed](review/slow.webm) | Inspect the four registered states through the overlap |
| [Four states at 132 px](review/four-states-132.png) | Compare all combinations on cream, charcoal and bedroom |
| [Long utterance sampled from the recording](review/long-cadence-132.png) | Bedroom frames at actual standing height with movie timestamps |

All recordings show the three standing heights, 206, 176 and 132 px, on all three grounds. At 132 px the opening remains distinct in the bedroom. The fringe and cheek shapes provide steady reference points during the abrupt painted-frame switches. There is no visible face-wide brightness pulse. The quarter-speed recording exposes the two discrete mouth shapes most clearly. These are silent examples. Perceived speech rhythm and excitement are visual judgments.

## Timing

One elapsed-time clock selects eye and mouth states independently. Manual examples hold their final resting state. The short utterance opens at 300 and 620 ms for 145 and 185 ms. The long utterance opens at 300, 625, 940, 1275, 1780 and 2145 ms for 155, 120, 200, 140, 170 and 130 ms respectively. The longest interior rest is 365 ms. [Motion definitions](src/timeline.js)

The original E2 timeline supplies the 115 ms blink. In the normal combined recording, the eyes closed at 1350 ms with the grin visible, the mouth rested at 1417 ms and the eyes reopened at 1467 ms. The decoded short clip showed openings of 149 and 183 ms. All three 132 px backgrounds agreed on the order of both channels throughout all four movies. [Independent movie decode](review/decoded.json)

## Registration and source integrity

Three states come directly from E0, E1 and E3. The fourth combines approved RGB values at native resolution. Each disjoint eye or mouth mask admits the already feathered pixels from its corresponding painting exactly once. It uses the original 1010 × 1557 canvas, 647 × 1474 standing crop at (172, 31), and sole anchor (495.5, 1505). [Exact compositing routine](checks/compose.cjs) · [Closed eyes with resting smile](composite/closed-resting.png)

Relative to E0, the blink changes 17,850 pixels and the resting mouth changes 6,834. The combination changes exactly 24,684, with zero alpha differences and zero changed pixels outside the permitted regions. Comparing the combination separately to E1 and E3 isolates exactly the opposite channel. All four live rendered states on the nine-cell stage matched independent renders from the registered PNGs. Returning to rest reproduced the initial canvas pixel for pixel. All D3 registry source hashes and 61 D3/E0/E1/E2/E3 inventory entries verified. [Source integrity and hashes](review/integrity.json)

## Performance and limits

| Recording | Rendered frames | Mean fps | 95th percentile frame interval | Longest interval |
|---|---:|---:|---:|---:|
| Short | 89 | 60.23 | 17.2 ms | 17.6 ms |
| Long | 183 | 59.66 | 17.5 ms | 32.3 ms |
| Combined | 184 | 59.99 | 17.4 ms | 17.6 ms |
| Combined at ¼× | 602 | 60.00 | 17.5 ms | 17.7 ms |

The long recording had one interval over 25 ms. All scheduled expression changes appeared in the saved movies. Texture identity and count stayed constant over 100 repeated sequences, with zero new textures and no sprite-transform drift during capture. Twelve character textures are prepared once, four states at each of three sizes. The test used Phaser 4.2.1 Canvas in local headless Chromium 156.0.8078.4 at device scale 1. Actual handset performance and audio synchronization are untested. [Timing, render and allocation measurements](review/verification.json)

## Reproduction

The preview uses the sibling app-momee checkout’s existing Phaser runtime, E2’s stylesheet and blink timeline, and the original experiment assets by relative path. All E4 outputs are confined to this directory.

Run `shasum -a 256 -c SHA256SUMS` here to validate the delivered packet. For a fresh capture, use a separate checkout copy with the same relative layout. Run `node checks/compose.cjs`, `node checks/capture.cjs` and `node checks/playback.cjs` in that order. The last two checks write new recordings, measurements and comparison sheets. Movie timestamps and hashes vary with the render clock. [Capture verifier](checks/capture.cjs) · [Playback verifier](checks/playback.cjs) · [Complete file inventory](SHA256SUMS)
