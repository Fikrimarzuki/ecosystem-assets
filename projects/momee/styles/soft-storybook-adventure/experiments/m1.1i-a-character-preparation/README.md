# Momee M1.1i-A: Painted Mom Character Preparation

2026-12-01. **Preparation and feasibility only. Stopped for owner review; Gate B was not started.**

No artwork was generated. No animation, expression frame, rig or video was made. The H2-02 original, its provenance, the style bible, manifests, skills and the app are unchanged. Nothing here is accepted or approved; rights remain unverified.

## Answer in brief

H2-02 can support a reusable **face-and-upper-body** animation set: blinking, talking, a subtle smile and breathing need only a closed-eye frame and two mouth frames. Head movement and slight hair sway are reachable with reconstruction of flat hidden areas. **Arms, hands, waving and anything full-body cannot come from this picture**: it is waist-up, has no hands, and its arms are not separate shapes.

The background came off cleanly with the existing tool. A faint speckle of background colour remains along dry-brush edges; it is documented and is below what can be seen at game size.

## Deliverables

| Deliverable | File |
| --- | --- |
| Original source reference and checksum record | [source/h2-02-source.md](source/h2-02-source.md) |
| Derived transparent candidate | [derived/h2-02-transparent-candidate.png](derived/h2-02-transparent-candidate.png), with [settings, statistics and checks](derived/h2-02-transparent-candidate.json) |
| Background-removal comparison | [review/background-removal.png](review/background-removal.png) |
| Layer separation diagram | [review/layer-separation.png](review/layer-separation.png) |
| Occlusion and reconstruction assessment | [occlusion-and-reconstruction.md](occlusion-and-reconstruction.md) |
| Family-scale comparison | [review/family-comparison.png](review/family-comparison.png) |
| Animation-readiness matrix | [animation-readiness.md](animation-readiness.md) |
| Scripts, measurements and Git status | [evidence/](evidence/) |

The original is referenced, not copied.

## 1. Source

`../m1.1h-b-distinct-painted-character-generation/originals/H2-02.png`, SHA-256 `5d0fc421…cb506`, 1122 × 1402 px opaque RGB. It matches M1.1h-B's provenance record and still carries its embedded content credentials.

Two things to know:

- **H2-02-R1 and H2-02-R2 are different pictures** and were not used. The M1.1h-B report recommended R2; the owner selected the original.
- **M1.1h-B's family, background, face and direction sheets show R2, not H2-02.** Those comparisons were rebuilt here from the selected image.

## 2. Background removal

**Tool:** `app-momee/scripts/assets/key.mjs`, unchanged: flood fill from the border, then edge unmixing. Settings: tolerance 24, band 3, max residual 48. No other image operation was applied.

**The background is easy to key.** It is flat to within ±3 levels (about RGB 166, 202, 221 in six patches), and no colour on the character is close to it.

| Check | Result |
| --- | --- |
| Opaque pixels identical to the original | Yes: 1,077,393 pixels, none changed |
| Alpha forced to 255 | No: 11,590 partly transparent edge pixels kept |
| Detached paint specks removed | None |
| Transparency inside the character | None. The deepest non-opaque pixel is 8 px from the background. The 666 enclosed transparent pixels are dry-brush gaps in the hair edge. |
| Hair silhouette | Complete: 36 px clear on the left, 42 px on the right, 15 px at the top. Bounding box within 1 px of the original's. |
| Background colour still visible | **445 pixels in 245 clusters**, 0.04% of the figure; the largest cluster is 20 px, on the right hair edge near (927, 367) |

**Observed on the sheet.** Over white, cream, grey and the bedroom crop, no halo shows. Over dark brown and magenta at 300%, a pale blue-grey speckle follows the dry-brush edges. The gouache texture and brush-skip edge are intact.

**Limitation, recorded and not worked around.** The dry-brushed edge leaves tiny blue gaps inside the hair's rim. The tool clears the gaps but leaves a one-pixel rim of blended colour around some. Removing those would need erosion, blur or hand retouching, all of which would damage the painted edge, so none was done. At game size the figure is drawn at about one eighth of this resolution.

The derived PNG has straight alpha and no embedded content credentials; its lineage is the JSON beside it.

## 3. Layer feasibility

Full detail: [occlusion-and-reconstruction.md](occlusion-and-reconstruction.md).

| Component | Visible artwork | For animation |
| --- | --- | --- |
| Back hair | Extractable | Reconstruction: continue under the body outline and under the hair cut |
| Face and neck | Extractable | Reconstruction: neck under the chin; skin behind eyes and mouth |
| Front hair | Extractable | Keep rigid with the face |
| Eyes | Extractable as the open frame | New illustration: closed (and optionally half) |
| Eyebrows | One extractable | The other was never painted; not needed for the listed animations |
| Nose | Stays in the face | Unsuitable for independent animation |
| Mouth | Extractable | New illustration: talk and smile shapes |
| Torso and clothing | Extractable as one piece | Enough for breathing |
| Arms | Not separable as painted | New illustration |
| Hands | Not in the picture | New illustration |

Main hidden-artwork problems:

1. **Under the fringe:** forehead, the left brow and the skull were never painted, and the fringe's shadow is baked onto the skin. Avoided entirely by never moving the front hair relative to the face.
2. **Behind the eyes and mouth:** nothing. Solved by making each new frame a self-contained patch.
3. **Under the chin:** the neck stops at the chin line.
4. **Behind the body:** the hair is cut exactly at the blouse edge.
5. **The hair is one painted mass** that passes from in front of the face to behind the body, so it must be cut once per side.
6. **Behind the arms:** arm and torso are divided by a painted shadow; there is no blouse behind the sleeves and no shoulder cap.
7. **Below the canvas:** forearms and trousers are cut off; hands, hips, legs and feet do not exist.

Helpful properties: no outlines to redraw, all hair behind the shoulders, simple facial marks on clear skin, and about 8.8 source pixels per world unit against the 4 the master specification asks for.

## 4. Family scale and adult identity

**This is a visual comparison, not a verified full-body scale test.** H2-02 has no lower body, and no Boy, Girl or Dad exists in the Shape-first Gouache style. The only family references are the small outlined figures on the master reference sheet.

Established proportions:

| Source | Value |
| --- | --- |
| App layout and style bible | Child 200 world units, adult 290 (1.45×). Adults 3.2–3.5 heads. |
| Master reference (estimates, ±3 px) | Mom 368 px, Boy 249, Girl 235, Dad 388. Mom is 1.48× the Boy and 3.4 heads tall; her waistband sits 48% of the way down. |

H2-02 against them:

| Measure | H2-02 | Master Mom | Reading |
| --- | ---: | ---: | --- |
| Crown to waistband, in heads | 1.90 | 1.65 | Her head is smaller for her torso |
| Shoulder width ÷ face width | 1.53 | about 1.1 | Clearly wider shoulders |
| Neck width ÷ face width | 0.31 | almost hidden | A visible, slender neck |
| Face width ÷ head height | 0.63 | 0.61 | Same face shape |
| Eye width ÷ face width | 0.28 | 0.29 | Same eye width |
| Visible eye opening ÷ eye width | 0.56 | about 0.9 | Less open than the master's |
| Widest silhouette ÷ face width | 2.53 | about 2.6 | Same hair volume |

H2-02 rows are measured from the component map, with landmark rows estimated to ±4 px.

Findings:

- **Neck, shoulders and head-to-body proportion all read more adult than the master Mom.** Beside the Boy at game size she reads as the grown-up by size and build.
- **Her face on its own still reads young.** It is round, with large dark irises and blush discs, and in the head comparison it sits closest to the Girl's. That matches the master, whose Mom also has a child-simple face.
- **Hair silhouette is consistent:** side part on the viewer's right, fringe to the left, three large waves per side.
- **Colour has drifted.** Her hair is lighter and more orange-red than the master's brown (median lightness 41 against about 32), and the blouse is a strong coral against the master's pastel pink. The blouse follows the H2 card; the hair is lighter than the card intended.
- **A full body is an open design question.** With legs in the master's proportion she would stand about 3.95 heads tall, above the bible's 3.2–3.5. Holding her to 3.5 heads would put the waistband at 54% of her height instead of 48%, with shorter legs. Neither can be checked without artwork.
- **Consistency with the children's style cannot be validated.** The children exist only as outlined, soft-shaded drawings. Beside them H2-02 is plainly a different rendering.
- **Readability in play (observed, panel B):** at a 76 px head the eyes, smile and blush read clearly. At 48 px the eyes are two dark marks 8 px wide with a hint of cream, and the smile is still visible. A blink will read at every size; mouth shapes need to be bold.

## 5. Animation readiness

Full matrix: [animation-readiness.md](animation-readiness.md).

| Animation | Verdict | Difficulty |
| --- | --- | --- |
| Blinking | Frame swap; one new closed-eye frame | Low |
| Smiling | Small transform, or a new mouth frame | Low to medium |
| Talking | Two new mouth frames | Low to medium |
| Head movement | Simple transforms; neck and hair reconstruction | Low for a bob, medium for a tilt |
| Breathing | Simple transforms; no new artwork | Low |
| Hair movement | About 1° rigid sway, or deformation for more | Medium to high |
| Waving | New illustration | High |

**Recommended first components:** eyes (open and closed), mouth (neutral and two talk shapes), and the head-over-body split for breathing.

## 6. Risks and blockers

1. **Waist-up only.** In the game Mom stands full height in the bedroom. This picture can drive a portrait or close-up; the scene needs a full-figure Mom in this style, and its proportions are undecided.
2. **No hands, no separable arms.** Waving and gestures need new drawings.
3. **No tool in this session paints.** New frames and reconstruction need the owner's image tool or a layered editor. A generated patch must be an edit of this exact image; the earlier generated closed-eye sheet (M1.0l-A3) repainted the skin and could not be used.
4. **The family does not exist in this style.** Animating Mom before a child is drawn in H2 risks a style that does not hold together as a family.
5. **H2 has no outlines and departs from style bible §13.** It is still experimental; the bible was not changed.
6. **Rights are unverified.** The embedded credentials name OpenAI's image model; model version and seed are not recorded.
7. **Provisional selection.** Every finding here is specific to H2-02 and would not transfer to R1, R2 or H1-01.

## 7. Recommended scope for M1.1i-B

**A static face-animation art test on H2-02. No rig, no runtime.**

1. **Decide first:** whether the animated Mom is wanted as a waist-up portrait or full-figure in the room, and who paints (image tool or editor).
2. **Cut only what blinking, talking and breathing need:** face with the eyes and mouth lifted, open eyes, neutral mouth, body, and the hair left uncut. Check that the layers put back together equal the derived image pixel for pixel.
3. **Commission three frames:** closed eyes, mouth small-open, mouth wide-open. Each as an edit of H2-02 itself, changing only that feature.
4. **Intake test for each frame:** nothing changed outside the feature's footprint, and the colour step at its edge no larger than the picture's own.
5. **Review sheet** of the frames at 160, 128 and 96 px and in close-up. Stop for owner review.

Suggested limits: at most six generation calls, one feature per call.

Deferred until that passes: head movement and hair (zones 3–5), a deformation trial, waving, the full-figure Mom, and a child in the H2 style. The last two are art-direction work and may deserve their own milestone before any rig.

## Skills used

Registry state: `ecosystem-skills` lists 296 skills in its working tree (265 at commit `a4f2a71`); the difference is another session's uncommitted work. Nothing was installed or modified.

| Skill | Used for | Set aside |
| --- | --- | --- |
| `momee-character-art` | Layer names and the hidden-overlap checklist (`animation-readiness.md`); evidence wording, same-size comparison, "look before judging", never overwrite, never say approved (`visual-review.md`) | SVG construction, Inkscape export, Candidate B as target, and the lash, gloss and outline rules. H2's approved experimental direction takes precedence. |
| `stylized-game-art` | Gameplay size decides how much detail matters; review at real size; identity kept apart from presentation; cheap secondary motion (blink, breathing) first; label a prototype as one | Pixel-art and 3D workflows, performance budgets |
| Phaser 4 skills (external, registered, not vendored) | Read from the installed `phaser@4.2.1` package: Mesh2D and Rope exist; sprites, containers and tweens cover the simple cases | Nothing implemented |
| `character-rigs-animation` (new, uncommitted, another session's) | Not applicable: Blender and Godot 3D skeletons | — |

**No raster-preparation skill exists in the registry.** Background removal, resizing and measurement used the existing `app-momee/scripts/assets` tools. That gap may be worth a skill later.

## Verification

- `node evidence/verify.mjs`: all checks pass (original and provenance byte-identical; derived file reproducible; opaque pixels unchanged; transparency only at the edge).
- `node evidence/prepare-transparent.mjs --check`: the derived PNG reproduces byte for byte.
- All three review sheets were opened and inspected, including edges at 300% and 700%.
- Not run: app lint, typecheck, tests or build. No app file was touched.

## Gate A

| Condition | State |
| --- | --- |
| Original H2-02 preserved | Yes, verified by checksum before and after every script |
| Background preparation acceptable, or problems documented | Clean at review sizes; 445 residual pixels documented |
| Animation layer requirements understood | Yes, with the limits of reading one flat image |
| Major hidden-artwork problems identified | Seven zones |
| Family-scale limitations assessed honestly | Waist-up only; no family in this style; full-body proportion open |
| No production architecture changed | Yes |

This is a technical self-assessment. Visual acceptance and production approval are the owner's.

## Record

- **Written:** only this folder. Git status before and after is in [evidence/](evidence/).
- **Scripts:** `prepare-transparent.mjs` (writes `derived/`, refuses to overwrite), `build-review.mjs` (writes `review/` and `measurements.json`), `verify.mjs` (writes nothing). They resolve their own paths and reuse the Chromium helper in `ecosystem-assets/scripts/lib` and the image tools in `app-momee/scripts/assets`.
- **Not done:** no generation, no expression frames, no rig, no animation, no video, no Phaser or style-bible change, no manifest registration, no installs, no commits or pushes.
