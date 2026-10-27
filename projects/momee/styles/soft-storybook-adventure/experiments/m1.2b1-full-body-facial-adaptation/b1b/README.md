# Momee M1.2B1b · Full-body speaking expressions

**Both speaking candidates are ready for owner visual review.** At 191 px standing height, the small opening reads as a brief, darker step into the wide mouth. The wide shape and its coral tongue supply the clearest speaking cue. The nose, cheeks, eyes and body hold steady through the sequence.

[Small-open candidate](mouth-small.png) · [Wide-open candidate](mouth-wide.png) · [Interactive preview](preview.html) · [Three-second animated preview](review/speaking.webp) · [Native faces and 191 px sequence](review/comparison.png)

## Adaptation

Each candidate starts with a fresh copy of the verified 1024 × 1576 B0 neutral. The placement established in B0 maps the 1122 × 1402 H2-02 expression and its matching mask to 684 × 855 at offset (170, 55). The closed-eye artwork from B1a is referenced directly during the playback pause.

Inside each mouth mask, the routine identifies the original coral smile and feathers a repair around its painted contour. A continuous strip of Candidate B skin sampled 27 native pixels below supplies the grain. Nearby intact B skin supplies a local RGB correction. The registered donor contributes the mouth pigment and its antialiased edge. The small and wide donors retain their original colour relationships, including the lighter tongue in the wide opening. No generation calls or external APIs were used.

The small-open frame passed its native, 3× and standing-size inspection before adapting the wide-open frame. At native size, the former smile tips have disappeared and the surrounding diagonal brush grain continues across the repairs. The wide mouth opens vertically about the same point as the small one. Both remain friendly, with a quiet lower face. [Small-open detail and gameplay pairs](review/small-inspection.png) · [Wide-open detail and gameplay pairs](review/wide-inspection.png)

## Saved-frame checks

| Native measurement | Small | Wide |
| --- | ---: | ---: |
| Changed RGB pixels | 893 | 1,184 |
| Changed pixels outside permitted mask / changed alpha samples | 0 / 0 | 0 / 0 |
| Changed transparent-edge pixels / overlap with approved blink changes | 0 / 0 | 0 / 0 |
| Dark mouth bounds, inclusive width × height | 40 × 16 px | 46 × 28 px |
| Center of pigment bounds, native (x, y) | (518.5, 405.5) | (518.5, 405.5) |
| Former smile pigment samples outside the new stroke checked / still dark | 163 / 0 | 76 / 0 |
| 95th-percentile RGB step across permitted boundary, neutral → speaking | 4 → 4 | 4 → 4 |
| Fine luminance variation, repaired skin / B texture sample | 1.61 / 1.59 | 1.66 / 1.63 |

The bounds use the same green-channel threshold on the donor and result. Both candidates reproduce their donor's bounds and pigment area at full-body scale. The maximum RGB step across either permitted boundary stayed at 6 on the 0–255 scale. Median dark mouth RGB was (183, 77, 56) for small and (178, 68, 49) for wide. The deeper red-brown and larger tongue plane make the second opening stronger. A nearby untouched skin strip measured 1.39 levels RMS; the source sample chosen to fill the smile tips has slightly stronger grain. Native face crops show no conspicuous patch edge. Each saved local patch reconstructs its full candidate exactly over B neutral.

## Playback review

Open the HTML from this checkout for Pause and Replay. The WebP is a standalone copy of the rendered sequence. Both use a single three-second elapsed-time schedule. The first speaking beat holds small → wide → small for 125, 180 and 115 ms. The second uses 105, 145 and 115 ms. Each beat returns to neutral, then the unmodified B1a blink closes for 115 ms during the pause. The result is a silent basic speaking gesture. Its fixed two-beat rhythm becomes recognizable on repeated loops.

The browser ran the sequence in real time. Every expected state appeared in order, and repeated poses including the return to neutral had identical rendered pixels. At 299, 255 and 191 px, neutral → small changed 54, 39 and 23 pixels respectively. Small → wide changed 71, 52 and 25. All display changes stayed in the projected mouth window. The blink touched only the eye windows. No head jump, body flicker or skin flash appeared in the sampled transitions. At 191 px the small opening occupies only about two rows of pigment; on a held frame it can read as a fuller smile. Its contribution is clearest between neutral and wide.

The verifier checked direct-file loading, pause and replay, and compared every decoded frame of the lossless WebP with the browser-captured rasters. The export uses the designed hold times. Actual browser frame times and the per-size differences are in [the playback record](evidence/playback.json). The study tests blink and speech in succession. Simultaneous blinking and speaking remains untested.

## Files and provenance

- The two full-size PNGs are the candidates. The three comparison PNGs and animated WebP are under [review](review/). [preview.html](preview.html) and [timeline.js](timeline.js) implement the standalone timed review.
- [local](local/) holds four cropped files per expression. The permitted mask is the resampled B0 grayscale mask, smile-repair is the applied skin-fill weight, pigment is the applied donor weight, and patch contains finished RGB with binary coverage. The common crop has top-left (479, 378), width 83 and height 57. Paste the patch once at that offset.
- [Small verification and hashes](evidence/small.json) and [wide verification and hashes](evidence/wide.json) identify every source, alignment, repair offset, output digest and test result. The approved B1a blink hash remains `441082d406d614b7e37c4bc3d522e0df4a0bb92f37580c7823a6b6f4ab1459ae`.
- [Adaptation routine](evidence/adapt.cjs), [browser verification and export](evidence/playback.cjs), and [comparison sheet routine](evidence/comparison.cjs) use the installed tools. [SHA256SUMS](SHA256SUMS) lists every delivered file other than the checksum list itself.

All B1b files are new and confined to this directory. Git short status matched preflight across all three repositories. In ecosystem-assets the new files fall inside the already-untracked facial-adaptation experiment. The other untracked experiments remain; ecosystem-skills and app-momee were clean. The complete B1a file checksum list passed before and after B1b. [Git status record](evidence/git-status.txt)

The experimental speaking frames await owner review.
