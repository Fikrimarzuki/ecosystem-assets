# M1.2E1 · Boy B closed eyes

**One still expression is ready for owner visual review.** At 132 px the open eyes give way to two short brown strokes. Boy’s tilted head, open grin and bright cheeks keep the expression friendly on cream, charcoal and the bedroom background. The lower eyelid on the page has a slightly longer, more inclined stroke. [Smallest gameplay comparison](review/landscape-dialogue.png)

## Artwork and review files

| File | Use |
| --- | --- |
| [closed-eye.png](closed-eye.png) | Full 1010 × 1557 still on Boy B’s original pale blue background. |
| [registered-closed.png](registered-closed.png) | Same expression on the E0 registered RGBA base. Alpha and sole registration match the neutral. |
| [review/native.png](review/native.png) | Original and closed face, one source pixel per sheet pixel. |
| [review/seams-and-difference.png](review/seams-and-difference.png) | Each original eye and closed lid at 2×, including the fringe and cheek contacts. Red marks changed RGB and teal outlines approved mask support. |
| [review/desktop.png](review/desktop.png) | Neutral and closed at 206 px standing height on all three grounds. |
| [review/phone-portrait.png](review/phone-portrait.png) | Same comparisons at 176 px. |
| [review/landscape-dialogue.png](review/landscape-dialogue.png) | Same comparisons at 132 px. Open at 100% for the intended size. |

## Paint and registration

The starting artwork was the [canonical Boy B](../m1.2d0-first-child-shape-first-gouache/originals/B.png) and his [E0 registered neutral](../m1.2e0-boy-neutral-blink-mask/neutral/registered.png). The two E0 anatomical masks were applied independently at their original coordinates. Both outputs use exactly the same RGB edit inside those masks.

The two painted stroke shapes come from Mom’s verified B1a local lid donor. The compositing routine isolated the dark coverage, adapted the two strokes independently and sampled their brown pigment from Boy’s own upper lids. Fine skin texture comes from the intact bridge of Boy’s face. Surrounding skin determines the local colour, including the warm shadow immediately under the fringe. A shallow warm wash follows each lid. Close to the boundary, the colour correction draws on protected paint and is applied only inside the approved weight. Zero generation calls were used. The input originals remain at their recorded paths. [Composition routine](evidence/compose.cjs) · [Provenance, source hashes and placement parameters](evidence/provenance.json)

## Integrity and visible limits

| Check on reopened PNGs | Result |
| --- | ---: |
| Full-canvas pixels compared | 1,572,570 |
| Changed RGB pixels | 17,850 |
| Anatomical left / right | 8,533 / 9,317 |
| Changes outside the combined mask | 0 |
| Alpha changes anywhere | 0 |
| Changes outside the mask relative to the original blue-ground artwork | 0 |
| RGB disagreements between the two exports inside the masks | 0 |

The line through the two dark lid centres rises **6.94°** from viewer left to right. The neutral catchlight reference rises **6.96°**. The dark stroke centres are at (435.30, 458.06) and (641.60, 432.96). Both lids sit inside their respective original eye openings. All 2,947 tested bright sclera/highlight samples in the solid mask cores cleared the original brightness threshold.

At native resolution the new skin retains fine grain. The fringe shadow still meets the anatomical right eye area naturally, and the intact brow, nose, cheek shapes and smile anchor the face. The 2× view shows faint intermittent warm traces near the former lower eye rims. Seven darker samples identified in those bands have zero approved mask weight and match the original exactly. They are the main point for owner inspection. I saw no hard rectangular patch, and the traces did not resolve as extra eyelids in the 132 px views. The 95th-percentile RGB step across the outer mask boundary was 30 levels for each eye, compared with 61 and 54 in the neutral.

At 132 px, 282 sprite pixels change after filtering, including 110 with a difference of at least 40 levels in one colour channel. The disappearance of the large eye whites and the two gentle lid strokes distinguish the closed state on all three backgrounds. The still reads as relaxed; perceived blink speed and the return to neutral require playback review.

## Verification and next decision

The canonical PNG matched its D3 SHA-256, `d3f26d290ff9f66efbc316344b8f5f10b90428cd1eeaf5bf779899c36ac2a580`. The registered neutral, three masks and B1a donor matched their recorded packet digests. The complete E0 packet passed checksum verification before and after compositing. [Review and verification routine](evidence/review.cjs) · [Pixel and alignment results](evidence/verification.json) · [E1 packet checksums](SHA256SUMS)

The tables and links above cover every created file, including this README. From this directory, run `shasum -a 256 -c SHA256SUMS` to check the saved packet. The only addition to the preflight Git status is this E1 directory in ecosystem-assets. Earlier untracked experiments remain present. ecosystem-skills and app-momee remained clean.

**After owner approval**, the smallest next milestone is an isolated neutral → closed → neutral playback test from these two registered RGBA files. Use one fixed sole anchor and one closure, then inspect the fringe, cheeks, reopening and smallest-size readability before combining other motions. E1 stops at the still.
