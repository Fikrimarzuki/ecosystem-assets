# M1.2E6 · Boy B three-state speaking

**Pass for basic stylized dialogue in the experimental preview.** At 132 px, E6’s small opening gives the long utterance a readable, quieter rhythm. E4’s six broad openings make Boy look delighted on every beat. In E6, the first four beats hold his friendly expression, the broad grin gives the first beat after the pause a cheerful accent, and the final small opening lets the phrase settle. The short E4 reply still works as an enthusiastic answer. Its E6 counterpart reads as a gentler reply. Owner review is pending.

## Review the motion

Open [the interactive Phaser preview](index.html) from this checkout. In each pair E4 is on the left and E6 on the right. Both run on one elapsed-time clock. The rows show 206, 176 and 132 px standing heights on cream, charcoal and the existing Momee bedroom. Use 100% browser zoom to inspect actual sizes. The preview starts paused. Select short, long, blink only, automatic blink or speech with blink. Pause, resume, replay, ¼× speed and ±1/60-second inspection use the same timeline.

| Recording | What to inspect |
|---|---|
| [Short reply at normal speed](review/short.webm) | Two openings carry the same cadence. The smaller ones make a quieter reply. |
| [Long utterance at normal speed](review/long.webm) | The figures share the same grin on the fifth beat. Only E6 gives that beat extra emphasis relative to the others. |
| [Combined speech and blink](review/combined.webm) | During the blink, E4 holds the grin and E6 holds the small opening until the shared mouth cue ends. |
| [Quarter-speed inspection](review/slow.webm) | Watch each mouth close before the eyelids reopen. The held paintings and discrete switches are easiest to see here. |

On the 132 px bedroom view, the difference between resting and small-open is subtle but still visible as a shallow coral opening. The larger grin is immediately apparent. The cheeks, fringe and shoes stay planted through the changes. No visible skin flash or extra mouth change accompanied the blink. This was a silent visual comparison. The repeated rhythm is suitable for simple dialogue gestures. Its fit to recorded speech remains unmeasured. [Decoded 132 px comparison](review/long-comparison-132.png) · [Six states on three backgrounds](review/six-states-132.png) · [Native face inspection](review/six-faces-native.png)

## Controlled comparison

The preview loads the original E4 speaking schedule and E2 blink logic directly. The only E6 choice is which mouth appears during an E4 opening. I selected beat five for emphasis because it follows the long example’s 365 ms interior pause. The short reply uses two small openings. Both versions use identical lead-ins, holds, pauses and endings. [E6 expression selection](src/states.js)

| Utterance | Opening starts in ms | Holds in ms | Example duration |
|---|---|---|---:|
| Short | 300, 620 | 145, 185 | 1,400 ms |
| Long and combined | 300, 625, 940, 1275, 1780, 2145 | 155, 120, 200, 140, 170, 130 | 2,900 ms |

E2’s automatic blink begins at 1,350 ms and lasts 115 ms in timeline time. In the combined movie, the sampled 132 px frames show closed eyes with the ongoing mouth at 1,366 ms, closed eyes and resting mouth at 1,417 ms, and open eyes with resting mouth at 1,467 ms. The overlap reads cleanly with the existing timing. The speaking and blink channels require no extra pause.

## Verification

All 90 checksum entries across D3 and E0–E5 passed, as did the separately recorded input hashes. Each state uses its approved full-size PNG directly. All six share a 1010 × 1557 canvas, the same 647 × 1474 standing crop and the sole anchor (495.5, 1505). All alpha bytes match. Mouth changes stay in the E3 mask, the 17,850 blink pixels stay in the E0 eye mask, and mask overlap is zero. Input paths, digests and the tested cue schedule are recorded in [integrity.json](review/integrity.json).

All six states were rendered across the paired stage and checked against independent renders of the approved images. The stage had zero mismatched pixels at the tested times. The final resting canvas also matched the initial reference byte for byte. Sampling every millisecond forward and in reverse selected the same states. The renderer reused the same texture objects through 100 repeated sequences and added zero textures during playback. All sprite transforms remained stable.

| Local Chromium capture | Rendered frames | Mean fps | 95th-percentile interval | Maximum interval |
|---|---:|---:|---:|---:|
| Short | 88 | 60.00 | 17.2 ms | 17.6 ms |
| Long | 185 | 60.01 | 17.1 ms | 17.8 ms |
| Combined | 184 | 60.00 | 17.5 ms | 17.6 ms |
| Quarter speed | 602 | 60.01 | 17.3 ms | 17.8 ms |

The local test used the Phaser 4.2.1 Canvas renderer in Chromium 156.0.8078.4 at device scale 1. Physical-device performance is unmeasured. The recording check caught a stale initial frame during development. The delivered recorder starts from a completed resting render. Independent playback of the final movies recovered every scheduled state in order, with all three 132 px backgrounds agreeing on each sampled pair. [Render measurements](review/verification.json) · [Decoded recording measurements](review/decoded.json)

## Reuse after owner review

For Girl B and Dad B, reuse the elapsed-time cue reader, the independent blink channel and the ordinary/accent beat selection. Each character would supply its own six-state texture map, approved eye and mouth masks, crop and sole anchor. That keeps character geometry in artwork data and lets one playback routine handle every character. Each new set still needs a smallest-size visual check before adopting Boy’s cadence.

## File inventory

| Path | Contents |
|---|---|
| index.html | Interactive preview |
| src/preview.js | Phaser scene, shared controls, grounding and render setup |
| src/states.js | E6 selection on the original E4 cues |
| checks/integrity.cjs | Source hashes, six native states and timeline determinism |
| checks/capture.cjs | Live render comparison, controls, recordings and sheets |
| checks/playback.cjs | Independent movie decoder and 132 px comparison |
| review/short.webm | Synchronized short reply |
| review/long.webm | Synchronized long utterance |
| review/combined.webm | Synchronized long utterance with blink |
| review/slow.webm | Quarter-speed overlap inspection |
| review/six-faces-native.png | Six native-resolution face crops |
| review/six-states-132.png | Six states on all three grounds |
| review/long-comparison-132.png | Actual-size bedroom frames from normal-speed playback |
| review/integrity.json | Input digests, native checks and schedules |
| review/verification.json | Live render results, state times and frame intervals |
| review/decoded.json | Eye and mouth pairs recovered from the movies |
| README.md | Findings, controls and inventory |
| SHA256SUMS | Digests of all other E6 files |

Verify the delivery from E6 with `shasum -a 256 -c SHA256SUMS`. To reproduce the captures, use a separate checkout copy with the same sibling projects and run `node checks/integrity.cjs`, `node checks/capture.cjs` and `node checks/playback.cjs` in order. New recordings depend on the local render clock.
