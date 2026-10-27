# M1.1h-A evidence: measurements

2026-11-30. Everything here was read from existing files. Nothing was generated or changed.

Three labels are used throughout M1.1h-A:

- **Measured:** a script printed it, or it is a constant in the app's code.
- **Estimate:** read by eye from an enlarged, gridded copy of an image. Treat as ±10%.
- **Proposal:** a target this milestone suggests. It needs owner review.

## 1. Display size in the game

**Measured**, from `app-momee`:

- Mom is 290 world units tall (`apps/web/src/adventure/bedroom-layout.ts`, Mom's bounds; `docs/architecture/asset-pipeline.md` §9). This is a working value until the height line-up is approved.
- The camera zoom is in CSS pixels per world unit. Its limits are 0.85 (normal floor), 0.65 (short phone stage with dialogue showing) and 2 (`apps/web/src/adventure/camera-framing.ts`).
- The zoom per viewport comes from the table in `docs/architecture.md`, "Responsive camera".

The other columns are derived from Mom's proportions on the master reference (§2): head = 290 ÷ 3.4 units, crown to waistband = 1.72 heads, face width = 0.61 of head height, eye width = 0.27 of face width.

| Viewport (stage, CSS px) | Zoom | Mom, full height | Crown to waistband | Head, crown to chin | Face width | One eye, width |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop 1280×744 | 1.03 | 299 | 151 | 88 | 54 | 14 |
| Tablet landscape 1024×712 | 0.87 | 252 | 128 | 74 | 45 | 12 |
| Tablet portrait 768×968 | 1.08 | 313 | 158 | 92 | 56 | 15 |
| Phone landscape 844×342 | 0.85 | 247 | 125 | 73 | 44 | 12 |
| Phone landscape, dialogue showing | 0.66 | 191 | 97 | 56 | 34 | 9 |
| Phone portrait 390×788 | 0.88 | 255 | 129 | 75 | 46 | 12 |

All sizes are CSS pixels. A high-density screen draws more device pixels (the app caps the render scale at 2) but the apparent size is the same.

What this means for the artwork:

- **Mom's head is 73–92 px tall in play, and 56 px in the tightest case.** One eye is 9–15 px wide.
- **A waist-up view is 125–158 px tall in play.** Review sizes for Gate B: **160, 128 and 96 px** of figure height (crown to waistband).
- **The earlier 144 px bust was about right for the largest viewports only.** Its head was about 89 px (Estimate), which matches desktop and tablet portrait. It was generous for phones (75 px) and never showed the tight case.
- **The earlier 256 px "dialogue portrait" size has no basis in the app.** Dialogue presentation is not implemented (style bible §8). Keep 256 px as a close-up view, labelled as an assumption.

## 2. Mom's proportions on the references

**Estimates**, read from gridded enlargements. Source crops: the master figure at `600,27,181,376` of `references/momee-soft-storybook-master-reference-v1.png`, and Candidate B's portrait at `541,191,294,351` of `references/mom-art-direction-exploration-v1.png`.

Master figure (367 px tall in the crop, so ±3 px matters):

| Measure | Value |
| --- | --- |
| Height in heads (crown to chin, hair included) | about 3.6 (the existing spec says about 3.5 ± 0.3; the style bible's adult range is 3.2–3.5) |
| Crown to top of waistband | 1.72 heads; 49% of full height |
| Hair length | to about hip level, 54% of full height |
| Widest hair | about 2.6 × face width; about 1.6 × head height |
| Shoulder width | about 1.1 × face width |
| Neck | almost hidden: about 5% of head height |
| Face width ÷ head height | 0.61 |
| Eye width ÷ face width | 0.29 |

The master Mom is drawn with a child-like face. What makes her read as an adult there is her build: 3.5 heads instead of the children's 2.5, long legs (52% of her height), and standing 1.45× taller than a child in a scene.

## 3. Face measures across the references and earlier attempts

**Estimates.** "Eye opening" is the height of the visible eye between the lids. "Face width" is cheek to cheek at eye level, without ears. M1.1f B and C were not measured separately; their eyes look like M1.1f A's in `m1.1g-distinct-painted-directions/comparison/eyes-detail.png`.

| Measure | Master | Candidate B | M1.1e | M1.1f A | M1.1g A | M1.1g B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Eye width ÷ face width | 0.29 | 0.27 | 0.26 | 0.27 | 0.29 | 0.28 |
| Eye opening height ÷ eye width | about 0.9 | 1.07 | 0.60 | 0.46 | 0.85 | 0.69 |
| Iris width ÷ eye width | not readable | 0.72 | 0.58 | 0.50 | 0.70 | 0.66 |
| Gap between eyes ÷ eye width | not readable | 1.2 | 1.2 | 1.0 | 1.0 | 1.0 |
| Eye line, share of hairline to chin | not readable | 0.53 | 0.49 | 0.48 | 0.51 | 0.45 |
| Eye line, share of crown to chin | 0.70 | 0.67 | 0.64 | 0.62 | 0.65 | 0.61 |
| Neck width ÷ face width | not readable | 0.32 | 0.40 | 0.48 | 0.34 | 0.49 |
| Nose | none | dot | dot | modelled, with bridge | dot | modelled, rounded |
| Mouth | line | line | line | two modelled lips | line | line with lip tint |
| Upper lid | thin line | line, three lash ticks | pointed outer wing | long outer wing | three lash ticks | wing and ticks |

What the table shows:

- **Eye width never changed.** It is 0.26–0.29 of the face width in every image, including the M1.1f portraits that read as narrow-eyed.
- **The whole swing was in eye opening height and iris size.** From 1.07 (Candidate B) down to 0.46 (M1.1f), then back up to 0.69–0.85 (M1.1g).
- **M1.1f also changed things no brief asked to keep simple:** a modelled nose, two lips, a tapered jaw and a neck almost half as wide as the face.
- **Every image has a pointed outer lid.** Candidate B itself has three lash ticks at the outer corner, and M1.1g A and C repeat them exactly.

## 4. Line weight at game size

**Estimates.** One world unit is 0.85–1.08 CSS px in play.

| Image | Pixels per world unit in the image | Outline thickness | Outline in world units | Outline in play |
| --- | ---: | ---: | ---: | ---: |
| Candidate B portrait (head 239 px) | 2.8 | 2–3 px | 0.7–1.1 | 0.6–1.1 CSS px |
| M1.1g A (head about 773 px) | 9.1 | 3–4 px | 0.3–0.4 | 0.3–0.4 CSS px |

M1.1g A's line is about a third as thick, relative to the figure, as Candidate B's. In play it falls below half a pixel, which is why its outline faded on the 144 px sheet while B's held.

**Proposal** for a line that survives in play:

- Outer silhouette: at least 1.4 world units, which is about 1.0–1.2% of the crown-to-waistband height.
- Inner lines (eyelids, brows, mouth, hair divisions): at least 0.9 world units, about 0.6–0.8% of that height.
- Nothing thinner than 0.6 world units.

On a generated image where crown to waistband spans 1150 px, that is a silhouette line of about 11–14 px and inner lines of about 7–9 px.

## 5. Palette

**Measured** by `sample-palette.mjs`, saved in `palette-samples.json`. Each value is the median colour of the pixels in a hand-placed rectangle, inside a lightness band. The rectangles were checked on an overlay. Lightness (L), chroma (C) and hue (h) are CIELAB.

| Role | Candidate B portrait | Master figure |
| --- | --- | --- |
| Skin | `#fdddbb` (L 90) | `#fee0c0` (L 91) |
| Blush | `#febd98` | not sampled |
| Skin shadow under the chin | `#f59e72` | not sampled |
| Hair, middle tone | `#b1643c`, `#b5683e` (L 50–52, h 52–53°) | `#753a25` in the waves (L 32, h 46°); `#ae5b3e` at the crown (L 48, h 45°) |
| Hair, darkest | `#5c2a17` (L 24) | `#582615` (L 22) |
| Hair, lightest band | `#d98551` (L 63) | `#c8714d` (L 57) |
| Outline and darkest marks | `#4e1f0c` (L 19) | `#4b1c0e` (L 17) |
| Brow | `#844326` | not sampled |
| Iris, dark and light | `#4d200b`, `#d97c44` | not readable |
| Eye white | `#f8f3ec` | not readable |
| Mouth line | `#d15b3e` | not readable |
| Blouse | `#feba9f` (L 81) | `#fec6b1` (L 84) |
| Blouse shadow | not sampled | `#faac95` |
| Blouse outline | `#88341c` | not sampled |
| Trousers | not in the crop | `#fdebd2` |
| Sheet background | `#f5e5d0` | `#f8f0e5` (from the existing spec) |

**The two references disagree about the hair.** Candidate B's hair is a lighter, more golden red-brown. The master's is darker and redder, especially in the waves. The painted attempts sit near the master, not near B (see §6).

## 6. Diagnostics on the earlier candidates

**Measured** by `diagnostics.mjs` on the figure-normalised 144 px images in `m1.1g-distinct-painted-directions/comparison/`. Full output: `diagnostics-m11e-g-144.txt` and `diagnostics-m11e-g-256.txt`.

| Image | Mean lightness | Chroma | Hair median L | Hair lift (p95 − p50) | Hair lighter than median + 12 | Hair hue |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Candidate B | 65.0 | 31.7 | 48 | 15 | 8% | 52° |
| M1.1e | 56.7 | 37.8 | 43 | 22 | 15% | 48° |
| M1.1f A | 58.6 | 37.8 | 43 | 21 | 14% | 47° |
| M1.1f B | 55.4 | 42.5 | 39 | 25 | 18% | 47° |
| M1.1f C | 56.7 | 44.8 | 43 | 22 | 17% | 48° |
| M1.1g A | 61.7 | 43.6 | 50 | 17 | 13% | 50° |
| M1.1g B | 51.2 | 45.8 | 36 | 29 | 23% | 47° |
| M1.1g C | 54.8 | 48.9 | 43 | 22 | 15% | 46° |

Style distance (mean colour difference at 144 px after averaging to large shapes):

| Pair | Distance |
| --- | ---: |
| M1.1f A / B, A / C, B / C | 11.5, 12.9, 11.5 |
| M1.1g A / B | 19.9 |
| M1.1g A / C | 14.5 |
| M1.1g B / C | 14.1 |
| Same lineage redrawn: M1.1f A / M1.1g A | 14.2 |

Readings:

- **Every painted attempt is darker and more saturated than Candidate B.**
- **Every painted attempt has more hair highlight than B**, including the gouache one that was asked to be matte.
- **Two of the three M1.1g pairs differ about as much as two redraws of one style.**

These numbers are crude. Distance is sensitive to how well two figures line up, and the hair mask is a colour threshold. Use them to compare like with like, not as a pass mark.

## 7. Transparency on the earlier originals

**Measured** on the three untouched M1.1g originals (1122 × 1402):

| Original | Near-opaque pixels (alpha ≥ 250) | Soft edge (alpha 64–249) | Haze (alpha 1–63) | Haze pixels that are fully saturated bright colours |
| --- | ---: | ---: | ---: | ---: |
| A | 992,296 | 16,438 | 23,300 | 10,318 (44%) |
| B | 1,021,978 | 21,275 | 24,928 | 11,091 (44%) |
| C | 1,044,119 | 22,084 | 27,281 | 11,624 (43%) |

The interior alpha of 252–253 that earlier reports focused on is 99.2% opaque and not visible. The visible fault is the haze: thousands of nearly transparent pixels carrying pure red, yellow and green, which show as coloured flecks along hair and blouse edges. All 13 generations in M1.1e, M1.1f and M1.1g came back this way, with or without prompt instructions about opacity.
