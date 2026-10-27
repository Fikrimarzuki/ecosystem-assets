# M1.2F2 · Girl B closed eyes

One full-canvas, static closed-eye candidate is ready for owner review. At 132 px both lids read clearly on cream, charcoal and the bedroom painting. The existing smile and high brows keep her expression relaxed. [Registered still](registered-closed.png) · [Native face comparison](review/native-face.png) · [132 px review](review/gameplay-132.png)

## Paint and registration

The base is Girl B's approved F1 neutral. Her D1 original matches the D3 selection hash `3b62e4fd53aa34360abca199553c132a5b8b04e813167fdc3d42b6c5a4d0ad61`. Both eye edits use their own native F1 grayscale weights. Following Boy B's E1 method, each lid uses its corresponding B1a painted stroke profile. Girl B supplies the eyelid pigment, local skin tones and fine grain. The bridge sample for grain was restricted to uninterrupted skin after the first enlarged inspection showed a reflected highlight. The final 2× comparison shows continuous skin in its place. Image-generation calls used: zero.

The larger viewer-left lid is longer and more gently inclined than the smaller temple-side lid. Dark-pigment centroids lie at (476.49, 495.61) on viewer-left and (659.32, 472.31) on viewer-right. Their line rises **7.263°**, compared with the F1 neutral eye-center rise of **7.259°**. The registered 1055 × 1491 canvas, 737 × 1289 standing crop and sole anchor (504.5, 1400) match F1.

## Static inspection

At native size the brown strokes close fully, with soft tips and a slight curve. The viewer-right outer lid stays clear of the temple hair. On the 2× view, faint pale flecks remain along the former lower rim immediately above the viewer-left blush. These do not connect into a second eyelid or resolve at 132 px. The eye patches have no visible rectangular edges. The original peach creases, cheek paint and mouth remain recognizable. [Enlarged eyelids, blush, boundaries and differences](review/eyelids-and-boundaries-2x.png)

At 206, 176 and 132 px the head, shoes and body occupy the same position as the open-eyed control. All nine neutral comparison panels match the F1 panels pixel for pixel. At 132 px, 294 displayed pixels change on each background. Of those, 118 change by at least 40 levels in one RGB channel. The relaxed expression is readable as a still. Reopening and possible flicker require playback review.

## Integrity

| Check on decoded PNGs | Result |
| --- | ---: |
| Native pixels compared | 1,573,005 |
| RGB pixels changed | 13,560 |
| Anatomical right / anatomical left | 7,859 / 5,701 |
| Changed pixels outside the approved combined mask | 0 |
| Alpha changes across the full canvas | 0 |
| Changes within the mouth mask | 0 |
| Bright core samples above the sclera/highlight threshold, neutral → closed | 2,268 → 0 |

The complete D1, D3, E1, F0 and F1 checksum lists passed before and after composition. The verifier also checks the B1a lid donor, room painting, output hash, all mask weights against the union, crop, sole and the nine saved review pairs. The exact equality outside the eye masks protects the brows, temple hair, bow, nose, smile and surrounding blush. [Machine-readable results](evidence/verification.json)

## Exact inventory

| File | Purpose |
| --- | --- |
| [registered-closed.png](registered-closed.png) | Full-resolution RGBA expression |
| [review/native-face.png](review/native-face.png) | Open and closed faces at native resolution |
| [review/eyelids-and-boundaries-2x.png](review/eyelids-and-boundaries-2x.png) | Each eye, temple and cheek at 2× with mask contours and changed-pixel overlay |
| [review/gameplay-206.png](review/gameplay-206.png) | Desktop standing height on all three backgrounds |
| [review/gameplay-176.png](review/gameplay-176.png) | Portrait standing height on all three backgrounds |
| [review/gameplay-132.png](review/gameplay-132.png) | Smallest standing height on all three backgrounds |
| [evidence/compose.cjs](evidence/compose.cjs) | Deterministic local compositor |
| [evidence/provenance.json](evidence/provenance.json) | Exact inputs and hashes, per-eye parameters, output hash and generation record |
| [evidence/review.cjs](evidence/review.cjs) | Renders the static review sheets |
| [evidence/verify.cjs](evidence/verify.cjs) | Verifies inputs, decoded pixels and saved review panels |
| [evidence/verification.json](evidence/verification.json) | Recorded measurements and verification results |
| [README.md](README.md) | Visual findings and owner review notes |
| [SHA256SUMS](SHA256SUMS) | Digests of the other twelve files |

Run `shasum -a 256 -c SHA256SUMS` from this directory for a read-only audit. To recheck the decoded PNGs and refresh the recorded results, run `node evidence/verify.cjs` using the existing workspace dependencies.

After owner approval, test a single neutral → closed → neutral blink at the fixed F1 sole anchor. Review at 132 px and slow speed for a clean reopening and any momentary flash above the viewer-left blush.
