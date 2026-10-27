# H2-02 · B1 facial expressions

**Owner review · 1 December 2026.** Three built-in image edits produced three experimental candidates. The blink passed its technical and visual review before either speaking mouth was generated. Three of six permitted calls were used. The fourth frame is the verified B0 neutral.

[Neutral, blink, small-open and wide-open at 160, 128 and 96 px](review/comparison.png) · [Native face crops and enlarged features](review/details.png) · [Where the frames change](review/change-map.png)

| Frame | Result |
| --- | --- |
| [Neutral](../b0/neutral/composite.png) | Original H2-02 expression, open eyes and a single coral smile stroke. |
| [Blink](candidates/blink.png) | Two gently descending brown arcs replace the open eyes. The smile and cheek discs hold still. The closure reads clearly at 96 px. |
| [Small-open](candidates/mouth-small.png) | A shallow muted-rose opening suggests a soft syllable. It reads distinctly at 160 and 128 px. At 96 px the opening is about two pixels tall and can read as a fuller smile. |
| [Wide-open](candidates/mouth-wide.png) | A taller, rounded opening and a quiet coral tongue plane make the strongest speaking silhouette. At 96 px, most of the distinction comes from the depth of the opening. |

## Seam and identity checks

All candidates are 1122 × 1402 straight-alpha RGBA on the neutral head pose. A second comparison of the saved PNGs found **zero changed pixels outside each permitted mask and zero changed alpha samples anywhere**. The RGB of every other feature, including the open eyes in both speaking frames, is identical to neutral.

| Candidate | Changed pixels | Brush-mark centre in native pixels | 95th-percentile RGB step crossing mask boundary, neutral → candidate |
| --- | ---: | --- | --- |
| Blink | 21,390 | (448, 451) and (701, 451) | 14 → 13 |
| Small-open | 3,238 | (572, 575) | 6 → 5 |
| Wide-open | 5,653 | (572, 575) | 6 → 5 |

The boundary step is the largest channel difference across neighbouring pixels on opposite sides of the mask, on a 0–255 scale. B0’s neutral mouth anchor is (572, 573). Both speaking marks sit two source pixels below it and share the same centre. The enclosed pigment bounds, including a narrow sampling margin, are 67 × 27 px and 78 × 47 px. Across five unchanged landmark windows, the fitted offsets varied by at most one source pixel. The median global translation was zero for every edit.

**Visual inspection.** The first blink composite showed small angular skin marks above the blush. A compositing correction kept the surrounding skin registered and placed the two generated lid strokes independently, at their generated widths. In the resulting native crops the peach grain continues to the blush edges with no conspicuous patch outline or residual eye white. The still blink has a restful quality. How briefly it needs to appear to read as an ordinary blink is a timing question. [Gate 1 detail](review/gate1-details.png) · [Gate 1 gameplay views](review/gate1-comparison.png)

The mouth crops show continuous peach paint through the former smile tips. The wider mouth has a brush edge consistent with the simple painted nose and cheeks. For an additional texture check, the RMS of fine luminance variation in peach skin inside the blink, small and wide edits was 1.18, 1.16 and 0.96 levels. In nearby neutral skin it was 1.04, 1.10 and 1.08. These are descriptive texture comparisons between different skin samples. The still sheets establish neither motion continuity nor production approval. [Independent checks](evidence/independent-checks.json)

## Method and provenance

The complete B0 checksum list passed before generation and after compositing. The original H2-02 hash was verified as `5d0fc4212b8ce3f6e5dee5c70e7f72b9ab990c1102ae1b48be3eb29ae55cb506`. Each call edited the same unscaled 600 × 600 face crop beginning at (260, 155). Every returned 1254 × 1254 PNG is preserved byte-for-byte and checked against its generator cache file. [Crop](inputs/h2-02-face.png) · [Originals](originals/) · [Exact prompts](prompts/) · [Provenance and checksums](provenance.json)

Each edit was registered back to source scale. The two speaking shapes were uniformly scaled to 90% and 82% of their respective generated sizes to fit the solid interiors of their masks. The blink used generated peach paint from above the lids where registration uncovered skin. The process matched the adjacent skin colour, blended the boundary correction inward, then composited RGB through the B0 grayscale mask on a fresh neutral copy. All other generator changes were discarded. [Compositing code](evidence/integrate.py) · [Blink registration](evidence/blink-integration.json) · [Small registration](evidence/mouth-small-integration.json) · [Wide registration](evidence/mouth-wide-integration.json)

**Git status.** All new files are in this B1 directory, within the already-untracked facial-animation experiment. The three repositories’ short status listings match their pre-generation snapshots. The app was clean. Existing changes in ecosystem-skills were preserved. [Assets](evidence/ecosystem-assets-after.txt) · [App](evidence/app-momee-after.txt) · [Skills](evidence/ecosystem-skills-after.txt)

**Recommendation for M1.1i-C.** After owner visual approval, test blink duration and the neutral → small → wide → small → neutral sequence at 128 and 96 px. The decision to make at tight size is whether the shallow mouth reads clearly enough in motion to earn a separate speaking frame. B1 ends with these still candidates.
