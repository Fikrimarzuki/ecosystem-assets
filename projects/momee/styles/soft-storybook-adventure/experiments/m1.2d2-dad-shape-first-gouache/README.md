# M1.2D2 · Dad in Shape-first Gouache

**Recommend Dad B for owner visual review.** His lowered gaze meets the children when he stands to their left. The longer lower face and smaller eye openings distinguish him from Boy B, while the swept brown hair, soft smile and familiar olive jacket retain the master Dad’s identity. **Dad A** is the better choice for a character who greets the player directly. His open eyes make the expression easier to read at a distance.

[Dad A original](originals/A.png) · [Dad B original](originals/B.png) · [Face and paint](review/face-and-paint.png) · [Four-character lineups with the master](review/family-lineup.png)

## Visual review

| Feature | Dad A | Dad B |
| --- | --- | --- |
| Face and age | The eye contact, gently lifted forelock and round cheeks are closest to the master. The large irises and high crown curl also recall Boy B. His neck, shoulders and longer legs establish him as an adult. | The softer jaw plane, slightly bowed head and shallower lids read as an attentive parent beside Mom. He looks away from a player facing him. At small size his near eye can read as half-closed. |
| Hair and paint | The dark sweep keeps the part visible at thumbnail size. A bright streak and a thin loop at the crown add more detail than Mom’s broad hair masses. | One dark sweep with a restrained broken highlight. Broad olive sleeve shadows and dry brush marks across the trousers echo the paint on Mom’s blouse and the children’s clothes. |
| Clothing and silhouette | Ivory shirt, rolled sleeves, turned trouser hems and oxford-brown shoes match the master’s value pattern. The jacket leans toward ochre and has a prominent gold sprig resembling Girl’s bib decoration. | The plain grey-olive chest and light vertical shirt opening read as a single clear jacket shape. It contrasts with Mom’s coral and the children’s blue and pink. The square patch pockets differ from the smaller angled openings on the master. |
| Stance and hands | Both relaxed hands and shoes are visible, with open space at the trouser sides. The pose is more frontal and symmetrical than the master’s hands-in-pockets stance. | The settled shoulders and slight head turn add interest to an otherwise quiet stance. The hands clear the trousers. Individual fingertips merge at small size. |

B’s first pass had round, upward-looking eyes and a gold chest mark. One focused edit lowered his gaze and removed the mark. The reviewed B turns toward the viewer’s right, so the painted lineups place Dad on the left. The original remains available for comparison. [First pass of B](originals/B-first-pass.png)

## How tall should Dad stand?

**Keep the slightly taller Dad for family portraits.** With Dad at 388 px and Mom at 368 px, B’s head is about 99 px tall beside Mom’s 101 px. At equal standing height his head is visibly smaller than hers. The 5% difference recreates the master’s height order while keeping their faces close in scale. B already reads as an adult at equal height in the bedroom, so the existing gameplay convention also works. At the smallest camera zoom the two placements differ by about 11 px. [Equal-height and taller-Dad comparison](review/adult-height.png)

| Figure | Native standing span | Crown to chin | Heads tall |
| --- | ---: | ---: | ---: |
| Original master Dad | ≈388 px | ≈113 px | 3.43 |
| Original master Mom | ≈368 px | ≈107 px | 3.44 |
| Dad A | 1,474 px | ≈382 px | 3.86 |
| Dad B | 1,471 px | ≈374 px | 3.93 |
| Mom B | 1,445 px | ≈395 px | 3.66 |
| Boy B | 1,473 px | ≈587 px | 2.51 |
| Girl B, including bow | 1,288 px | ≈526 px | 2.45 |

Both Dads are longer-legged and smaller-headed than the master Dad. The lineage remains clearest in the hair part, facial expression, jacket and shoes. The full lineage sheet preserves the original approximate heights of 249, 235, 368 and 388 px for Boy, Girl, Mom and Dad. Every placed figure is scaled uniformly and aligned at its soles. Native standing span is the distance between the uppermost and lowermost rows at 50% opacity on a diagnostic colour matte. Dad’s chin coordinates are visual estimates within about five pixels. Girl B measures 2.52 heads tall if the bow is excluded from both spans. [Coordinates and measurements](evidence/measurements.json)

## Gameplay-size review

| Bedroom view | Zoom | Each adult | Each child |
| --- | ---: | ---: | ---: |
| [Desktop](review/desktop.png) | 1.03 | 299 px | 206 px |
| [Phone portrait](review/phone-portrait.png) | 0.88 | 255 px | 176 px |
| [Landscape with dialogue](review/landscape-dialogue.png) | 0.66 | 191 px | 132 px |

Each comparison uses the existing bedroom painting and the established 290/200 adult/child world-unit heights. The two panels repeat the same ground line and furnishing crop with A or B in the Dad position. These are offline art comparisons at the documented camera scales. View at 100% for one sheet pixel per nominal CSS pixel. The landscape sheet represents the dialogue camera scale and omits the interface. [App family scale](../../../../../../../app-momee/scripts/assets/height-lineup.mjs) · [Viewport measurements](../../../../../../../app-momee/docs/architecture.md)

- **Desktop.** B’s gaze toward the children and A’s gaze toward the player are immediately different. Both have enough contrast between the jacket and shirt. B’s subdued olive gives Mom’s coral blouse and Girl’s pink dress room to stand apart.
- **Phone portrait.** Four figures fit on one floor without overlap. Dad’s hands and dark shoes remain visible. Boy’s cropped hair and hoodie and Girl’s broad hair, bow and flared dress give the children distinct silhouettes.
- **Landscape with dialogue.** At 191 px the hair sweep, jacket opening and shoes still identify Dad. Buttons, laces and finger divisions recede. B’s small smile is quieter than A’s, but the head turn carries his attention. Both adults remain visibly separate in age from the 132 px children.

## Verification

Three built-in calls produced two candidates and the preserved first pass of B. All three 1010 × 1557 PNGs match the generator cache byte for byte. [Prompts, ordered image references, source hashes and output checksums](provenance.json)

The master, selected paintings, Mom’s transparent review derivative and existing fallbacks matched their recorded hashes. The new experiment is the only addition to the preflight Git status. The skills and application working trees were clean before and after. No runtime integration or animation was performed. The visible hands permit static silhouette review; hidden joint artwork and movement remain untested.

The [review builder](evidence/build-review.cjs) applies the D0/D1 sky-colour key to in-memory copies for placement. Original paint and blue grounds are preserved. Run `shasum -a 256 -c SHA256SUMS` in this directory to verify the [packet inventory](SHA256SUMS). Both candidates await owner visual review.
