# M1.2D3 · Family visual checkpoint

**Use Mom B, Dad B, Boy B and Girl B as the experimental family reference.** The read-only registry points to the exact source artwork, including the selected, extended-canvas full-body Mom B and her original H2-02 visual authority. It records the selected B artwork and retained A fallback for Dad, Boy and Girl. All artwork remains in its originating experiment. [Selection registry and source hashes](selection.json)

[Four-character portrait](review/family-lineup.png) · [Desktop bedroom](review/desktop.png) · [Phone portrait](review/phone-portrait.png) · [Landscape with dialogue](review/landscape-dialogue.png)

## Family proportions

| Character | Selected standing span in source pixels | Approximate heads tall | Family portrait height |
| --- | ---: | ---: | ---: |
| Dad B | 1,471 | 3.93 | 388 px |
| Mom B | 1,445 | 3.66 | 368 px |
| Boy B | 1,473 | 2.51 | 249 px |
| Girl B | 1,288 including bow | 2.45 including bow, 2.52 from hair crown | 235 px |

Source span measures the distance between crown and sole rows. Display height counts the painted rows inclusively. Chin landmarks are visual estimates. The original master’s approximate heads-tall values were 3.43 for Dad, 3.44 for Mom, 2.15 for Boy and 2.20 for Girl. The selected paintings have smaller heads relative to their bodies, especially the children and Dad. The lineup retains the master’s standing heights with uniform scaling and both feet on a common floor. Dad stands 5.4% taller than Mom, and their heads are each about 100 px tall at portrait scale. [Master measurements](../m1.1i-a-character-preparation/evidence/measurements.json) · [Mom measurements](../m1.2a-full-body-mom/evidence/measurements.json) · [Dad and children measurements](../m1.2d2-dad-shape-first-gouache/evidence/measurements.json)

## Visual review

At portrait size, Mom’s coral blouse and large red-brown waves balance Dad’s muted olive jacket and cropped dark sweep. Their longer lower faces, smaller eye openings and longer limbs establish the adult pair. The children share the warm skin, brown upper lids, small eye highlights and rounded paint edges. Boy’s broken fringe and hoodie create a short, angular silhouette beside Girl’s long hair, bow and flared pinafore. The ochre accents on their clothes tie them together. Boy has more individual strokes in the fringe than Mom or Dad. Dad’s brushed jacket and subdued cheek colour make him quieter than the others without breaking the family palette.

The desktop sheet retains jacket pockets, the hoodie badge and the pinafore fasteners. In portrait, the four figures fit across a 390 px-wide crop and their silhouettes remain individually legible. At 191/132 px, the faces, major clothing shapes and shoe pairs still read. Dad’s sideways near eye can look half-closed, Girl’s smile is a small mark, and the two children’s chest motifs lose their internal detail. Fingers and laces contribute little at this size. Dad stands at the viewer’s left so his painted gaze leads toward the children.

| Bedroom view | Camera zoom | Both adults | Both children |
| --- | ---: | ---: | ---: |
| Desktop | 1.03 | 299 px | 206 px |
| Phone portrait | 0.88 | 255 px | 176 px |
| Landscape with dialogue | 0.66 | 191 px | 132 px |

These are static art-review compositions using the existing Momee bedroom and its established 290/200 adult/child world-height convention. The landscape sheet uses the dialogue camera scale and omits interface elements. Open the PNGs at 100% for one sheet pixel per nominal CSS pixel. [App height convention](../../../../../../../app-momee/scripts/assets/height-lineup.mjs) · [Camera measurements](../../../../../../../app-momee/docs/architecture.md)

## Fallback decisions

Dad A retains direct eye contact and a broader smile. Boy A retains the level frontal gaze. Girl A retains the family master’s direct, open smile. All three A originals remain available at registry-pinned paths. Girl B and Dad B refer to their reviewed refinements in `originals/B.png`. Each first pass remains in its source packet. [Dad A](../m1.2d2-dad-shape-first-gouache/originals/A.png) · [Boy A](../m1.2d0-first-child-shape-first-gouache/originals/A.png) · [Girl A](../m1.2d1-girl-shape-first-gouache/originals/A.png)

## Recommended next milestone

**Prepare a registered neutral and blink-edit mask for Boy B only.** Use his existing painting, anchor the canvas to his soles and document each eye along its own inclination. Preserve an untouched neutral control. Verify exact neutral reconstruction, show the mask limits against the fringe, brows and cheeks, and inspect the overlay at 132 px. The reusable output is a small character-specific registration and mask record plus a pixel-difference check. Stop at mask review before creating an expression. [Character motion evidence and limits](animation-readiness.md) · [Verification and reproduction](verification.md)
