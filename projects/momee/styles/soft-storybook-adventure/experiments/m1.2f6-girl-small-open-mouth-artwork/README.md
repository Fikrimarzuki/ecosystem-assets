# M1.2F6 · Girl B small-open speaking mouth

One [registered small-open still](registered-small-open.png) is ready for owner review. At 132 px the F4 resting stroke, the new centered coral opening and the original upturned smile remain distinguishable on cream, charcoal and the bedroom painting. The new mouth suggests a quiet syllable. The original carries more warmth through its wider span and higher viewer-right corner. [Actual-size gameplay comparison](review/gameplay-132.png) · [Native comparison](review/native.png)

## Shape and paint

F5's long utterance repeatedly widened the original smile. Here the corners come inward and the center opens a little deeper. The gentle rise toward viewer-right follows Girl's existing facial asymmetry. The approved F1 registered neutral supplies the canvas, skin and pigment. The local F4 skin-repair method restores grain where the old corners stood, using skin 34 native pixels lower and matching color to intact skin above and below each repaired column. A new Girl-specific contour carries the original terracotta corner paint near the upper edge and a softer coral wash below. Zero image-generation or model-edit calls were used.

| Mouth | Native pigment width × height | Central depth at x = 585 | Horizontal center |
| --- | ---: | ---: | ---: |
| F4 resting | 50 × 12 px | 5 px | 585.5 |
| F6 small opening | 40 × 18 px | 18 px | 585.5 |
| Original cheerful smile | 68 × 25 px | 13 px | 585.5 |

These measurements use the same F4 pigment threshold for all three mouths. The original smile's bounding box includes its raised corner. Central depth measures the opening directly. At 2×, both former corners blend into the skin, the chin texture continues through the crop, and the coral shading stays within the new contour. I saw no residual smile line, rectangular patch or boundary seam. [Enlarged mouths, cheek and mask boundary](review/mouth-and-cheek-2x.png)

## Smallest-size review

At 206 and 176 px, the narrower corners and central depth are easy to see. At 132 px the chief cue is the shape of the whole mark. Rest is a fine stroke, the ordinary opening is compact and filled, and the cheerful smile sweeps farther sideways. The coral gradient becomes hard to resolve at that size. The comparison supports a playback test after owner approval. It establishes static readability only.

| Pair, 132 px standing height | Changed displayed pixels per ground | Pixels differing by ≥ 40 in one RGB channel |
| --- | ---: | ---: |
| Resting and small-open | 42 | 5 |
| Small-open and original | 59 | 7 |
| Resting and original | 56 | 7 |

## Registration and blink compatibility

The six static combinations share the 1055 × 1491 canvas, 737 × 1289 standing crop at (136, 111) and sole anchor (504.5, 1400). The new mouth changes **1,260 native RGB pixels** relative to the original smile and **633** relative to F4 rest, with identical counts for open and closed eyes. The two approved smiles differ by 1,168 pixels. All changes are inside the F1 mouth support. There were zero changed rim pixels, alpha differences or overlapping eye/mouth mask pixels.

All three blink pairs retain precisely the same 13,560 approved F2 eye changes. Both independent composition orders agree pixel for pixel, preserving hair, nose, blush, chin, clothing and baseline. The endpoint columns on all nine gameplay panels match the saved F4 controls exactly. The D1, D3, E5 and F0–F5 checksum inventories, D3 selection, canonical Girl, F1 masks and bedroom source passed verification. F0 and F3 are read-only inputs to this milestone. [Six static combinations](review/six-states.png) · [Verification and hashes](evidence/verification.json)

## Exact file inventory

| File | Contents |
| --- | --- |
| `registered-small-open.png` | Full registered still with open eyes |
| `registered-blink-small-open.png` | Identical mouth with the approved F2 closed eyes |
| `review/native.png` | Three native-resolution faces on all three grounds |
| `review/six-states.png` | Three mouths crossed with open and closed eyes |
| `review/mouth-and-cheek-2x.png` | Native details enlarged 2×, including chin, changed pixels and mask limits |
| `review/gameplay-206.png` | Three mouths at 206 px on all three grounds |
| `review/gameplay-176.png` | Three mouths at 176 px on all three grounds |
| `review/gameplay-132.png` | Three mouths at 132 px on all three grounds |
| `evidence/compose.cjs` | Local skin repair, contour and two registered exports |
| `evidence/review.cjs` | Static inspection and gameplay sheets |
| `evidence/verify.cjs` | Independent native, registration, checksum and rendered-panel checks |
| `evidence/provenance.json` | Input and output hashes, contour, donor offset and generation record |
| `evidence/verification.json` | Exact counts, bounds, pigment measurements and per-ground comparisons |
| `README.md` | Findings and file inventory |
| `SHA256SUMS` | Digests of the other fourteen files |

Run `shasum -a 256 -c SHA256SUMS` from this directory for a read-only audit.

**Recommendation after owner approval:** Proceed to M1.2F7, Girl B Three-State Speaking Test. Run F5 and F7 with identical beat times and blink timing at 132 px. Use the F6 opening for ordinary syllables and reserve the original cheerful smile for occasional emphasis. Judge whether the phrase reads more clearly in motion.
