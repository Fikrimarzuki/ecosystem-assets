# M1.2E3 · Boy B resting smile

The registered resting smile is ready for owner visual review. At 132 px the original grin has a visible coral opening. The closed smile reads as a fine, tilted stroke, and Boy keeps his bright-eyed expression. The difference is visible on cream, charcoal and the bedroom plate. Open the gameplay sheets at 100% to judge the intended standing heights. [132 px comparison](review/gameplay-132.png)

## Artwork and provenance

The only new expression is [registered-resting-mouth.png](registered-resting-mouth.png). The open smile remains available in the [E0 neutral](../m1.2e0-boy-neutral-blink-mask/neutral/registered.png). Both use the 1010 × 1557 native canvas and sole anchor (495.5, 1505). Their standing crop is 647 × 1474 from (172, 31).

The [registered mouth mask](mouth-edit-mask.png) follows the original opening, including the corners, tooth sliver and rounded tongue. Its grayscale support is x = 488–611, y = 504–585 inclusive. White permits full replacement, intermediate values feather the rim and black protects the source. The traced contour is antialiased and softened with a 1.15 px Gaussian sigma. The mask occupies 7,563 pixels, including 5,856 at full weight.

The edit uses the E0 painting alone. An unobstructed patch between the eyes supplies skin texture at native scale. A smoothly varying colour correction matches that texture to the intact skin all around the mouth. The new stroke uses terracotta pigment sampled along Boy’s original upper mouth. Its tapered tips follow his tilted smile, with the higher corner on the viewer’s right. Generation and model-edit calls used: **0**. The paint geometry, sampling coordinates and compositing parameters are in [paint.cjs](evidence/paint.cjs). Exact source paths and SHA-256 digests are in [verification.json](evidence/verification.json).

## Review findings

The native face keeps the original gaze, cheek fullness and head angle. At 2× the skin continues across the former teeth and tongue with no visible rectangular patch or hard seam. The new stroke is smoother and quieter than the open mouth. Its fine edge becomes faint at 132 px, where the absence of the filled opening provides the strongest distinction. At 176 and 206 px the upward sweep is easier to read on its own. [Native face comparison](review/native.png) · [Enlarged mouth and cheek boundaries](review/mouth-seams.png)

| Verification | Result |
|---|---:|
| Native RGBA pixels compared | 1,572,570 |
| Changed pixels | 6,834 |
| Changed pixels outside mouth mask | 0 |
| Changed alpha samples | 0 |
| Mouth-mask pixels overlapping either eye mask | 0 |
| Changes in E0 fringe, visible brow, nose and cheek probes | 0 |
| 95th-percentile / maximum channel step across 416 adjacent rim pairs | 3 / 4 levels in each expression |

At 206, 176 and 132 px the resized sprites differ at 206, 164 and 111 pixels respectively. At 132 px, 33 pixels differ by at least 40 levels in one RGB channel. All 111 fall inside a 15 × 10 px mouth window. Changes start from a full copy of E0 and preserve the original alpha channel and hidden RGB outside the mask.

D3's canonical Boy B SHA-256 matched D0. The D3, E0, E1 and E2 checksum lists passed before painting and during final verification (10, 14, 12 and 14 files respectively). The registered neutral, closed-eye artwork and blink preview remain at their original paths. At preflight all three repositories were clean. This experiment adds one untracked directory to ecosystem-assets.

## Delivered files

| File | Purpose |
|---|---|
| [registered-resting-mouth.png](registered-resting-mouth.png) | Full registered candidate with original alpha |
| [mouth-edit-mask.png](mouth-edit-mask.png) | Full-canvas 8-bit grayscale permission mask |
| [review/native.png](review/native.png) | Both faces at native scale |
| [review/mouth-seams.png](review/mouth-seams.png) | Original, resting and mask boundary at 2× |
| [review/gameplay-206.png](review/gameplay-206.png) | Desktop standing height on three grounds |
| [review/gameplay-176.png](review/gameplay-176.png) | Phone portrait standing height on three grounds |
| [review/gameplay-132.png](review/gameplay-132.png) | Smallest standing height on three grounds |
| [evidence/paint.cjs](evidence/paint.cjs) | Deterministic artwork recipe |
| [evidence/review.cjs](evidence/review.cjs) | PNG comparison, source verification and sheet rendering |
| [evidence/verification.json](evidence/verification.json) | Source provenance, hashes and measured results |
| [SHA256SUMS](SHA256SUMS) | Digests of all other E3 files |
| [README.md](README.md) | Visual findings and inventory |

Run `shasum -a 256 -c SHA256SUMS` inside E3 to check the delivered packet. The paint recipe refuses to overwrite the artwork or mask.

**Recommended next test after owner approval.** Use these two registered paintings in an isolated resting → open → resting speaking beat at 132 px. Judge whether the existing grin suggests a spoken opening or simply a change of mood before considering another mouth drawing.
