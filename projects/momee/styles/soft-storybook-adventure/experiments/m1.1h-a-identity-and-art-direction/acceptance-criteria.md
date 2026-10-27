# Visual acceptance criteria (M1.1h)

**Status:** proposal for owner review, 2026-11-30. To be used at Gate B, after images exist.

Only the owner accepts artwork. This document gives the reviewer a consistent way to look, and gives the owner the evidence in one place. A reviewer's result is "candidate for owner review" or "not visually successful yet", never "accepted" or "approved". Visual acceptance, production approval and rights verification stay three separate gates.

## 1. How to look

### Sizes

From the game's camera and Mom's working height of 290 world units ([evidence](evidence/measurements.md) §1):

| View | Figure height (crown to waistband) | Head height | Represents |
| --- | ---: | ---: | --- |
| Large | 160 px | about 93 px | Desktop, tablet portrait |
| Typical | 128 px | about 74 px | Phones, tablet landscape |
| Tight | 96 px | about 56 px | Phone landscape with dialogue showing |
| Close-up | 320 px | about 186 px | Not a game size. For judging the drawing itself. Assumption: a future dialogue portrait might be near this. |
| Full | native | native | For defects only |

**Judge at Typical first.** That is what a player sees. Use Close-up and Full to understand why something does or does not work at Typical.

### Sheets to build before judging

Same displayed height in every sheet, built with the existing `compare-sheet.mjs`:

1. **Variants sheet** per direction: all variants of H1 together, all variants of H2 together, at Typical and Close-up.
2. **Directions sheet:** the best H1 and best H2 beside original Candidate B and M1.1g A, B and C, at Large, Typical and Tight. Candidate B and the M1.1g images are busts; show them at the same **head** height as the new images.
3. **Face sheet:** faces of the same set, enlarged.
4. **Background sheet:** each candidate over cream (`#f8f0e5`), over white and over a crop of the bedroom scene, after its background has been removed. This is a display composite only.
5. **Scale sheet:** each candidate beside the master reference's Boy, scaled so the child is 200 units and Mom 290. Mom is waist-up, so align her waistband to where the child's would be. Adulthood is relative; this is the fairest view of it.

Look at each sheet before writing anything about it.

### Evidence wording

- **Observed:** seen on a sheet.
- **Measured:** printed by a script.
- **Assumption:** believed, not checked.

## 2. The criteria

Answer each with **yes**, **partly** or **no**, and one sentence of evidence.

| # | Criterion | Look at | Signs of yes | Signs of no |
| --- | --- | --- | --- | --- |
| 1 | **Character identity** | Directions sheet, Typical | Recognisably the Mom of the master reference and Candidate B: long wavy red-brown hair, side part on the viewer's right with the fringe swept left, coral collared blouse, brown eyes, small closed smile | A different woman in the same clothes; hair colour outside the identity band; part on the wrong side |
| 2 | **Adult appearance** | Scale sheet; directions sheet, Typical | Reads as the children's mother beside the Boy. Visible slender neck, shoulders wider than the face, a gently defined chin. | Reads as an older sister or a teenager; or reads as a fashion figure (long wide neck, tapered jaw) |
| 3 | **Friendly, expressive eyes** | Face sheet; Typical | Open, attentive, warm. Wider than tall. A little white on both sides of the iris. Upper lid stops at the outer corner. Still reads as two friendly eyes at Typical. | Sleepy or narrow; round child or doll eyes; any wing, flick or lash tick; black lids; dark blobs at Typical |
| 4 | **Quality of facial design** | Face sheet; Close-up | Simple and deliberate: one mouth line or stroke, one nose mark, soft brows, even blush. Features sit where the identity spec puts them. Appealing. | Modelled nose or two lips; uneven or drifting features; a generic stock face; anything uncanny |
| 5 | **Hair silhouette** | Directions sheet, Tight; outline-only view if useful | The outside shape alone says long wavy hair with a side sweep. Three or four large waves per side. The two sides differ. Limited or no highlight. | Many small ripples; mirrored sides; straight-looking hair; shine bands |
| 6 | **Distinctiveness at game size** | Directions sheet, Typical and Tight; blind sort | H1 and H2 are told apart at a glance at Typical, and still at Tight. Each is also clearly different from M1.1g A, B and C. | Differences visible only at Close-up; a reviewer has to look for them |
| 7 | **Fit for Momee's audience** | Background sheet; Typical | Feels like a picture book for ages 2–6 that a parent would trust: warm, calm, safe. Sits comfortably on the bedroom background. | Glamorous, moody, teen-oriented or toy-like; clashes with the room |
| 8 | **Suitability for future animation** | Close-up; Full | Eyes, brows and mouth are separate simple forms on clear skin. Fringe and side hair are distinct masses. Collar and neck are distinct. A blink, a talking mouth and a head tilt can be imagined without repainting large areas. | Features blended into shading; hair strands crossing the eyes; highlights or texture that would have to move with every frame |

Criterion 8 is a judgement about the picture, not a test. Nothing is layered, rigged or animated in M1.1h.

### The blind sort (for criterion 6)

Shuffle all variants at Typical height with their labels hidden. Ask the owner, and separately a fresh reviewing session that has not seen the labels, to sort them into two groups. Record how many were placed correctly. Repeat at Tight.

## 3. Reading the result

**Proposal.** Four criteria are treated as essential, because each was a reason an earlier attempt was not accepted:

- 1 Character identity
- 2 Adult appearance
- 3 Friendly, expressive eyes
- 7 Fit for the audience

A candidate with a "no" on any of these is reported as "not visually successful yet", whatever else it does well. A candidate with "yes" or "partly" on all four is reported as a "candidate for owner review", with its "partly" items listed first.

Criteria 4, 5, 6 and 8 are trade-offs. Report them; the owner weighs them.

**Criterion 6 is about the pair, not one image.** If both directions are good but not distinct, that is one finding. If they are distinct but neither is good, that is another. Report them separately.

## 4. Diagnostics

These numbers help the reviewer notice things. **They are not acceptance rules.** A candidate can sit inside every range and still fail on looks, and the reverse.

Run `evidence/diagnostics.mjs` on figure images normalised to the same height. Baselines are in [evidence](evidence/measurements.md) §6.

| Diagnostic | What it hints at | Baseline | H1 intent | H2 intent |
| --- | --- | --- | --- | --- |
| Large-scale distance between two images | Whether two styles differ in colour and light-dark layout at small size | 14 is the difference between two redraws of one style; M1.1g's best pair was 19.9 | 22 or more between H1 and H2 | |
| Mean lightness | High key or middle key | Candidate B 65.0 | 62–68 | 52–58 |
| Hair median lightness and hue | Where the hair sits in the identity band | Candidate B L 48, 52°; master waves L 32, 46° | L 45–52, 49–54° | L 28–36, 44–48° |
| Hair lift (p95 − p50) | Gloss | Candidate B 15; M1.1g B 29 | 15 or less | about 16 |
| Hair lighter than median + 12 | Gloss area | Candidate B 8%; M1.1g 13–23% | 8% or less | not applicable |
| Share of figure darker than L 35 | Weight of dark shapes | Candidate B 9%; M1.1g B 27% | under 10% | 25–35% |
| Outline thickness, in world units | Whether the line survives in play | Candidate B 0.7–1.1; M1.1g A 0.3–0.4 (Estimates) | 1.4 silhouette, 0.9 inside | no outline |
| Eye opening height ÷ eye width | Sleepy to child | 0.46 (M1.1f) to 1.07 (Candidate B) (Estimates) | 0.60–0.72 | |

Limits: distance is sensitive to how well two figures line up; the hair measure uses a colour threshold; the last two rows are read by eye from enlargements.

## 5. What these criteria cannot establish

- **How she looks in the running game.** Sheets at game size are evidence about size only. Device and gameplay checks need the app, which M1.1h does not touch.
- **Whether she animates well.** Criterion 8 is a reading of a still.
- **Whether the other three characters work in the style.** One character is tested.
- **Rights.** Generated images remain rights-unverified.
