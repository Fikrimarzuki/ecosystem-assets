# Momee M1.2B1a · Full-body blink

**One blink candidate is ready for owner visual review.** Candidate B keeps the H2-02 closed-lid shapes and its own peach gouache grain. The right-eye crease, open-eye whites and iris outlines disappear on closure. Her smile, brow and cheek discs stay still. The two soft downward arcs remain readable on the complete standing figure at 191 px. No generation calls were used.

[Transparent blink candidate](blink.png) · [115 ms blink preview at three sizes](review/blink-preview.webp) · [Original B, adapted B and H2-02 reference](review/faces.png) · [Enlarged eyelids](review/eyelids.png) · [299, 255 and 191 px standing comparison](review/gameplay.png)

## How the paint was adapted

The base is the verified 1024 × 1576 M1.2B0 transparent composite. Its face pixels in the edit region match the selected opaque M1.2A B original exactly. The approved H2-02 blink and its B0 mask use a 1122 × 1402 canvas. B0’s established mapping resizes them to 684 × 855 and places them at (170, 55) in B. The donor supplies the two brown brushstrokes and their antialiased edges.

Inside each mapped eye, the routine finds the open-eye paint, clears its footprint with a softly weighted fill, then places the registered lid. The fill samples continuous brush grain from B’s own skin between the eyes. Nearby intact B skin supplies a slowly varying RGB correction. The texture samples are taken at offsets (+77, −9) and (−78, −12) from the respective target positions. Low, warm blush and fringe-shadow pixels at the outer margin are protected. All edits operate on RGB only.

The faint viewer-right arc reported in B0 is already present in B neutral, just above the old mask. To remove it on closure, the adaptation includes a **separate narrow strip following that crease**. Its feather ends within 4.1 source pixels of the recorded path. Of the 7,989 changed pixels, 7,699 are in the mapped eye mask and 290 lie in this crease extension. The eyebrow lies above the strip. The colored overlay shows the mapped eye regions in blue and the added crease region in plum. [Edit region](review/edit-region.png) · [Absolute RGB difference, amplified 3×](review/difference.png)

## What was checked

| Check | Result |
| --- | --- |
| Unrelated pixels and transparency | Zero changed pixels outside the combined edit region, zero changes to alpha, zero changes to transparent or partially transparent edges. |
| Position of the two closed lids | The mapped donor and adapted dark pigment have identical bounds and centroids. Centers are (442.71, 330.93) and (597.15, 330.46) in B coordinates. |
| Eye remnants | No visible white, circular iris rim, catchlight or extra right-eye arc in the native and enlarged views. All 898 sampled former white pixels and 3,944 former dark eye pixels outside the new lid weights cleared the residual-colour check. |
| Local colour and grain | High-frequency luminance RMS is 1.93 in repaired skin, 1.92 in its B texture samples and 1.93 in an untouched bridge sample, on an 8-bit scale. The fine diagonal grain remains visible around the lids. |
| Skin joins | Across 620 adjacent pixel pairs crossing the permitted boundary, the 95th-percentile largest RGB-channel step is 11 in neutral and 12 in blink. The maximum changes from 35 to 39. The native face and 2× eye crops show no conspicuous patch outline. |
| Neutral-to-blink transition | Lossless WebP contains neutral for 850 ms, blink for 115 ms, then neutral for 2,535 ms. All three decoded frames equal their intended rasters. There are zero changed display pixels outside the eye windows at all three sizes; the 191 px standing view changes 279 pixels on closure. |

The recovered skin inside the former open eyes uses neighbouring B paint; the source has no painting of what lies beneath an open eye. Native inspection remains the most informative check for the texture repair. At 191 px the visual cue is the disappearance of the eye whites and the pair of short brown lids. The preview is a fixed two-state art test.

## Files and verification

The local data uses a **248 × 88** crop with top-left origin **(396, 277)** in the 1024 × 1576 base. The [final patch](local/final-patch.png) contains the finished RGB with binary patch coverage. Pasting it once at that offset reproduces the candidate exactly. The feather is already baked in.

| Files | Use |
| --- | --- |
| [blink.png](blink.png) | Full-resolution experimental frame |
| [authorized.png](local/authorized.png), [skin-and-lid-weight.png](local/skin-and-lid-weight.png), [lid-weight.png](local/lid-weight.png) | Local edit envelope, applied blending weight and donor-stroke weight |
| [donor-lids.png](local/donor-lids.png), [final-patch.png](local/final-patch.png) | Mapped pigment with support alpha, and the finished patch |
| [review/](review/) | Animated preview, native face comparison, enlarged eyelids, standing-size sheet, edit outline and difference visualization |
| [adapt.cjs](evidence/adapt.cjs), [review.cjs](evidence/review.cjs) | Deterministic adaptation and independent saved-file comparison/preview checks using installed tooling |
| [provenance.json](evidence/provenance.json), [verification.json](evidence/verification.json) | Source hashes, mapping, crease path, output hashes and measured results |
| [Git status](evidence/git-status.txt), [SHA256SUMS](SHA256SUMS) | Workspace comparison and complete file checksums |

The source H2-02 blink was previously generated and reviewed in M1.1i-B1. This adaptation used local compositing throughout. The earlier B0 checksum list and source digests passed. The sole new Git status entry is this facial-adaptation experiment under ecosystem-assets. The seven earlier untracked experiments remain. Both ecosystem-skills and app-momee were clean at preflight and handoff.

**B1b recommendation.** After owner approval of the blink, test the small-open mouth first. Preserve the mouth pigment and replace the former smile tips with nearby B skin, then check that the opening reads at 191 px before moving to the wide mouth. B1a ends with this single blink candidate.
