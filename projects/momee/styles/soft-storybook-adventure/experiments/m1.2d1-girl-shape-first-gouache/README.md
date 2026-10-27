# M1.2D1 · Girl in Shape-first Gouache

**Recommend Girl B for owner visual review.** Beside Boy B she looks like a younger sibling listening to him. Her full cheeks, small smile and sideways gaze give her a different expression from his open grin. The pink bow, brown hair and pinafore identify her even when the facial detail gets small. **Girl A** keeps the master’s direct greeting and is the stronger choice if that expression matters most.

[Family lineup](review/family-lineup.png) · [Face, paint and clothing](review/face-and-paint.png) · [Bedroom at gameplay size](review/bedroom-gameplay.png)

## What the paintings retain

| Feature | Girl A | Girl B |
| --- | --- | --- |
| Face and eyes | Level gaze, open smile and small upper lashes are closest to the original Girl. At small size the open mouth has nearly the same shape as Boy B’s. | Round cheeks and dark upper lids echo the other family members. Her eyes turn toward Boy in the lineup. The slight smile is quieter than the reference Girl’s. |
| Hair and bow | Long chestnut hair flares out on both sides. The light streaks and curling tips make a lively silhouette that is also quite wide. | The darker, simpler sweep puts more emphasis on her face. The two-loop bow breaks the crown silhouette. Both candidates have a larger bow than the master. |
| Outfit and paint | Heart-shaped fasteners and a warm salmon pinafore give the closest match to the master’s bib. The stronger gold sprig and large skirt folds survive reduction. | Dustier rose separates her dress from Mom’s coral blouse. Round buttons retain the hearts as tiny inset marks. The ivory collar and broad matte folds read beside Boy’s blue-and-cream hoodie. |
| Neutral stance | Both feet and hands are visible. The hands approach the flared skirt near the fingertips. | Both hands clear the skirt more consistently, and the two shoes are easy to distinguish. The compact lower body helps her read young. The dark back hair still overlaps the shoulders. |

All three selected family paintings use single eye catchlights, warm cheek patches and broad shadow shapes. The girls’ glossy-looking eye dots are small, while the hair, skirts and shoes retain visible dry brushwork. Girl A’s eye contact and smile are closer to the old reference. B’s gaze and rose dress give the siblings more distinct personalities.

## Scale and proportion

| Figure | Standing span including bow or crown | Hair crown to chin | Heads tall, hair crown to sole |
| --- | ---: | ---: | ---: |
| Original master Girl | ≈235 px | ≈107 px in prior study | ≈2.20 in prior study |
| Girl A | 1,372 px | ≈520 px | 2.61 |
| Girl B | 1,288 px | ≈500 px | 2.52 |
| Provisional Boy B | 1,473 px | ≈587 px | 2.51 |
| Selected Mom B | 1,445 px | ≈395 px | 3.66 |

B’s head-to-body ratio is close to Boy’s. The impression of a younger sister comes partly from her cheeks, short exposed legs and smaller standing height in the master lineup. Both candidates look slightly older than the original master Girl. The bow rises above the hair crown. Counting it in both head and body spans gives 2.57 heads for A and 2.45 for B. Chin and crown positions are visual estimates within about five native pixels. The prior master measurement did not distinguish the bow from the crown. [Native coordinates and measurements](evidence/measurements.json)

The family sheet retains the master’s Girl/Boy/Mom/Dad standing heights of approximately 235/249/368/388 px. The Girl is 94% of Boy’s height and 64% of Mom’s. The new figures share that floor and those display heights, with uniform scaling. The bedroom sheet separately uses the app’s common 200-unit child slot for both children and 290 units for Mom. Seeing the siblings at equal height tests how much of the distinction comes from their drawings. [App scale targets](../../../../../../../app-momee/scripts/assets/height-lineup.mjs)

## Bedroom review

| View | Camera zoom | Girl and Boy | Mom |
| --- | ---: | ---: | ---: |
| Desktop | 1.03 | 206 px | 299 px |
| Phone portrait | 0.88 | 176 px | 255 px |
| Landscape with dialogue | 0.66 | 132 px | 191 px |

These are offline composites using the existing bedroom painting and documented camera zooms. Each panel places the soles on one baseline. The landscape panel reproduces the dialogue view’s figure scale. The room crop is held constant so changes in the background do not confound the comparison. Open the [bedroom sheet](review/bedroom-gameplay.png) at 100%.

At 206 and 176 px the collar, bib, hem and shoes describe the outfit in both poses. At **132 px**, the pink bow against brown hair and the bell-shaped hem still distinguish the Girl from Boy B’s tufted head and shorts, even at equal standing height. A’s open smile reads more clearly across the room. B’s eye direction survives better than her small mouth shape. The sprig reads as a gold spot and individual finger shapes are easy to lose. Across one representative scanline near each pair of fingertips, the skirt gaps project to about 0.6/1.0 px for A and 1.2/1.3 px for B at that size. These are local samples (native y=981 and y=1014), rather than a minimum over the whole arm.

The relaxed hands and separate shoes make B the more promising reference for future layer work. Hidden paint behind the sleeves and back hair remains unknown. These are static illustrations.

## Originals and verification

- [Girl A](originals/A.png) and [Girl B](originals/B.png) are the review candidates. The [first pass of B](originals/B-first-pass.png) preserves the earlier open grin and tighter hand-to-skirt contact. One focused edit produced the reviewed B. All three generated PNGs are byte-identical to their respective cache originals.
- [Provenance](provenance.json) records the three built-in calls, ordered references, exact prompt files and SHA-256 values. The original family master, H2-02, selected Mom, Boy B and fallback Boy A matched their existing source hashes.
- The [sheet builder](evidence/build-review.cjs) uses the existing local Sharp dependency and D0’s diagnostic sky-colour key. The alpha bounds use the 50% threshold. Colour removal applies only to placements on the sheets. The originals retain their pale blue ground.
- From this directory, run `shasum -a 256 -c SHA256SUMS` to verify the [packet](SHA256SUMS). Both candidates await owner visual review.
