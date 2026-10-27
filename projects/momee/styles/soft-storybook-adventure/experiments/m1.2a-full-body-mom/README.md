# Momee M1.2A · Full-body Mom

**Recommend Candidate B for owner visual review.** Beside the children, B reads as their mother through her shoulder width, relaxed adult stance and grounded shoes. At the same standing height, her head is closer to the master Mom’s size than A’s. Her hands clear the trousers on both sides, and her original smile, single visible brow and sweeping fringe carry through to the smallest camera preview.

[Selected B, full resolution](selected/B.png) · [Original generation A](originals/A.png) · [Original generation B](originals/B.png) · [Family lineup](review/family-scale.png)

## Identity and pose

Both candidates retain the H2-02 original’s eye spacing, single catchlights, peach cheek discs, long stepped waves, coral collar and three light buttons. The large interlocking shapes and dry brush grain continue into the sleeves and trousers. A has a slimmer, quieter silhouette. Its narrow legs and high waistband make it look elongated beside the family, and the fingers merge into the outer trouser contour. B’s broader trouser folds and sneaker soles give the lower half enough visual weight to balance the hair. Its sleeves have more volume than the bust reference and its copper highlights are stronger. The thumbs read individually and the other fingers form simple painted groups.

B’s original generation had 64 px above the crown and 26 px below the soles. The selected file adds 40 rows of existing blue ground below the image, giving 66 px below the soles. All original RGB pixels and their coordinates were verified identical in the selected file. Both original generations retain their full, opaque backgrounds.

[H2-02, A and B at equal head height](review/identity.png) · [Pose silhouettes, cuffs, waistbands and shoes](review/silhouette-and-details.png)

## Proportions and family scale

| Figure | Standing height | Crown to chin | Heads tall | Crown to waistband |
| --- | ---: | ---: | ---: | ---: |
| H2-02 original bust | Unpictured | ≈648 px | Unknown | ≈1.90 heads |
| Master Mom | ≈368 px | ≈107 px | ≈3.44 | ≈48% of height |
| Candidate A | 1,410 px | ≈319 px | ≈4.42 | ≈42.7% of height |
| Candidate B | 1,445 px | ≈395 px | ≈3.66 | ≈52.0% of height |

Both originals measure **1024 × 1536 px**. Candidate standing height uses the distance between crown and sole rows in a diagnostic colour matte. Chin and waistband rows are visual estimates within roughly three pixels. Master figures use the prior M1.1i-A estimates from the 1536 × 1024 reference sheet. H2-02’s original head and waistband landmarks come from that same feasibility study. [Candidate coordinates and measurements](evidence/measurements.json) · [M1.1i-A source measurements](../m1.1i-a-character-preparation/evidence/measurements.json)

The family lineup keeps Boy, Girl, Mom and Dad at their master-sheet heights of approximately 249, 235, 368 and 388 px on one floor. A and B are each displayed at 368 px. The separate H2-02 bust uses B’s **head** scale and crown line, leaving its lower body unpictured. At this scale B’s head is approximately 101 px, near the master Mom’s 107 px. A’s is approximately 83 px. The master children have proportionally larger heads and much shorter bodies. B fits that age hierarchy while retaining the broad hair silhouette that identifies Mom. The fine outlines and softer modelling of the legacy family remain visibly different. Their rounded shapes, clear eyes and colour blocks offer a plausible basis for gouache adaptations, but those adaptations have yet to be tested.

B is about 0.16 head above the style-bible upper target of 3.5. Holding its 395 px head and current upper body fixed would require reducing the standing height by roughly 63 px to hit that target. The waist would then sit at about 54% of standing height, leaving less room for the trousers and shoes. B resolves much of the earlier projected 3.95-head conflict through a compact lower body. Its standing proportions are credible as drawn. Keep the 3.66 figure visible in the owner decision.

## Gameplay readability

The three static pairs use the established adult height of 290 world units and camera zooms of 1.03, 0.88 and 0.66. Their rounded standing heights are 299, 255 and 191 CSS px. B’s eyes, smile, collar, cuffs, hand gaps and separate shoes remain legible at 191 px. Fine finger marks, laces and individual brush strokes recede. The warm sole edge helps the white shoes remain visible on the pale review ground. These sizes differ from B1’s 160, 128 and 96 px **waist-up** views. [Actual-size gameplay comparisons](review/gameplay.png)

## Future separation

| Region on B | Visible information and hidden artwork needed |
| --- | --- |
| Head and neck | The jaw is clear and the neck meets the collar. A nod or turn exposes neck beneath the chin, the collar interior and a baked chin shadow. |
| Front and back hair | The fringe crosses the forehead and hides one brow. Long rear waves disappear behind shoulders and blouse. Independent travel needs the covered forehead, temple and rear hair continued under the torso. |
| Torso | The blouse front and waistband read as coherent shapes. The shirt sides beneath the sleeves and its tucked lower edge need overlap for motion. |
| Upper and lower arms | The shoulder and elbow are described by one continuous sleeve with painted folds. Rotation needs a shoulder cap, underarm and overlapping sleeve fabric on both sides of the elbow. |
| Hands | Both outer contours are clear of the trousers. A small wrist extension would go under each cuff. Grouped fingers suit a resting hand. Independent gestures require other hand drawings. |
| Upper and lower legs | The open gap defines the two legs below the crotch. The hip, inner upper thighs and knee overlaps are hidden. The folds cross the intended knee joints. |
| Feet | Both sneakers have complete outward contours and a shared standing baseline. Ankles, heel backs and shoe uppers under the hems are incomplete for stepping or foot turns. |
| Facial expressions | B’s face is unusually close to the placement guide. The geometry supports a reuse trial, with resampling and colour/texture matching still to verify. |

**Facial reuse evidence.** The B placement guide uses B0 neutral resized from 1122 × 1402 to 684 × 855 at offset (170, 55). At that placement, a local ±6 px search on the generated B finds the best translation at (0, 0) for both eyes, nose and mouth, and (0, −1) for the brow. Mean absolute RGB-channel differences range from 4.5 to 6.9 levels out of 255. Fewer than 0.25% of pixels match exactly in each sampled region. The measured alignment makes the B1 expression drawings a credible starting point. Their original 1122 × 1402 masks cannot be applied directly to this canvas. Whether the transformed paint can blend cleanly without repainting remains open. The single standing illustration establishes visual feasibility only.

## Generation and verification

Two built-in image edits used two of the six permitted calls. A extended the H2-02 original directly. B used a placement guide made from the already verified neutral plus the same H2-02 original. Both calls used opaque pale blue. Original output files match their generator-cache SHA-256 hashes. Diagnostic mattes were used only for the comparison sheets. H2-02 verification used the full hash beginning `5d0fc421`.

[Exact prompt A](prompts/A.txt) · [Exact prompt B](prompts/B.txt) · [B placement guide](evidence/B-placement.png) · [Provenance and source hashes](provenance.json) · [Sheet and measurement routine](evidence/review.cjs) · [Experiment checksums](SHA256SUMS)

The new experiment is the sole addition to the preflight Git status in ecosystem-assets. The five earlier untracked experiment directories remain. The app-momee working tree was clean before and after. Existing ecosystem-skills changes were preserved. [Git status comparison](evidence/git-status.txt)

**Owner decision requested:** whether B’s grounded silhouette and H2-02 identity justify the modest departure from the adult proportion range for further experimentation. Production approval and rights clearance remain open.
