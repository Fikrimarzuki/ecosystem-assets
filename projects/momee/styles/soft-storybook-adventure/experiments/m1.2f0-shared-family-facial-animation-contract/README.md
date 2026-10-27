# M1.2F0 · Shared family facial animation contract

**Pass for experimental reuse.** Boy B’s extracted player reproduced the approved E6 stage pixel for pixel at 35 sampled times. At 132 px the ordinary opening stays readable through the short holds. The larger grin still gives the first beat after the long pause a single cheerful accent. Mom’s four available frames passed the same registration checks using her own artwork, crop and masks. Owner review is pending.

Open [the isolated Phaser preview](index.html) directly from this checkout. Each ground has a synchronized pair, with E4 on the left and E6 on the right. The rows show 206, 176 and 132 px at 100% browser zoom. Select a short reply, long utterance, single blink, automatic blink or speech with blink. Pause, replay, quarter speed and stepping by 1/60 second use one playhead. [Normal-speed recording](review/combined.webm) · [132 px frames from the delivered recording](review/playback-132.png)

## What is shared

[The TypeScript contract](src/facial.ts) represents a clip as a duration, a list of half-open speaking intervals in milliseconds, and a blink mode. The sampler reads active elapsed time. An ordinary beat selects the small opening, an emphasized beat selects the expressive opening, and gaps and completed finite clips select the resting mouth. Eye timing is evaluated independently. A fully registered image is selected by the resulting eye/mouth pair. An unavailable pair raises an error. The preview disables controls that require unavailable pairs.

The E4 comparison uses the same beat windows with expressive openings on ordinary beats. The E6 long clip accents only the fifth window, from 1780 through 1950 ms exclusive. The 115 ms E2 closure runs independently, including when an opening ends while the eyes are closed. The fixture contains the concrete short and long cues so another character can use the same reader with different utterances. [Regression fixture](src/fixture.ts)

The playhead supplies pause/resume, seek, replay, finite-clip completion and single-frame stepping. The host supplies active time deltas and suppresses hidden-tab elapsed time. Phaser prepares one display texture per registered pair and requested height during loading. Each figure retains its sole position and swaps texture keys at state changes. Original expression files are referenced in place.

## Character adapter

Use [Boy’s adapter](src/boy.ts) as the worked example. Asset paths resolve relative to the experiment HTML. All positions are native pixel-edge coordinates from the upper left.

| Configuration | Meaning |
|---|---|
| Canonical and registered neutral | Pin both paths and SHA-256 hashes. Boy’s registered E0 neutral contains his broad grin. The idle frame comes from E3. |
| Frame map | Declare each available open/closed eye and resting/ordinary/expressive mouth pair with its registered image and digest. The open-eye resting state is required. |
| Eye and mouth supports | Reference the approved grayscale masks with their integer native offsets. A nonzero sample admits an edit. The supports must be disjoint. The published expression RGB already includes feathering. |
| Canvas, crop and sole | Give the common canvas, the standing crop and the sole anchor in that canvas. Placement scales the crop for the requested height and maps the sole to the stage ground. |
| Standing heights | Supply the three established desktop, portrait and dialogue sizes for that character. |
| Blink override | The default uses E2. An adapter may supply an alternate schedule with a documented reason. Neither tested adapter needed an override for this compatibility test. |

Composition is checked when admitting assets. The native verifier compares a closed-eye frame against the corresponding open-eye mouth outside eye support and against the approved blink inside it. It also checks alpha across the full canvas, including transparent pixels. Playback selects the verified pair in one operation. No mask is applied a second time.

## Boy regression and playback

- The new E4 and E6 selectors matched the original functions at 85,985 paired time samples, spaced half a millisecond apart, including two complete automatic-blink periods. All six registered images passed the native mask and alpha checks. [Source and cue verification](review/contract-checks.json)
- The browser loaded the original E6 page and the F0 page separately. All 35 full-canvas RGBA digests and all 18 sprite transforms matched across short, long, blink, combined and automatic modes. The final resting canvas matched the original E6 starting canvas exactly. [Live render comparisons](review/render-checks.json)
- During normal playback the face stayed steady on cream, charcoal and bedroom. The decoded recording showed the eyes closing on the current mouth, the mouth returning to rest while the eyes stayed closed, then the eyes reopening on rest. The three 132 px backgrounds agreed throughout 180 sampled video frames. [Decoded sequence](review/decoded.json)
- The combined capture averaged 60.01 fps in local Chromium 156.0.8078.4 with Phaser 4.2.1 Canvas. The median frame interval was 16.7 ms, the 95th percentile was 17.3 ms and the longest interval was 17.7 ms. The same texture objects survived 100 repeated state cycles. Zero textures were added during the cycles or capture. Physical-device performance and recorded-speech alignment remain unmeasured.

## Mom compatibility

Mom’s four full-body states passed the same adapter and native verifier. Her blink changed 7,989 pixels, her ordinary mouth 893 and her expressive mouth 1,184 relative to her registered rest. Changes stayed within her local supports and all alpha values matched. Her B1a eye mask is placed at (396, 277). Her B1b mouth masks are placed at (479, 378). The C0 motion crop is 637 × 1446 at (191, 64), two pixels wider than her D3 portrait crop, and her sole is at (509.5, 1510).

The browser test supplied [Mom’s compatibility adapter](checks/mom.ts) to the same preview and inspected open-eye rest, both open-eye speaking shapes and closed-eye rest at her 299, 255 and 191 px heights. C0 scheduled its blinks in speech pauses. Her published set lacks the closed-eye ordinary and expressive combinations used by Boy’s overlap test. The combined control was disabled for Mom. Her artwork and accepted motion were preserved.

## Recommendation

Reuse this contract for Girl B and Dad B once each has registered resting, speaking and blink artwork. Start with the poses actually available. Enable overlapping speech and blinking after both closed-eye speaking combinations pass the same pixel and visual checks. Dad’s forward-looking, open-eye expression remains an artwork decision for his preparation milestone. No additional animation abstraction is needed for the tested use cases.

## Exact file inventory

| File | Purpose |
|---|---|
| README.md | Results, configuration and inventory |
| SHA256SUMS | Checksums of all other F0 files |
| src/facial.ts | Shared types, sampler, registration placement and playhead |
| src/boy.ts | Primary adapter with pinned assets |
| src/fixture.ts | E4 and E6 comparison cues |
| src/browser.ts | Browser bundle exports |
| tsconfig.json | Strict TypeScript check |
| index.html | Local preview entry and controls |
| preview.js | Adapter-driven Phaser stage |
| preview.bundle.js | Built contract, Boy adapter and fixture for direct-file use |
| checks/build.cjs | Type-checks and bundles with existing workspace dependencies |
| checks/contract.mjs | Asset inventories, native compatibility and original cue regression |
| checks/mom.ts | Mom compatibility fixture |
| checks/browser.cjs | Live E6/F0 pixel comparison, controls, capture and Mom check |
| checks/playback.cjs | Independent movie decode against E6’s 132 px references |
| review/contract-checks.json | Input paths, hashes, native state differences and cue sample count |
| review/render-checks.json | Canvas hashes, transforms, control tests and frame intervals |
| review/combined.webm | Normal-speed paired speaking and blink recording |
| review/playback-132.png | Actual-size bedroom samples from the recording |
| review/decoded.json | Visible state sequence and sampled movie frames |

Run `shasum -a 256 -c SHA256SUMS` from F0 to check the delivered files. To reproduce independently in a separate checkout copy with the same sibling projects and installed dependencies, run `node checks/build.cjs`, `node checks/contract.mjs`, `node checks/browser.cjs` and `node checks/playback.cjs` in order. The last two require a local Chromium process. A new recording has its own measured timings and digest.
