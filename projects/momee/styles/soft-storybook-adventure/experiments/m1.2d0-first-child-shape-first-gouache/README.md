# M1.2D0 · First Boy in Shape-first Gouache

**Recommend Boy B for owner visual review.** The inclined brow line and slight head tilt make him look as if he is listening. His hoodie badge stays distinct from its drawstring and his hair reads in broad painted clumps beside Mom. A is a credible alternative if a level, forward-looking face is preferred. Both use the master Boy’s daytime hoodie, shorts and sneakers. The relaxed arms were a staging choice for judging the silhouette.

[Family lineup](review/family-lineup.png) · [Face and paint detail](review/face-and-paint.png) · [Bedroom at three sizes](review/gameplay-bedroom.png) · [Master and candidates at placeholder sizes](review/gameplay-identity.png)

## Visual findings

| Feature | Boy A | Boy B |
| --- | --- | --- |
| Hair and expression | The sweeping fringe and level brown eyes are closest to the master’s expression. A bright streak on the left catches attention before the eyes at larger sizes. | Broad alternating chestnut shapes and an off-centre smile sit well beside Mom’s swept hair and simple eyes. The crown flicks are larger and more graphic than the master’s. |
| Clothing and colour | Cream, ochre and denim sit comfortably beside Mom’s coral and ivory. The right-hand cord on the page touches the bear emblem and they merge when reduced. | A strip of ivory separates cord and emblem. The hoodie, shorts and pale shoe caps give three clear value groups against the warm room. The bulkier hoodie visually shortens his legs. |
| Paint and family resemblance | Bristle marks are especially visible on the fringe, sleeves and shoes. The relatively heavy blue cords draw the eye down the body. | The cheeks, simplified nose and soft brown upper lids echo Mom. His brush marks in the fringe are more numerous than hers. Both boys have rounder eye openings and larger smiles appropriate to the child design. |
| Small-size reading | At 132 px the open smile, cuffs, shorts and turned shoe remain clear. At 110 px the chest reads mainly as blue marks. | At 132 px the gaze, open smile, golden badge centre and paired shoes survive. At 110 px the head tilt is still apparent. Individual bear ears, laces and fingers cease to carry much information. |
| Possible layer boundaries | The level eyes and front-facing mouth offer straightforward landmarks. The cheek, brow and fringe are close, and the cord and badge share an edge. | The separated chest marks and clear wrist cuffs offer plausible boundaries. A later face edit would need to follow the inclined eye line. Neither original contains hidden skin, shoulder or fabric under the overlapping paint. |

The master’s stronger outline, subtler fringe highlights and proportionally larger head remain visible differences. B’s blue-and-cream silhouette and warm face are recognizable across the bedroom panels. The largest common mismatch is how much smaller the boys’ heads are than the master Boy’s at equal standing height.

## Proportions and display scale

| Figure | Standing span, native px | Crown to chin, approx. px | Heads tall |
| --- | ---: | ---: | ---: |
| Master Boy | 249 | 116 | 2.15 |
| Boy A | 1436 | 560 | 2.56 |
| Boy B | 1473 | 587 | 2.51 |
| Master Mom | 368 | 107 | 3.44 |
| Selected Mom B | 1445 | 395 | 3.66 |

The lineup retains the master’s shared floor and original Boy, Girl, Mom and Dad heights of approximately 249, 235, 368 and 388 px. Alongside the master, each Boy alternative is displayed at 249 px and the selected Mom at 368 px. At this scale A’s head is about 97 px and B’s about 99 px, beside Mom B’s 101 px. The master Boy’s head exceeds his mother’s by about 9 px. Both candidates therefore read a little older than the master despite their short limbs. B is the closer of the two.

Both original PNGs are 1010 × 1557 px. The measurement routine uses the span from the first to last 50%-opacity row of a diagnostic sky-colour matte. Chin rows were visually estimated to within about five native pixels. All placements use uniform scaling. The two existing figures’ measurements come from M1.1i-A and M1.2A. [Boy coordinates and measurements](evidence/measurements.json)

| View | Measured app zoom | Boy at 200 units | Mom at 290 units | Documented placeholder Boy |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 1.03 | 206 px | 299 px | 173 px |
| Phone portrait | 0.88 | 176 px | 255 px | 147 px |
| Landscape with dialogue | 0.66 | 132 px | 191 px | ≈110 px |

The bedroom sheet applies the app lineup’s 200/290 world-unit targets to the previously measured camera zooms. This gives Boy about 69% of Mom’s height, close to the master’s 68%. The cream-ground sheet uses the app’s documented placeholder measurements for a second, smaller readability check. Both are offline review sheets. Open them at 100% to inspect individual display pixels. [App family-scale targets](../../../../../../../app-momee/scripts/assets/height-lineup.mjs) · [Documented app viewport measurements](../../../../../../../app-momee/docs/architecture.md)

## Originals and verification

- [Boy A original](originals/A.png) and [Boy B original](originals/B.png) preserve the two built-in image-generation outputs byte for byte. The pale sky ground has slight pigment variation. The review sheets use a colour-distance matte derived from a sampled sky margin. At native resolution the finest hair fringes remain sensitive to the matte threshold.
- [Prompt A](prompts/A.txt), [prompt B](prompts/B.txt) and [provenance](provenance.json) record both calls, the ordered reference images, source hashes and generated-cache matches. The reference crops are in `evidence/`. The body review uses M1.2B0’s verified transparent Mom. The generation style references came from the selected M1.2A painting and the original H2-02 portrait.
- [Review routine](evidence/build-review.cjs) records the crops, colour-key parameters, camera placements and measurement method. [SHA-256 inventory](SHA256SUMS) covers every packet file except the inventory itself. Run `shasum -a 256 -c SHA256SUMS` from this directory.
- **Status:** experimental illustrations awaiting owner review. Layer feasibility is inferred from visible boundaries. Facial edits, joint movement and motion continuity remain untested.
