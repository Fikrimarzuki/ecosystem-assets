# Momee M1.1h-A: Character Identity and Art Direction

2026-11-30. **Documentation and analysis only. Stopped for owner review before any image generation.**

No image was generated. No existing file was modified. Nothing here is accepted or approved, and the active style bible, manifests, skills and application are unchanged.

## What this milestone does

M1.1e, M1.1f and M1.1g each tried to settle Mom's identity and her illustration style in one prompt. This milestone separates them:

- one **identity specification** that says who Mom is, with no rendering in it;
- two **style cards** that say how she is drawn, built to differ in ways that survive at game size;
- two short **generation briefs**, ready to run at Gate B if approved.

## Deliverables

| # | Deliverable | File |
| --- | --- | --- |
| 1 | Mom identity specification | [mom-identity-spec.md](mom-identity-spec.md) |
| 2 | H1 style card: Line and Wash | [h1-line-and-wash.md](h1-line-and-wash.md) |
| 3 | H2 style card: Shape-first Gouache | [h2-shape-first-gouache.md](h2-shape-first-gouache.md) |
| 4 | Two image-generation briefs | [generation-briefs/](generation-briefs/README.md) |
| 5 | Comparison of intended visual differences | [direction-comparison.md](direction-comparison.md) |
| 6 | Instructions that must not be repeated | [do-not-repeat.md](do-not-repeat.md) |
| 7 | Relevant skills used | This file, below |
| 8 | Recommendations for Gate B | This file, below |
| | Visual acceptance criteria | [acceptance-criteria.md](acceptance-criteria.md) |
| | Measurements and method | [evidence/measurements.md](evidence/measurements.md) |

## Evidence reviewed

Reports and the actual images, not only the written critiques:

- **References:** the master reference sheet and the Mom art-direction exploration sheet (Candidate B), plus `docs/mom-visual-spec-v1.md`.
- **M1.1e:** the painted candidate, its prompt, report and review sheets.
- **M1.1f:** all three candidates, the nine prompts, the reports and the joint comparison sheets.
- **M1.1g:** all three originals and presentation images at full size, the prompts, `REVIEW.md`, the alpha report and every comparison sheet.
- **The app:** camera limits, viewport zoom table and Mom's height, to derive real display sizes.

Enlarged, gridded copies of the references and of five earlier candidates were made in a temporary folder outside the repositories, for reading proportions. Palette values were sampled by script from the two reference sheets.

## Main findings

1. **Mom's identity is robust.** Hair colour family, side part, fringe direction, coral collared blouse, brown eyes, closed smile and peach skin held in all 13 earlier generations, whatever the style words.
2. **Her eye width never changed either** (0.26–0.29 of the face width in every image). What swung was the eye **opening height**: 1.07 in Candidate B, 0.46 in M1.1f (sleepy), 0.69–0.85 in M1.1g (young). The identity spec proposes 0.60–0.72.
3. **Her adulthood lives in her build, not her face.** On the master reference her face is as simple as the children's; she reads as an adult because she is 3.5 heads tall and stands 1.45× a child's height. A bust removes those cues. M1.1h uses a waist-up view.
4. **Candidate B itself has lash ticks**, and the skill's own face guide prescribes a soft flick. Every earlier result has pointed outer lids.
5. **The two references disagree about hair colour.** Candidate B is lighter and more golden; the master is darker and redder. Each direction takes one end, which gives a difference that survives at game size.
6. **In play, Mom's head is 73–92 px tall, and 56 px in the tightest case.** One eye is 9–15 px wide. Review sizes are derived from this.
7. **M1.1g A's outline was about a third of Candidate B's weight** relative to the figure, and falls below half a pixel in play. H1's line weight is specified from game size.
8. **Earlier prompts shared about 80% of their wording** between styles. The two new briefs share about half, and that half is identity and framing.

Detail and method: [evidence/measurements.md](evidence/measurements.md). Which earlier properties held and which drifted: [mom-identity-spec.md](mom-identity-spec.md) §8.

## Relevant skills used

Registry state on 2026-11-30: `ecosystem-skills` at commit `a4f2a71` lists 265 skills. Its working tree holds another session's uncommitted additions (31 new first-party entries for Godot, Blender, 3D art and the Wargamaya project, taking it to 296). None of them concerns 2D painted character illustration, and none was used. The entries for the two skills below are unchanged.

| Skill | Status | Guidance used | Guidance set aside, and why |
| --- | --- | --- | --- |
| `momee-character-art` | First-party, "unreviewed". Linked into `ecosystem-assets` for Claude Code and Codex. | Evidence wording (Observed, Measured, Assumption). Never "accepted" or "approved". Compare at the same displayed size and look before judging. Crop and enlarge references and note their pixel size. Break hair symmetry on purpose. Never overwrite; new work gets a new name. Do not invent provenance. Failed attempts are evidence, not style examples. | Its description says it is not for raster painting. Set aside: Candidate B as the only target; the lash "soft flick"; "glossy crown highlights" and the gloss step; "smooth finish ... gradient layering"; adult eyes at a fifth of face width; all SVG construction, ids and export rules. These are recorded as findings in [do-not-repeat.md](do-not-repeat.md). |
| `stylized-game-art` | First-party, "unreviewed". **Not linked** into `ecosystem-assets`; read from `ecosystem-skills` by path. | Write the art direction before producing anything. Pillars: three to hit, two to avoid. Palette as named ramps with values. Shape language. A proportion sheet. Gameplay size decides how much detail is worth drawing. One identity, several presentations. Say so when a tool cannot reach the quality, and label prototypes. Review at real size. | Pixel-art and 3D workflows, performance budgets, runtime asset maps and animation frame lists: not relevant to a 2D painted still. |
| `imagegen` | Bundled with Codex; not in the registry. Not available in Claude Code. | Brief layout only: short labelled lines, each input image labelled by role, one change per revision. | "Ask for a transparent background and preserve the alpha": this produced the faulty edges in all 13 earlier generations. |

Nothing was installed, and no skill or registry file was modified.

## Recommendations for Gate B

Gate B would be the generation and review step. It needs your approval.

### Roles

- **Direction and review:** Claude Code. It can view images, build comparison sheets and run the diagnostics, but it cannot generate images.
- **Generation:** Codex, using its built-in image tool with the brief files exactly as written. It is the only image generator available without a paid API. The image model it uses is not reported by the tool.

### Steps

1. **Prepare inputs.** Copy the two reference crops into the Gate B folder's `inputs/` with hashes ([crop details](generation-briefs/README.md)).
2. **Generate.** Three variants per direction from the unchanged brief. For H2, make one of the three with no reference image, to see how much the outlined master figure pulls it towards line.
3. **Preserve.** Keep every returned original untouched, with its prompt and provenance, as before.
4. **Build the sheets** listed in the [acceptance criteria](acceptance-criteria.md) and look at them.
5. **Choose on looks.** At most two revisions per direction. Each revision changes one named thing.
6. **Clean up only what is chosen.** Remove the flat background with the existing `app-momee/scripts/assets/key.mjs` on a copy. Check first that the background came back flat.
7. **Run the diagnostics** and report them beside the visual review, not instead of it.
8. **Stop for owner review**, whether or not anything passes.

### Budget and stop rules

- **At most ten generation calls:** six variants and up to four revisions.
- **No calls for transparency, opacity, margins or edge repair.** Those are deterministic work.
- **If lash ticks are the only fault** on an otherwise strong image, do not regenerate. Propose a small paint-over on a copy in Krita and ask first.
- **If neither direction meets the four essential criteria** within the budget, stop and report. Do not extend the budget.
- **If the two directions come back alike,** report that as the finding. Do not add adjectives to the briefs.

### Decisions needed from you before Gate B

1. **Eye proportion band.** Opening height 0.60–0.72 of eye width. It sits between M1.1f, which you found sleepy, and M1.1g, which read young.
2. **Hair colour.** Is it acceptable for H1 to use Candidate B's lighter golden red-brown and H2 the master's darker red-brown, or should both use one?
3. **Neck and shoulders.** A visible slender neck and shoulders 1.3–1.5 × the face width.
4. **H2 without outlines.** It departs from style bible §13 and is treated as experimental.
5. **Background colour.** Flat pale sky-blue `#b0cde1`, chosen because it is far from every colour on Mom, cream trousers included.
6. **Budget.** Ten calls, with one H2 variant made without a reference image.
7. **Comparison set.** Original Candidate B and M1.1g A, B and C in every sheet. Should the retained M1.1e painting stay in as well?

### Uncertainties

- **Lash ticks may return in H1**, because Candidate B remains one of its reference images.
- **A waist-up view may still not resolve "adult with friendly large eyes".** The scale sheet beside the Boy is the fairest test.
- **H2 may lose identity or come back blended.** No earlier generation was made without Candidate B as a reference, or without outlines.
- **Colour values in a prompt are followed loosely** by image models. The diagnostics will show how loosely.
- **The proportion bands are estimates** read by eye from enlargements, ±10%.
- **Charm cannot be measured.** It is your judgement.

## Conflicts noticed, not changed

- **Style bible §13** specifies soft brown outlines and a structured-SVG pipeline. SVG-first Mom was discontinued on 2026-11-16, and H2 has no outlines. The bible still describes both.
- **Style bible §4** (legacy section) describes eyes as "large, dark brown, glossy ... (anime-inspired)", which conflicts with the M1.1g decision to avoid oversized anime eyes.
- **`docs/mom-visual-spec-v1.md` §2** lists "a glossy lighter highlight band" as part of Mom's identity. The new identity spec treats highlights as style.
- **`momee-character-art`** prescribes the lash flick and hair gloss noted above.

Each needs an owner decision. None was edited.

## Record

- **Written:** only the files in this folder.
- **Scripts:** `evidence/sample-palette.mjs` and `evidence/diagnostics.mjs` read images and print text. They use the repository's existing `pngjs`. Neither writes a file.
- **Repositories at the start:** [evidence/git-status-before.txt](evidence/git-status-before.txt). `app-momee` and `ecosystem-assets` were clean. `ecosystem-skills` held another session's uncommitted work, which was left untouched.
- **Repositories at the end:** [evidence/git-status-after.txt](evidence/git-status-after.txt). The only change is this new folder.
- **Not done:** no image generation, no edits to artwork, references, manifests, the style bible, skills or the app; no rigs or animation; no commits, pushes, pulls, branches, resets, cleans or deployments; no installs; no paid APIs.
