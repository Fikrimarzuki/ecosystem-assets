# H1 style card: Line and Wash

**Status:** proposal for owner review, 2026-11-30. Experimental direction. Not a change to the active style bible.

H1 is a drawn children's storybook illustration: a soft brown line carries every form, and light pastel watercolour fills it. It is the direction closest to Candidate B and to the active Soft Storybook Adventure rules (style bible §13: soft brown outlines, one soft shadow tone, a gentle highlight).

Who Mom is comes from the [identity specification](mom-identity-spec.md). This card only says how she is drawn.

## Pillars

- **Must feel:** drawn by hand, light and airy, friendly.
- **Must not feel:** like a fashion illustration, or like a glossy digital painting.

## What defines the technique

| Aspect | Rule |
| --- | --- |
| **Line** | Every form has a warm brown outline. The line is the structure of the picture: remove the colour and the drawing still reads. |
| **Line weight** | Bold enough to survive at game size (below). Heaviest on the outer silhouette, lighter inside. Slightly uneven, as from a soft brush pen. |
| **Line colour** | Warm brown near `#5a2a16`. Never black, never grey. |
| **Shapes** | Organic and rounded. Curves change direction; nothing is a perfect circle or a straight edge. |
| **Colour fill** | Flat, light watercolour washes. One wash per area. |
| **Shadow** | One slightly darker pooled tone per area, only where forms overlap: under the chin, under the fringe, between hair waves, under the collar. No modelling of cheeks, nose or jaw. |
| **Highlights** | Limited. Hair may have one or two small paler patches where the wash thins. No shine streaks, no bands, no rim light. |
| **Value key** | High. More light area than dark. The darkest thing in the picture is the line and the pupils. |
| **Texture** | Paper shows faintly and evenly through every wash, face included. No added grain on some areas and not others. |
| **Edges** | Wash edges stop at the line, with small natural overlaps and gaps. |

### Line weight at game size

In play one of Mom's eyes is 9–15 px wide and her head 56–92 px tall (Measured and derived; [evidence](evidence/measurements.md) §1). A line must be designed for that.

| Line | Minimum | As a share of crown-to-waistband height |
| --- | --- | --- |
| Outer silhouette | 1.4 world units | 1.0–1.2% |
| Eyelids, brows, mouth, hair divisions | 0.9 world units | 0.6–0.8% |
| Thinnest allowed | 0.6 world units | 0.4% |

These are Proposals. For comparison (Estimates): Candidate B's outline is about 0.7–1.1 units and held at small size; M1.1g A's is about 0.3–0.4 units and faded.

A practical way to say it in a brief: the outline is about one-tenth as thick as an eye is wide.

### Hair

- Five to seven large wave shapes in the waist-up view, each one closed by line.
- A few long interior lines follow the sweep of the fringe. No strand rendering.
- Colour sits at the **Candidate B end** of the identity band: a light golden red-brown.

### Face

- Simple and readable: line for the lids, brows and mouth; a soft mark for the nose.
- **Upper eyelid:** one smooth brown line of even thickness that follows the top of the eye and stops at the outer corner. This is the line-and-wash form of the identity rule on natural eyelids.
- Iris: a flat warm brown wash with a darker centre and one small white light.
- Blush: a soft-edged wash, not an outlined disc.

## Palette

Sampled values are Measured from Candidate B; the rest are Proposals in the same hue family.

| Role | Colour | Lightness |
| --- | --- | ---: |
| Line | `#5a2a16` | 23 |
| Skin wash | `#fddebd` | 90 |
| Blush | `#febd98` | 82 |
| Hair wash | `#b3663d` | 51 |
| Hair, pooled tone | `#7a3e25` | 33 |
| Hair, thin-wash patches | `#d98551` | 63 |
| Blouse wash | `#feba9f` | 81 |
| Blouse, pooled tone | `#f5a085` | 74 |
| Trousers waistband | `#fdebd2` | 94 |
| Eye white | `#f8f3ec` | 96 |
| Mouth line | `#d15b3e` | 53 |

## How H1 differs from what came before

| Earlier result | What H1 does instead |
| --- | --- |
| Candidate B: charming, but a child's face with lash ticks | Keeps the line and the wash; uses the identity spec's eye band and plain eyelid |
| M1.1f: narrow eyes, long wings, two modelled lips, a modelled nose, a tapered jaw, ripple curls, a long wide neck | None of these. One mouth line, one nose mark, rounded chin, large waves, slender neck. |
| M1.1g A: the right idea, but the line was about a third of B's weight and the hair more saturated | Line weight specified from game size; hair colour anchored to B's sampled value |
| All: more hair highlight than B | Highlights limited to one or two thin-wash patches |

## Diagnostics to expect

Diagnostics, not acceptance rules. Baselines are in [evidence](evidence/measurements.md) §6.

| Measure | Candidate B | M1.1g A | H1 intent |
| --- | ---: | ---: | --- |
| Mean lightness of the figure | 65.0 | 61.7 | 62–68 |
| Mean chroma | 31.7 | 43.6 | 30–40 |
| Hair median lightness | 48 | 50 | 45–52 |
| Hair hue | 52° | 50° | 49–54° |
| Hair lift (p95 − p50) | 15 | 17 | at most 15 |
| Hair lighter than median + 12 | 8% | 13% | at most 8% |
| Outline thickness in world units | 0.7–1.1 | 0.3–0.4 | 1.4 silhouette, 0.9 inside |

## References for generation

- **Master Mom figure:** identity, outfit and build.
- **Candidate B portrait:** the feel of the line and the wash. It also carries the lash ticks and the child-like eye, so the brief describes the eyelid and eye shape in words.
- **Not used:** Candidate B's eye tile, and any M1.1e–g output.

## Risks

- **Lash ticks may return** because Candidate B is a reference image. See Gate B in the [README](README.md).
- **The line may come back thin.** Image models tend towards fine lines at high resolution. Line weight is the first thing to check on each variant.
- **It may sit close to M1.1g A.** That is acceptable if the line and palette are right: M1.1g A was the nearest earlier attempt, and its faults were specific.
