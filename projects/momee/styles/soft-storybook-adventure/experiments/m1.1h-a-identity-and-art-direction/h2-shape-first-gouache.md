# H2 style card: Shape-first Gouache

**Status:** proposal for owner review, 2026-11-30. **Experimental.** It departs from the active style bible, which specifies soft brown outlines (§13). The bible is not changed by this card. Choosing H2 later would need a bible revision from the owner.

H2 is a painted picture-book illustration built from flat, opaque shapes. There is no line. Every edge is the place where two colours meet, and the picture is designed as a small number of light, middle and dark shapes.

Who Mom is comes from the [identity specification](mom-identity-spec.md). This card only says how she is painted.

## Pillars

- **Must feel:** painted by hand, bold and simple, warm.
- **Must not feel:** airbrushed, or like a 3D render.

## What defines the technique

| Aspect | Rule |
| --- | --- |
| **Outline** | None. No contour line around the figure, the face, the hair or the collar. |
| **Shapes** | Large, simplified and organic. Each area is one flat shape. Detail is removed until the shape still reads at a 56 px head. |
| **Tones per area** | Two: a base and one designed second shape. Never a gradient between them. |
| **Light and dark** | Three value groups, planned before anything is painted (below). Light comes from the upper left. Shadows are three or four broad shapes in the whole picture. |
| **Finish** | Matte and opaque, like gouache. No shine, no glow, no rim light, no soft blending. |
| **Paint character** | Lives at the **edges** of shapes and in two or three visible strokes per large shape: slightly irregular edges, dry-brush drag where a stroke ends. The inside of each shape stays flat. Applied the same way on the face as on the hair and blouse. |
| **Palette** | Eight paints, listed below. Nothing mixed between them. |
| **Silhouette** | The outside shape alone must say "woman with long wavy hair and a collared top". |

### Value plan

| Group | What is in it | Lightness |
| --- | --- | ---: |
| Light | Skin, eye whites, waistband | 90–95 |
| Middle | Blouse, cheek and chin-shadow shapes, the lit hair shapes | 45–75 |
| Dark | Hair masses, brows, eyelids, irises | 22–32 |

Neighbouring shapes should differ by at least about 15 points of lightness, so edges hold without a line. Where two neighbours are close (the chin shadow against the collar), a hue change carries the edge.

### Hair

Four large masses, and no more:

1. The crown and fringe sweep.
2. The fall on the viewer's left, the larger side.
3. The fall on the viewer's right.
4. A darker mass behind the neck.

- Each mass is one flat dark red-brown shape, with **one** middle red-brown shape on the side that faces the light.
- The waviness is carried by the **outer edge** of each mass: three or four slow, large undulations per side. There are no interior strand lines and no highlight streaks.
- Colour sits at the **master-reference end** of the identity band: darker and redder than H1.

### Face

- One skin shape. One cheek shape on each side. One shadow shape under the chin.
- **Eyes:** a cream eye shape, a dark-brown iris shape that leaves a little cream on both sides, and one small light dot.
- **Upper eyelid:** one soft dark-brown brushstroke that follows the top of the eye and stops at its outer corner. This is the gouache form of the identity rule on natural eyelids.
- Brows: one short stroke each. Nose: one small mark. Mouth: one curved stroke.

### Blouse

One coral shape, one deeper coral shape under the collar and one under the arm. Buttons are small flat dots. The collar is read from its shape and its shadow, not from a line.

## Palette

Eight paints. The hair values are Measured from the master reference; the rest are Proposals inside the identity bands.

| Paint | Colour | Lightness | Used for |
| --- | --- | ---: | --- |
| Light peach | `#fddebd` | 90 | Skin |
| Warm peach | `#f3a47e` | 74 | Cheeks, shadow under the chin |
| Coral | `#f2957a` | 71 | Blouse |
| Deep coral | `#d9735c` | 60 | Blouse shadow shapes, mouth |
| Middle red-brown | `#ae5b3e` | 48 | The lit shape on each hair mass |
| Dark red-brown | `#753a25` | 32 | Hair masses, brows |
| Deepest brown | `#582615` | 22 | The mass behind the neck, eyelids, irises |
| Cream | `#f8f0e5` | 95 | Eye whites, waistband, the light dot |

The blouse is deeper here than on the references (`#feba9f`–`#fec6b1`). It is still a coral blouse. The shift puts it clearly in the middle value group, which is what lets the picture work without outlines.

## How H2 differs from what came before

| Earlier result | What H2 does instead |
| --- | --- |
| M1.1f C and M1.1g C ("gouache"): the same drawing as the other candidates, with brush grain laid over smooth shading on hair and blouse, and a smooth face | A different construction: shapes and value groups first. Paint character at edges, the same on every area. |
| M1.1g C: hair highlights on 15% of the hair, as much as the smooth versions | Two flat tones per mass. No highlight streaks. |
| M1.1g C: an identical silhouette and hair structure to A and B | Four hair masses with their own simplified outer edge |
| M1.1g B: smooth sculpted lighting that read as a 3D render | No blending at all |

## Diagnostics to expect

Diagnostics, not acceptance rules. Baselines are in [evidence](evidence/measurements.md) §6.

| Measure | Candidate B | M1.1g C | H2 intent |
| --- | ---: | ---: | --- |
| Mean lightness of the figure | 65.0 | 54.8 | 52–58 |
| Hair median lightness | 48 | 43 | 28–36 |
| Hair hue | 52° | 46° | 44–48° |
| Hair lift (p95 − p50) | 15 | 22 | about 16, the step between the two hair paints |
| Distinct tones in the hair | many | many | two, plus the deepest brown behind the neck |
| Share of the figure darker than L 35 | 9% | 14% | 25–35% |
| Outline | present | faint | none |

The "hair lighter than median + 12" measure does not apply to H2: its lit shapes are a designed second tone, not gloss.

## References for generation

- **Master Mom figure:** identity, outfit and build only. The brief tells the model not to copy its outlines or shading.
- **Not used:** Candidate B's portrait, its eye tile, and any M1.1e–g output.

## Risks

- **The master figure is itself an outlined drawing** and may pull H2 back towards line. Gate B proposes one variant with no reference image, to measure that pull.
- **Identity may loosen** without Candidate B as a reference. The identity constants have held in every generation so far, but always with B present.
- **Simplification can remove the waves**, leaving her hair looking straight. The wavy outer edge is the thing to check first.
- **An image model may still blend.** If every variant comes back with gradients, that is a finding about the tool, not a reason to add adjectives.
