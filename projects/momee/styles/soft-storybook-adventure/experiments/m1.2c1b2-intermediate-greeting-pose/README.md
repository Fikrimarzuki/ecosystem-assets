# Momee M1.2C1b2 · Intermediate greeting pose

**One static mid-lift drawing is ready for owner review.** Mom’s anatomical left forearm reaches outward at lower-chest height. The thumb separates, the index and middle fingers lead the turn, and the ring and little fingers remain curled. [Full pose](artwork/intermediate.png) · [Isolated arm](artwork/intermediate-arm.png)

## Owner review

| Sequence | What to inspect |
|---|---|
| [Neutral → small release → intermediate → raised greeting](review/forward.png) | The elbow moves out slightly as the wrist arcs away from the waist. The partially visible palm introduces the finger opening before the hand reaches cheek height. |
| [Raised greeting → intermediate → small release → neutral](review/reverse.png) | The two lower fingers fold back before the palm returns edge-on. The wrist travels outward, then down and inward. The shoulder stays attached in all four drawings. |
| [191 px on cream, charcoal and bedroom](review/standing-191.png) | The hand is about 16 px wide beyond the cuff. Two leading fingertips separate in the silhouette. The curled pair reads as one group. Charcoal gives the clearest thumb and gaps. Against the pale room, the lifted hand can also read as indicating something when seen alone. |
| [255 px](review/standing-255.png) · [299 px](review/standing-299.png) | The direction of the turn and the curved compression fold inside the elbow are easier to see. The new hand has more shading around the thumb pad than the approved raised palm. |

## Transition feasibility

Both orders read plausibly as a sequence of key poses. At 191 px the wrist travels 30.8 px from release to intermediate and 31.7 px from intermediate to greeting. Switching drawings directly at either interval would show a jump.

A separate static comparison puts all three wrists at the same point and aligns the forearms. It shows which changes remain after removing arm travel. On entry, the thumb and leading fingers separate from the grouped resting hand. On exit, the palm broadens and the two curled fingers open. At gameplay scale, the adjacent aligned pairs differ at 63 and 74 distal silhouette pixels respectively, using 50% alpha. These counts describe this alignment and crop. The upper handoff deserves the closest timing review in both directions. [Wrist-aligned comparison](review/wrist-aligned.png) · [Measurement geometry](evidence/handoff.json)

**Recommended next milestone:** after visual approval, test locally transformed arm segments through these keys at 191 px in both directions. Expand the preview’s arm rectangle and viewport to cover native x = 1072 plus filtering margin. If the opening still pops, the specific missing drawing is an oblique-up forearm between horizontal and cheek height, with the ring and little fingers halfway extended, thumb opening outward and cuff following the wrist. If the earlier turn pops, inspect the thumb just separating while the other fingers are still grouped on a diagonally rising forearm. The static evidence establishes the order and proportions. Smooth lift and lowering remain unverified.

## Placement and verification

The cutout measures **444 × 242 px**. Place its upper-left corner at **(629, 541)** in B0 coordinates. The full composite adds **64 px of canvas on the right**. All original body coordinates and sole positions are retained. The fingertip reaches x = 1072 and would be clipped on the original 1024 px canvas. The comparison sheets use common framing for all four poses.

One edit produced the sleeve fold and an initial broad palm. A second edit refined the same pose into a narrower palm with curled fingers. Both generated originals and exact prompts are preserved. The final composite uses the second edit, the original C1a proximal sleeve, and the existing hidden body repairs. [Provenance](evidence/provenance.json) · [Registration and compositing](evidence/prepare.cjs)

All 166 checksums listed across the eight earlier packets passed before and after preparation. The new experiment directory is the only Git status addition. The skills and application repositories were clean at both checks. This milestone ends with static artwork for owner review. [Seam and occlusion report](verification.md) · [File inventory and SHA-256 checksums](SHA256SUMS)
