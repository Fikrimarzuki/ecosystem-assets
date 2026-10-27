# H2-02: layer feasibility, hidden artwork and reconstruction

**Status:** assessment for owner review, 2026-12-01. Nothing was cut into layers, repainted or rigged.

Read this beside the diagram: [review/layer-separation.png](review/layer-separation.png). Coordinates are pixels on the 1122 × 1402 original.

Evidence labels: **Measured** (a script printed it), **Observed** (seen on an enlargement or sheet), **Inference** (reasoned from a single flat picture, not tested).

## 1. The four classes

| Class | Meaning |
| --- | --- |
| **Extractable** | The pixels exist and can be isolated by masking. Lifting the part leaves a hole behind it. |
| **Requires reconstruction** | Hidden pixels are missing, but they continue a flat painted area that is visible next to them. They can be extended or patched from the existing paint in a layered editor. This is still manual work on a copy. |
| **Requires new illustration** | Nothing nearby to extend from: a new drawing in the H2 style. |
| **Unsuitable for independent animation** | Moving it on its own would look wrong or serves no purpose. Keep it inside its parent. |

No tool in this session paints. Reconstruction and new illustration both need the owner's image tool or a person with a layered editor.

## 2. Proposed structure

Draw order, back to front. Names follow the existing slot convention (`mom-visual-spec-v1.md` §4, `character-master-spec.md`).

| # | Layer | Group | Visible artwork | What animation would add |
| --- | --- | --- | --- | --- |
| 1 | `hair-back` | head | Extractable (294,800 px) | Requires reconstruction: zones 4 and 5 |
| 2 | `outfit-bottom` | body | Extractable (64,900 px), cut by the canvas | Nothing while the body stays one piece |
| 3 | `body-skin/neck` | body | Extractable (18,400 px) | Requires reconstruction: zone 3 |
| 4 | `outfit-top`, sleeves included | body | Extractable as one piece (362,800 px) | Nothing for breathing |
| 5 | `head-skin`, with ears, blush and nose | head | Extractable (117,400 px) | Requires reconstruction: zones 2 and 8 |
| 6 | `face-eyes` (two eyes, one frame) | head | Extractable as the `open` frame (8,500 and 8,000 px) | Requires new illustration: `closed`, optionally `half` |
| 7 | `face-brows` | head | Extractable: one brow (1,560 px) | Requires new illustration only for expressions |
| 8 | `face-mouth` | head | Extractable as `neutral` (1,240 px) | Requires new illustration: talk and smile frames |
| 9 | `hair-front` | head | Extractable (209,300 px) | Requires reconstruction along the seam only |

Areas are **Measured** from the diagram's component map and are accurate to a few pixels at the boundaries.

Two groups are enough: **head** (layers 1 and 5–9) and **body** (2–4). The head group pivots at the base of the neck, near (557, 700).

## 3. Component by component

| Component | Class | Notes |
| --- | --- | --- |
| **Back hair** | Extractable; requires reconstruction | **Observed:** all hair below the jaw sits behind the blouse and sleeves. No lock falls in front of the shoulders, which makes this much simpler than the earlier Calm Chibi Mom. The silhouette is complete, with 36 px of clear margin on the left, 42 px on the right and 15 px at the top. |
| **Face and neck** | Extractable; requires reconstruction | The face is one flat light-peach shape with two blush discs, two ears and warm shadow bands. The neck is a separate flat shape. The chin edge is clean. |
| **Front hair** | Extractable; requires reconstruction at the seam | Fringe, crown and the thin strand along the right edge of the face. It must stay rigid with the face (see zone 1). |
| **Left and right eyes** | Extractable; new illustration for other states | Each eye is a dark lid arc merged with a dark iris (115 × 104 px and 111 × 102 px, **Measured**), a cream crescent on the outer side and one cream highlight. There is no lower lid and no lash mark. |
| **Eyebrows** | Extractable (one); new illustration for the other | **Observed:** only the brow on the viewer's right exists. The left one is under the fringe and was never painted. Nothing listed in the brief needs it. |
| **Nose** | Unsuitable for independent animation | A 33 × 23 px mark. It stays in `head-skin`. |
| **Mouth** | Extractable; new illustration for other shapes | One coral stroke, 91 × 29 px, with 76 px of clear skin below it before the chin. |
| **Torso and clothing** | Extractable as one piece | Blouse, collar, placket and buttons, with painted shadow shapes. The trousers are a strip 155 px tall at the bottom of the canvas. |
| **Arms** | Unsuitable for independent animation as painted; requires new illustration | The sleeves read as shapes, but each is divided from the torso by a painted shadow, not by an edge between two parts (zone 6). Both run off the bottom of the canvas. |
| **Hands** | Requires new illustration | Not in the picture. No hand has been drawn in this style at all. |
| **Blush, buttons, collar, belt loops** | Unsuitable for independent animation | Baked into their parents. No animation in the brief needs them apart. |
| **Individual hair waves** | Unsuitable for independent animation | The falls are painted as one mass with value shapes on top. Waves do not overlap each other, so one cannot move without tearing its neighbour. |

## 4. Hidden geometry problems

Zone numbers match panel B of the diagram.

### Zone 1: forehead, left brow and skull under the hair (new illustration)

- **Observed:** the fringe covers the upper-left half of the forehead and the whole left brow. The skull under the crown does not exist.
- **Observed:** a warm band about 20 px wide runs along the fringe's lower edge, and a similar one down the right edge of the face. They are hair shadows painted onto the skin. If the hair moved and the shadow stayed, it would show.
- **Recommendation:** never move `hair-front` relative to `head-skin`. Then this zone is never exposed and needs no artwork.

### Zone 2: skin behind each eye (reconstruction)

- **Measured:** 8,500 and 8,000 px. The surrounding skin is one flat colour, about RGB 253, 197, 150, with fine paper grain.
- **Measured:** the irises end at y 497 and the blush discs begin at about y 500, so a patch must include the top edge of each blush disc. On the right, the lid's outer end (x 755) is 4 px from the hair strand (x 759).
- **Inference:** the lid arc and iris are the same dark brown family and are merged. The lid cannot be slid down over the iris to fake a blink. A closed eye is a new stroke.
- **Recommendation:** make each closed or half-closed frame a self-contained opaque patch that covers the whole open-eye footprint and brings its own lid skin. Then no separate skin patch is needed.

### Zone 3: neck under the chin (reconstruction)

- **Measured:** the neck is 124 px wide. Its warm under-chin shadow spans y 653–739. Nothing exists above the chin line (y 657–663).
- **Inference:** a head bob of one world unit is about 9 source px; a 2° tilt lifts the jaw corner by about 8 px. Extending the shadow colour upward by 40–60 px covers both with margin.
- **Observed:** the under-chin shadow is baked onto the neck. It will not follow the head. At game size that is unlikely to be seen.

### Zone 4: hair behind the shoulders, sleeves and neck (reconstruction)

- **Observed:** the hair stops exactly at the blouse edge. The two triangles beside the neck (about x 370–490 and 622–740, y 650–770) are the deepest brown and flat.
- **Inference:** if the back hair rotates 2° with the head about the neck, its tips travel about 16 source px. Wherever hair pulls away from a sleeve, the background shows. The hair needs to continue 30–40 px underneath the body outline.
- **Observed:** most hair next to the blouse is the flat dark tone, which is the easiest paint in the picture to extend. Lower down, lighter wave shapes come close to the sleeve and would need their brush direction continued.

### Zone 5: the seam between front and back hair (reconstruction)

- **Observed:** the hair is one painted mass that passes from in front of the face (fringe, temples) to behind the body (the falls). To let the head overlap the collar while the falls stay behind the blouse, the mass must be cut once on each side.
- **Proposal:** cut near y 486, at ear level, where the end of the fringe sweep meets the first wave on the left. On the right there is no natural boundary; the cut crosses continuous paint.
- **Inference:** if both halves always move together, the cut never opens. If the back hair sways by itself, it needs 12–16 px of hidden overlap under the front hair.

### Zone 6: torso behind the arms (new illustration)

- **Observed:** between each sleeve and the torso is a deep-coral shadow shape 60–80 px wide. Whether it belongs to the arm or the torso is ambiguous, and there is no blouse behind it.
- **Observed:** there is no shoulder cap. The shoulder and sleeve are one continuous shape.
- **Recommendation:** keep the arms in the torso layer. Do not animate them from this picture.

### Zone 7: everything below the canvas edge (new illustration)

- **Observed:** both forearms and the trousers are cut at y 1402. Hands, hips, legs and feet were never drawn.
- This is the largest gap, and it is about the game, not about animation technique: in the bedroom scene Mom stands full height at 290 world units.

### Zone 8: skin behind the mouth (reconstruction)

- **Measured:** 1,240 px on flat skin. The same self-contained-frame approach as the eyes makes a separate patch unnecessary.

### Smaller points

- **Ears.** Both are partly under hair (the left under the end of the fringe, the right under the face strand). They stay in `head-skin`.
- **Internal edges.** Where two colours meet, the edge pixels are a blend of both. A lifted blouse layer carries a hairline of dark brown along its edge. **Inference:** at game size, one screen pixel is about eight source pixels, so this is below what can be seen. It would matter for a close-up.
- **Brush texture has a direction.** Small rotations and uniform scaling keep it intact. Strong stretching would smear it.
- **A dark patch beside the waistband** at about (370, 1270) is hair-coloured and sits between the left sleeve and the trousers. It is treated as back hair in the diagram; it could also be a deep blouse shadow.

## 5. What makes this picture easier than the earlier attempts, and what makes it harder

Easier:

- **No outlines.** Nothing has to be redrawn where a layer is cut, and hidden areas are flat colour.
- **Hair entirely behind the body.** No front locks over the shoulders.
- **Simple facial marks on clear skin.** Eyes, brow, nose and mouth do not touch each other, and none touches the hair except the right lid, which comes within 4 px.
- **Resolution to spare.** If her crown-to-waistband follows the master's share of her height, the picture has about 8.8 source px per world unit, against the 4 px per unit the character master specification asks for.

Harder:

- **Dry-brush edges and visible strokes** must be matched by any patch that could be seen.
- **Baked shadows** on the forehead, neck and blouse tie parts together.
- **It is waist-up, with no hands.**
- **Earlier lesson (M1.0l-A3):** a generated closed-eye sheet repainted the surrounding skin and could not be used. Any generated patch must be an edit of this exact image and must pass a seam test before use.

## 6. Limits of this assessment

- It reads one flat image. No layer was lifted, so no hole was actually inspected.
- Zone shapes in the diagram are approximate.
- Travel distances are arithmetic on assumed angles, not measurements of an animation.
