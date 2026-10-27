# Instructions from earlier experiments that must not be repeated

**Status:** findings for owner review, 2026-11-30.

Each entry quotes an instruction that was actually given, in a prompt or in a skill's guidance, and the result it led to. The results were observed on the saved images and, where a number is given, measured ([evidence](evidence/measurements.md)).

Prompt sources: `m1.1e-a-neutral-bakeoff/painted/generations/prompt-01.txt`, `m1.1f-painted-redesign/candidate-*/generations/prompt-0*.txt`, `m1.1g-distinct-painted-directions/candidate-*/prompt-01.txt`. Skill sources: `momee-character-art/references/` in `ecosystem-skills`.

## 1. Hair gloss

| Instruction | Where | Result | Instead |
| --- | --- | --- | --- |
| "broad hair gloss that follows the waves" | M1.1e prompt | Hair highlights on 15% of the hair, against 8% in Candidate B | Ask for no highlight at all. Each style card says what, if anything, is lighter. |
| "warm copper highlights following the waves" | M1.1f, in the block shared by all three candidates, gouache included | 14–18% | Keep rendering out of the identity text |
| "Rich luminous auburn waves", "elegant warm rim light" | M1.1f B | 18% | |
| "Sculptural flowing broad hair shapes with soft satin highlights" | M1.1g B | 23%, the highest of all | |
| "glossy crown highlights" listed under what "must read"; a construction step titled "Gloss" | Skill: `hair-design.md` | Carried into every prompt's wording | Treat as a finding about the skill |
| "a glossy lighter highlight band" | `docs/mom-visual-spec-v1.md` §2 | Same | The identity spec leaves highlights to the style cards |

## 2. Eyelids and lashes

| Instruction | Where | Result | Instead |
| --- | --- | --- | --- |
| The upper lash "ends in **one soft flick** that curves out and down, or two short rounded ones" | Skill: `facial-design.md`, eye construction step 7 | A flick is the documented target | Describe a lid that stops at the outer corner |
| Candidate B's eye tile attached as a reference image | M1.1e, M1.1f | Pointed wings in every result. The tile itself shows three lash ticks. | Do not attach the eye tile |
| "soft lashes with no spikes or curls", "softly tapered lashes with NO spikes or curls" | M1.1e, M1.1f | Still asks for lashes; got tapered wings | Do not ask for lashes |
| "No ... eyeliner wings, sharp outer flicks, spiky lashes, or glamour makeup" | M1.1g, all three | All three have ticks or wings | Naming a feature in a "no" list does not remove it when a reference image shows it. Describe the wanted lid in positive terms. |

## 3. Eye size, pushed one way and then the other

| Instruction | Where | Result | Instead |
| --- | --- | --- | --- |
| "eyes about 10–15 percent smaller relative to the face than B" | M1.1e | Opening height 0.60 of eye width | Give the proportion wanted, as a ratio |
| "natural adult-sized horizontal ALMOND openings", "No sparkle highlights ... quiet matte eye colour" | M1.1f | Opening 0.46: narrow, sleepy eyes without life | |
| Adult eye "about ⅕ of the face width" | Skill: `facial-design.md`, adult-versus-child table | Pushed prompts towards small eyes. In fact eye width never changed (0.26–0.29 everywhere); only the opening did. | Specify opening height, not width |
| "Restore some of original Candidate B's LARGER, BRIGHTER expressive eye proportions" with no bound | M1.1g | Opening 0.69–0.85 and iris 0.66–0.70: a child's eyes | Identity spec band: opening 0.60–0.72, iris 0.58–0.66 |

## 4. The fashion-illustration look

| Instruction | Where | Result | Instead |
| --- | --- | --- | --- |
| "softly elongated oval face, sufficient lower-face length", "natural adult head, neck and shoulder proportions" | M1.1f | A modelled nose with a bridge, two modelled lips, a tapered jaw, a neck 0.48 of the face width | State adult cues as specific, mild features: a gently defined chin, a slender visible neck, shoulders wider than the face |
| "one step more mature" | M1.1e | Defined lips and a more tapered chin | |
| "warm chromatic shadows model cheek, jaw, neck and hair volume" | M1.1f B | Facial modelling | No modelling of facial planes in either direction |
| Applying every adult feature at once | M1.1f | The skill itself says "Push one or two of these features, not all of them"; the prompts pushed all | Follow that sentence |

## 5. Style described only by adjectives

| Instruction | Where | Result | Instead |
| --- | --- | --- | --- |
| One long shared block, then one paragraph of style words | M1.1f (82% of the wording shared), M1.1g (79%) | One drawing in three finishes. Style distance 11.5–14.5 for most pairs. | Describe what the picture is made of: lines, shapes, tones, colours |
| "LOCKED COMPOSITION, identical across the comparison" together with one reference portrait for every style | M1.1g | The same head, eyes and hair structure in all three | Share pose and framing only |
| "asymmetric overlapping wave masses" in the identity block | M1.1f, M1.1g | Fixed the hair's construction for every style | Identity says how the hair is shaped, not how it is built |
| "CINEMATIC", "animation-film", "Sculptural", "dimensional", "polished smooth painterly gradients" | M1.1g B | Read as a 3D render | Not used |
| "NOT photorealism, NOT a 3D render, NOT anime, NOT a vector sticker, NOT matte gouache" | M1.1g B, and similar lists elsewhere | No visible effect; B still read as 3D | Short "keep out" line for things that cannot be said positively |

## 6. Reference images

| Instruction | Where | Result | Instead |
| --- | --- | --- | --- |
| The previous painted output (`gate-a-painted.png`) attached as a reference | M1.1f, all three | All three inherited its rendering | Never attach an earlier attempt |
| Candidate B's portrait attached to every direction | M1.1g | All three copied its face, including the lash ticks | Candidate B for H1 only |
| "The references do NOT dictate the rendering medium" | M1.1g | The references dictated the drawing anyway | Choose references per direction |

## 7. Texture

| Instruction | Where | Result | Instead |
| --- | --- | --- | --- |
| "subtle pigment texture", "subtle visible brush texture", "Surface brush texture belongs inside the character" | M1.1f, M1.1g | Grain on the blouse and hair, a smooth face | Say where the paint character lives and that it applies to every area |
| "visibly BRISTLED DIRECTIONAL BRUSHWORK and dry-brush skips" | M1.1g C | Brush grain over an unchanged drawing; gone at 144 px | Build the style from shapes; keep texture at edges |
| "Finish: smooth ... Depth comes from gradient layering, not texture" | Skill: `style-guide.md` | A smooth, airbrushed digital look in M1.1e and M1.1f A | Does not apply to painted work |

## 8. Colour named in words

| Instruction | Where | Result | Instead |
| --- | --- | --- | --- |
| "auburn", "copper", "burnt sienna", "terracotta", "red-brown" | M1.1f, M1.1g | Hair hue 46–50° and chroma up to 50, against Candidate B's 52° and 42. Redder and more saturated. | Give sampled colour values |
| "Palette descriptions guide media rather than imposing exact RGB" | M1.1g art-direction brief | No palette control | The `stylized-game-art` skill asks for named ramps with values; follow it |

## 9. Transparency

| Instruction | Where | Result | Instead |
| --- | --- | --- | --- |
| "genuine transparent alpha background", `transparent_background: true` | All 13 generations | Interior alpha of 252–253, and 23,000–27,000 haze pixels per image, 44% of them pure saturated colours | Flat background; remove it afterwards with the existing keying tool |
| "FULLY OPAQUE FIGURE", "alpha exactly 255", "Do not set the figure to alpha 252 or 253" | M1.1f | No effect | Prompting cannot fix a tool fault |
| "Edit this exact portrait only to correct the transparency contract" | M1.1f, 6 of its 9 calls | No effect. No calls were left for choosing on looks. | No generation calls for technical repair |
| Keeping the generation with the least edge spill | M1.1f | The retained image was chosen on a technical fault, not on appearance | Choose on looks; clean up the chosen one |
| All three marked "not visually successful" because of opacity | M1.1f | A technical contract decided a visual result | Keep visual acceptance and technical cleanup separate |

## 10. Framing and layout numbers

| Instruction | Where | Result | Instead |
| --- | --- | --- | --- |
| "head-and-shoulders bust" | M1.1f, M1.1g; M1.1e asked for a "head-and-shoulders portrait" | Removed the build that makes Mom an adult; the face had to carry it alone | Waist-up |
| "Crown at about 8 percent height, chin about 61 percent, bottom of blouse about 92 percent" | M1.1g | Not followed; fixed afterwards by padding | State framing in words; normalise afterwards |
| "Requested output 1024 x 1280 pixels" | M1.1f; M1.1g asked for "ideally 1024 x 1280" | The tool returned 1122 × 1402 every time | State the aspect ratio only |
| "legible at a 144 px portrait thumbnail" | M1.1f A | No visible effect | Design for small size through line weight and shape count |

## 11. Process

| Practice | Where | Result | Instead |
| --- | --- | --- | --- |
| One generation per direction | M1.1g | Nothing to choose between | Three variants from one unchanged brief |
| Choosing without a same-size comparison sheet | M1.1e, M1.1f (the generating agent could not render sheets) | Choices made on separately viewed images | The reviewing agent builds the sheets before any choice |
| Reviewing a bust at 144 px and a "dialogue" size of 256 px | All three | 144 px matched only the largest viewports; 256 px has no basis in the app | Review at 160, 128 and 96 px of waist-up height |
| Following a skill written for SVG as the main guide for painting | All three | The skill's description says it is not for raster painting | Use its review discipline; treat its drawing rules as findings |
