# H1 and H2: intended visual differences

**Status:** proposal for owner review, 2026-11-30. These are intentions. No image exists yet.

## The idea

M1.1f and M1.1g varied the surface of one drawing: the same head shape, eyes, hair structure and palette, finished three ways. Surface finish is the first thing to disappear at game size, where Mom's head is 56–92 px tall.

H1 and H2 are meant to differ in the things that survive at that size: whether there is a line, how many shapes the hair has, how light or dark the whole figure is, and which hair colour is used. They share one person, one pose and one framing.

## What is the same

| Shared | Source |
| --- | --- |
| Who she is: face proportions, eye band, natural eyelids, hair silhouette, outfit | [Identity specification](mom-identity-spec.md) |
| Front view, standing, arms at her sides, waist-up, 4:5 canvas | Both briefs, identical wording |
| Flat sky-blue background, removed later | Both briefs, identical wording |
| Skin colour `#fddebd` | Both palettes |

## What is different

| Axis | H1: Line and Wash | H2: Shape-first Gouache | Survives at a 75 px head? |
| --- | --- | --- | --- |
| **Structure** | A drawn line holds every form | No line; edges are colour against colour | Yes |
| **Hair construction** | Five to seven wave shapes, each closed by line | Four large masses with a wavy outer edge | Yes |
| **Hair colour** | Light golden red-brown `#b3663d` (L 51), the Candidate B end of the band | Dark red-brown `#753a25` (L 32) with `#ae5b3e` lit shapes, the master end | Yes |
| **Overall lightness** | High key: mean lightness 62–68 | Middle key: mean lightness 52–58 | Yes |
| **Dark area** | Under 10% of the figure, mostly line | 25–35% of the figure, as hair masses | Yes |
| **Blouse** | Pastel `#feba9f` (L 81) | Deeper coral `#f2957a` (L 71) | Yes |
| **Tones per area** | One wash and one pooled tone, soft-edged | Two flat tones, hard-edged | Partly |
| **Shadow** | Small pooled tones where forms overlap | Three or four broad designed shapes | Partly |
| **Eye construction** | Lined: lid line, iris wash, white light | Shapes: cream, iris, light dot, one lid stroke | Partly |
| **Surface** | Even paper showing through wash | Chalky paint, dry-brush edges | No |
| **Palette size** | Open: washes vary slightly | Eight fixed paints | No |

The first six rows are the ones that matter. If the generated images differ only in the last five, the experiment has repeated M1.1g.

## Relation to references and the style bible

| | H1 | H2 |
| --- | --- | --- |
| Candidate B portrait as a reference image | Yes, for the drawing feel | No |
| Master Mom figure as a reference image | Yes, for identity | Yes, for identity |
| Active style bible §13 (soft brown outlines, one soft shadow, gentle highlight) | Consistent | Departs: no outlines. Experimental. |
| Nearest earlier attempt | M1.1g A | None. M1.1g C shared a name, not a construction. |

## Expected diagnostics

Diagnostics, not acceptance rules.

| Measure | Earlier baseline | H1 intent | H2 intent |
| --- | --- | --- | --- |
| Large-scale distance between the two directions | M1.1g pairs: 14.1, 14.5, 19.9. One style redrawn: 14.2. | At least 22 between H1 and H2 | |
| Mean lightness | Candidate B 65.0; M1.1g 51–62 | 62–68 | 52–58 |
| Hair median lightness | Candidate B 48; M1.1g 36–50 | 45–52 | 28–36 |
| Hair hue | Candidate B 52°; M1.1g 46–50° | 49–54° | 44–48° |
| Share of the figure darker than L 35 | Candidate B 9%; M1.1g 7–27% | under 10% | 25–35% |
| Blind sort of shuffled small thumbnails into two groups | not done before | every variant placed correctly | |

## If the two come back too alike

That would be a finding, not a reason to add adjectives. The likely causes, in order:

1. The master figure pulled H2 back to an outlined drawing. Compare with the no-reference H2 variant.
2. The image tool blended H2's flat shapes into gradients.
3. H1's line came back thin and its hair dark.

Each has a different response, and none of them is a longer prompt.
