# Image-generation briefs (M1.1h-A)

**Status:** prepared for owner review, 2026-11-30. **Not yet run.** No image is generated until the owner approves Gate B.

Two briefs, each complete on its own:

| Brief | Words | Reference images | Direction |
| --- | ---: | --- | --- |
| [h1-line-and-wash.txt](h1-line-and-wash.txt) | 302 | Image 1: master Mom figure. Image 2: Candidate B portrait. | [H1 style card](../h1-line-and-wash.md) |
| [h2-shape-first-gouache.txt](h2-shape-first-gouache.txt) | 335 | Image 1: master Mom figure. No other image. | [H2 style card](../h2-shape-first-gouache.md) |

For comparison, the M1.1g prompts were 473–526 words and shared 79% of their wording with each other. These two share about half: the identity, framing and background paragraphs are identical, and the face and technique paragraphs differ.

## How to use a brief

- **Send the text as written.** Do not add style adjectives, quality words, negative lists or resolution requests. If something needs changing, change the brief file under a new name and record why.
- **Do not ask for a transparent background.** The flat sky-blue background is deliberate; it is removed afterwards with the existing keying tool, only on an image the owner selects.
- **Label the reference images** by role when attaching them, exactly as the brief's "Input images" line does.
- **Do not attach anything else:** not Candidate B's eye tile, not any M1.1e, M1.1f or M1.1g output.
- **Generate variants from the unchanged brief first.** Choose between variants on looks. A revision changes one thing and names it.

## Reference crops to prepare at Gate B

These are copies made into the Gate B experiment's own `inputs/` folder. The reference sheets themselves are read-only.

| Image | Source | Crop (x, y, width, height) | Note |
| --- | --- | --- | --- |
| Master Mom figure | `references/momee-soft-storybook-master-reference-v1.png` | `614,27,167,376` (to confirm) | The crop used in M1.1e (`600,27,181,376`) includes a fragment of the Girl's hair at its left edge. A narrower crop should exclude it; check that it does not clip Mom's own hair. |
| Candidate B portrait | `references/mom-art-direction-exploration-v1.png` | `541,191,294,351` | Same crop as M1.1e–g. H1 only. |

## Why the briefs are built this way

- **Technique is described by what the picture is made of:** line weight, number of shapes, number of tones, which colours, where the light and dark sit. Earlier prompts described technique with adjectives and got three finishes of one drawing.
- **Unwanted features are replaced by a description of the wanted one.** The eyelid is described as a line or stroke that stops at the outer corner. Earlier prompts listed what to avoid ("no eyeliner wings, no spiky lashes") and every result still had them.
- **Colours are given as values.** Earlier prompts used words such as auburn, copper and terracotta, and the hair came back redder and more saturated than Candidate B.
- **Nothing about gloss, shine or highlights is requested.** The full list of instructions not to reuse is in [do-not-repeat.md](../do-not-repeat.md).
