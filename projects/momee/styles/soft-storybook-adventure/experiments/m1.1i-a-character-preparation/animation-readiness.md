# H2-02: animation-readiness matrix

**Status:** assessment for owner review, 2026-12-01. No animation, frame, rig or runtime code was made. Everything here is an inference from one flat picture and from the app's existing measurements.

Zone numbers refer to [occlusion-and-reconstruction.md](occlusion-and-reconstruction.md) and [review/layer-separation.png](review/layer-separation.png).

## How big things are on screen

From the app's camera table and H2-02's own proportions (see [review/family-comparison.png](review/family-comparison.png), panel B):

| View | Head | One eye | Mouth | One screen pixel is |
| --- | ---: | ---: | ---: | --- |
| Desktop, zoom 1.03 | 76 px | 13 px wide | 11 px wide | 8.6 source px |
| Phone portrait, zoom 0.88 | 65 px | 11 px | 9 px | 10 source px |
| Phone landscape with dialogue, zoom 0.66 | 48 px | 8 px | 7 px | 13 source px |

Sizes are CSS pixels and assume her crown-to-waistband is 48% of 290 world units, as on the master reference. A high-density screen draws up to twice as many device pixels.

Two consequences:

- **Seams and patches smaller than about 8 source px cannot be seen in play.** They would matter in a close-up, such as a future dialogue portrait.
- **Motion smaller than about one world unit (9 source px) is sub-pixel.** Breathing and hair sway have to be designed in screen pixels, not percentages.

## The matrix

| # | Animation | Required layers | Required new artwork | Occlusion risks | Difficulty | Transforms or deformation |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **Natural blinking** | `head-skin`, `face-eyes` as swappable frames | New illustration: a `closed` frame for both eyes. A `half` frame is optional at these sizes. Each frame is an opaque patch over the open-eye footprint (115 × 104 px), carrying its own lid skin. | Zone 2. The lid and iris are merged, so the open lid cannot be slid down. Patches must include the top of each blush disc and stay clear of the hair strand 4 px from the right lid. | **Low.** In this style a closed eye is one curved dark stroke on flat skin. | Frame swap only. Squashing the open eye is not a substitute: it flattens the highlight and thins the lid. |
| 2 | **Smiling** | `head-skin`, `face-mouth`; `face-eyes` for a "happy" variant | A slightly wider smile can reuse the existing stroke. New illustration for an open smile and for happy closed-arc eyes. | Zone 8. There are 76 px of clear skin under the mouth, enough for an open shape. | **Low** for a wider closed smile. **Medium** for an open smile, because no inner-mouth colour or teeth have been designed in this style. | A small scale of the mouth stroke is enough for a subtle smile. Anything more is a frame swap. |
| 3 | **Simple talking mouth shapes** | `head-skin`, `face-mouth` frames: neutral, small open, wide open | New illustration: two mouth frames, each carrying its own skin. | Zone 8. At 7–11 px wide on screen, shapes must be bold to read; subtle differences vanish. | **Low to medium.** | Frame swap only. |
| 4 | **Subtle head movement** | Head group (`head-skin`, face layers, `hair-front`, `hair-back`) over a body group (`neck`, `outfit-top`, `outfit-bottom`) | Reconstruction: neck under the chin (zone 3). For a tilt, also hair under the body outline (zone 4) and the hair cut (zone 5). | Zones 3, 4, 5. A straight up-and-down bob of one world unit needs zone 3 only. A 2° tilt moves the hair tips about 16 source px and opens gaps beside the sleeves unless zone 4 is filled. The baked under-chin shadow stays with the neck. | **Low** for a bob. **Medium** for a tilt, mostly the area of zone 4. | Simple transforms: translate up to one unit, rotate up to 2° about the neck base. No deformation needed. Turning the head is a separate drawing, not a transform. |
| 5 | **Idle breathing** | Body group as one piece; head group riding on it | None, if the blouse scales about the waistband line and only expands from its resting size. | A 1.5% stretch of the torso lifts the shoulders about 7 source px: under one screen pixel. The sleeves run off the canvas, so the bottom edge must stay masked or cropped. | **Low.** | Simple transforms: a 1–2 px rise of head and shoulders with a slight vertical scale of the blouse. |
| 6 | **Small hair movement** | `hair-back`, separated from the head; possibly one piece per side, joined behind the neck | Reconstruction: zones 4 and 5, plus hair behind the neck. | A whole fall swinging rigidly looks stiff. Waves cannot move one by one (they do not overlap). Stretching smears the brush texture if pushed. | **Medium** for a sway of about 1°. **High** for anything that reads as flowing hair. | Rigid sway works only up to about 1°. Real hair motion wants deformation: tips move, roots stay pinned, and then zone 5 is not needed. |
| 7 | **Future waving gestures** | Arm split at shoulder, elbow and wrist; hand; shoulder cap; torso side | New illustration for all of it: the whole arm, a hand, the shoulder cap, the blouse behind the arm, and the hair behind a raised arm. | Zones 6 and 7. No hand exists in this style, so the first hand is an art-direction decision, not a patch. | **High.** It cannot be made from this picture. | Once a separate arm is drawn, simple rotations at three joints are enough. A second upper-body drawing of Mom waving is the more realistic route than cutting this one. |

## What this adds up to

| Group | Animations | What it takes |
| --- | --- | --- |
| **Ready with small new artwork** | Blinking, talking, a subtle smile, breathing | A closed-eye frame and two mouth frames. No cut through the hair, no reconstruction of large areas. |
| **Ready with reconstruction** | Head bob, small tilt, slight hair sway | Neck extension, hair continued under the body, one cut through the hair per side. |
| **Needs new illustration** | Waving, any arm or hand pose, walking, turning | New drawings in the H2 style, and a full-body Mom. |

**Recommended first components:** the eyes (open and closed), the mouth (neutral and two talk shapes) and the body-over-head split for breathing. They give the most life for the least new artwork, and they do not depend on where the hair is cut.

## Runtime notes (nothing implemented)

- **Phaser 4.2.1 is what the app has installed.** Its existing cutout model (`apps/web/src/adventure/cutout/rig.ts`) is groups with pivots, layers in draw order and named frames: enough for rows 1–5.
- **Deformation.** The installed Phaser includes `Mesh2D` (added in 4.2.0, WebGL only) and `Rope`. Either could carry row 6 without Spine. The app creates its game with `Phaser.AUTO`, so a Canvas fallback would not deform. This was read from the installed package, not run.
- **Alpha.** The derived PNG has straight alpha. The app's existing resize tools work on premultiplied alpha, which is what keeps edge colours clean when the image is reduced.
- **Remotion or another video renderer** was not evaluated, as agreed.

## Limits

- No frame was drawn, so "a closed eye is one stroke" is a reading of the style, not a result.
- Screen sizes come from the layout constants and the master's proportions, not from the running game.
- The earlier generated closed-eye attempt for the Calm Chibi Mom failed on skin mismatch (M1.0l-A3). The same risk applies to any generated frame here until one passes a seam test.
