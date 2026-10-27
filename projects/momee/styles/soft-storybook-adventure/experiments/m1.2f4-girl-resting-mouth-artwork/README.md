# M1.2F4 · Girl B resting smile

The [registered resting smile](registered-resting-mouth.png) is ready for owner visual review. Girl's viewer-right mouth corner stays higher and her sideways gaze and cheeks carry her original expression. The new mouth reads as a quiet listening smile with both open and closed eyes. [Four static combinations](review/four-states.png)

## What the two paintings show

Before painting, I inspected the F1 face at native resolution and the registered original at 132 px. The original mouth has a shallow coral interior, a darker upper edge and terracotta corners. At the smallest size the colored opening reads as a small smile. This made the existing painting a plausible open state for a two-state speaking test.

| Native measurement | Original open smile | Resting smile |
| --- | ---: | ---: |
| Pigment bounds, right and bottom exclusive | (552, 554) to (620, 579) | (561, 559) to (611, 571) |
| Pigment width × height | 68 × 25 px | 50 × 12 px |
| Pigment bounding-box center | (585.5, 566) | (585.5, 564.5) |
| Painted depth at x = 585 | 13 px | 5 px |
| Representative pigment | Corner RGB (167, 73, 49), interior (242, 133, 98) | Stroke RGB (193, 94, 65) |

The horizontal center is identical. Closing the opening lifts the pigment-box center by 1.5 native pixels, about 0.15 display pixel at 132 px. The closed mark consists of one tapered upward curve. The skin visible below it occupies the former interior. At 2×, the painted grain runs through that area and the corners blend into the surrounding face. I saw no residual coral island or edge seam. [Enlarged mouth, cheeks and mask boundary](review/mouth-and-cheek-2x.png)

At 206 and 176 px the slimmer resting stroke is easy to identify beside the broader original. At 132 px the coral area remains apparent in the original and the resting stroke becomes fine. Both keep the same expression around the eyes. I could distinguish them on cream, charcoal and the bedroom painting. The change is small enough that ordinary speech still needs a playback test. [132 px sheet at actual standing height](review/gameplay-132.png)

| Standing height | Display pixels changed per ground | Pixels with a channel change ≥ 40 |
| --- | ---: | ---: |
| 206 px | 89 | 15 |
| 176 px | 77 | 11 |
| 132 px | 56 | 7 |

## Paint and verification

The compositor uses Girl B's own paint. A strip of skin 34 native pixels below the old mouth supplies fine texture. Its color is matched to intact paint above and below each repaired column. The new stroke uses a blend of her original corner pigment and central coral. The approved F1 grayscale mask constrains the entire edit. The compatibility still uses the same finished mouth on the approved F2 closed eyes. Image-generation calls used: **0**. [Recipe and source hashes](evidence/provenance.json)

The four expressions share a 1055 × 1491 canvas, a 737 × 1289 standing crop from (136, 111) and the sole anchor (504.5, 1400). Full-canvas comparisons found:

- **1,168 mouth pixels changed** with either eye state. Zero changes fall outside F1 mouth support or on its outermost rim.
- **Zero alpha changes**, zero eye/mouth mask overlap and zero differences between the two orders of eye and mouth composition.
- **13,560 eye pixels changed** with either mouth. The original smile and F2 blink are consumed directly from their registered upstream PNGs.
- All nine original-smile review panels match F2's control panels pixel for pixel. D1, D3, E3, E5, F0, F1, F2 and F3 checksum inventories pass, as do the canonical Girl B and bedroom hashes. [Detailed measurements](evidence/verification.json)

F3 used the original smile as its resting mouth for the blink test. The word “resting” in this packet identifies the new closed-mouth candidate. The existing F0 and F3 mappings retain their reviewed behavior.

## Owner decision

**Recommend an isolated two-state speaking feasibility test after owner approval.** Use the new resting smile and original open smile at 132 px first. Watch whether the change reads as a syllable or simply a warmer smile. If it reads only as a mood change, the smallest additional drawing would be one slightly deeper, less upturned ordinary opening on the same center.

## Exact inventory

| File | Contents |
| --- | --- |
| [registered-resting-mouth.png](registered-resting-mouth.png) | Open eyes with the new closed-mouth smile |
| [registered-blink-resting-mouth.png](registered-blink-resting-mouth.png) | F2 closed eyes with the identical new smile |
| [review/native.png](review/native.png) | Native-resolution original and resting face on the three grounds |
| [review/mouth-and-cheek-2x.png](review/mouth-and-cheek-2x.png) | Enlarged corners, former interior, skin and difference overlay |
| [review/four-states.png](review/four-states.png) | Four native face combinations |
| [review/gameplay-206.png](review/gameplay-206.png) | Original and resting at desktop standing height |
| [review/gameplay-176.png](review/gameplay-176.png) | Original and resting at portrait standing height |
| [review/gameplay-132.png](review/gameplay-132.png) | Original and resting at the smallest standing height |
| [evidence/compose.cjs](evidence/compose.cjs) | Local pigment, grain and static composition recipe |
| [evidence/review.cjs](evidence/review.cjs) | Native and gameplay sheet renderer |
| [evidence/verify.cjs](evidence/verify.cjs) | Independent decoded-pixel, registration, upstream and rendered-panel checks |
| [evidence/provenance.json](evidence/provenance.json) | Input and output hashes, contour and donor parameters |
| [evidence/verification.json](evidence/verification.json) | Verification results and pigment measurements |
| [README.md](README.md) | Findings and inventory |
| [SHA256SUMS](SHA256SUMS) | Checksums of the other fourteen files |

Run `shasum -a 256 -c SHA256SUMS` from this directory to audit the saved packet.
