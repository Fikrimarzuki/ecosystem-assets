# M1.2E0 · Boy B neutral and blink-edit masks

**Ready for owner mask review.** Both open eyes, their painted upper lids, catchlights and the two small peach creases fit within separate native-canvas masks. The anatomical left eye is on the viewer’s right and sits higher. The neutral retains Boy B’s head tilt, grin, brush texture and foot placement. [Native face and enlarged eye boundaries](review/native-boundaries.png) · [132 px comparison](review/landscape-dialogue.png)

## Registered inputs for a future edit

| File | Use |
| --- | --- |
| [Registered neutral](neutral/registered.png) | Straight-alpha, 1010 × 1557 RGBA neutral. Start each edit from a fresh copy. |
| [Anatomical left mask](masks/left.png) | Higher eye on viewer’s right, shown in teal. |
| [Anatomical right mask](masks/right.png) | Lower eye on viewer’s left, shown in plum. |
| [Combined mask](masks/combined.png) | Pixelwise maximum of the two disjoint 8-bit grayscale masks. |
| [Registration and source hashes](evidence/registration.json) | Source path and digest, coordinate convention, per-eye contours and probes, landmark estimates, matte counts and display transforms. |

Use the full canvas for the neutral and every mask. The source-to-neutral and source-to-mask transforms are identity. Mask weights range from 0 (preserve) to 255 (replace RGB). Retain neutral alpha for any future facial edit. Colour overlays occur only in the review sheets.

## Registration and boundary review

Coordinates start at the upper left and increase rightward and downward. Rectangles below exclude their right and bottom endpoints. The 50%-alpha standing box is **[172, 31, 819, 1505)**, or 647 × 1474 px. The last sole row is y=1504, with a bottom-centre registration anchor at the pixel edge (495.5, 1505). The visual head envelope, including ears and crown, is approximately [172, 31, 819, 619). Native coordinates take precedence over approximate facial landmarks.

| Eye | Catchlight centre (x, y) | Nonzero mask bounds | Full / feather pixels |
| --- | --- | --- | ---: |
| Anatomical left | 615.15, 417.09 | [591, 364, 693, 479) | 7,584 / 1,302 |
| Anatomical right | 457.19, 436.38 | [378, 384, 490, 504) | 8,357 / 1,293 |

The catchlights give a repeatable alignment reference. Their line rises 19.29 native pixels from viewer left to right, an angle of **−6.96°** in image coordinates. This describes a pair of landmarks rather than a proposed closed-lid stroke. Each upper lid, iris and sclera was isolated in its own search contour. Horizontal spans preserve the internal shaded eye white. A separate traced area includes the visible crease above each lid. The solid rim extends up to one pixel, followed by a short feather reaching zero five pixels from the detected paint. Outside the core, only light skin qualifies for expansion. The warm tapered tip of the anatomical right lash is included at full weight.

At native size the tightest contacts are the right-eye crease beneath the fringe and the cheek paint below both eyes. The diagnostic outlines follow the visible lashes and lower whites. The cheek colour meets the feather at the lower contour. Region and pigment checks returned zero overlap with the protected nose, mouth, sampled brow, fringe and cheek regions, including 6,393 tested blush pixels. The masks preserve the hair silhouette. Some warm fringe shadow and crease colour meet above the anatomical right eye, so a future edit needs a native-size seam check there. The source contains enough local detail to attempt a localized closed-eye still; the skin hidden by the open eyes must be supplied during that later edit.

## Neutral integrity

The canonical file is [M1.2D0 Boy B](../m1.2d0-first-child-shape-first-gouache/originals/B.png), SHA-256 `d3f26d290ff9f66efbc316344b8f5f10b90428cd1eeaf5bf779899c36ac2a580`. The hash matched D0 provenance and D3 selection before preparation and after verification. All twelve registry-pinned source, fallback and reference hashes passed. [D0 provenance](../m1.2d0-first-child-shape-first-gouache/provenance.json) · [D3 registry](../m1.2d3-family-visual-checkpoint/selection.json)

The transparent neutral uses D3’s existing sky-colour key at native resolution. Compute RGB distance from (163, 210, 235), map distances 14 through 48 linearly to alpha 0 through 1, and remove the sky contribution from fractional-alpha RGB before quantizing to 8 bits. Fully clear samples retain the original hidden RGB. This preserves the existing family review appearance, including its fine antialiased hair edges.

| Reopened neutral check | Result |
| --- | ---: |
| Full canvas compared to an independently decoded D3-key reconstruction | 1,572,570 pixels, 0 differences |
| Fully opaque pixels / changed RGB among them | 573,664 / 0 |
| Transparent sky / fractional-alpha pixels | 994,486 / 4,420 |
| Fractional pixels with intentionally adjusted RGB | 4,387 |
| Largest per-channel difference after blending fractional edges over the nominal sky colour | 15 of 255 |
| Differing source-to-neutral RGBA pixels inside the combined mask | 0 of 18,536 |
| Mask overlap or union errors | 0 |

Transparency removes the blue ground. Exact RGB retention applies to the fully opaque character, including both eye-edit regions. The edge comparison uses a uniform sampled sky; the original blue varies slightly. The source remains the authority for all original RGB values. On cream, charcoal and the bedroom plate the hair tufts, hood lining, cuffs, badge and shoes remain legible. [Independent decoded checks](evidence/verification.json)

## Gameplay review

[Desktop · 206 px](review/desktop.png) · [Phone portrait · 176 px](review/phone-portrait.png) · [Landscape with dialogue · 132 px](review/landscape-dialogue.png)

Each sheet has cream, charcoal and bedroom rows. Columns show the independently keyed canonical original, reopened neutral, left overlay, right overlay and combined overlay. The original blue-ground face is also shown on the native sheet. All five columns use the D3 standing crop and a common sole line. The overlays are applied before a shared resize. At each size, original and registered display sprites match exactly in RGBA; the registered bedroom crop matches the previously saved D3 bedroom pixels exactly in RGB.

At **132 px**, the two projected catchlights remain about **14.2 px apart horizontally and 1.7 px apart vertically**. Each overlay lands on its own iris. Their mask envelopes are approximately 9–10 px wide at this scale. There is room for a visible open-to-closed change; fine crease details alone are unlikely to carry it. The darkest eye paint, cheek contact and the repaired skin will determine how convincing a future still looks. [Scaled alignment measurements](evidence/display-checks.json)

## Handoff and inventory

After owner review, the smallest next milestone is **one localized closed-eye still** using this neutral and combined boundary. Review the two eyelid arcs separately against the original inclination. Check the fringe-side crease, lower blush contacts and outside-mask RGBA equality, then assess the complete figure at 132 px. Timing and playback can wait until the still reads cleanly.

The new files are this README, [packet checksums](SHA256SUMS), the neutral and three masks listed above, the four review PNGs, and five evidence files: [preparation routine](evidence/prepare.cjs), [review routine](evidence/review.cjs), [registration](evidence/registration.json), [display checks](evidence/display-checks.json) and [independent verification](evidence/verification.json). The boundary method adapts the [Mom B0 mask preparation](../m1.1i-b-facial-animation/b0/README.md) and the [Mom B1 localized-edit checks](../m1.1i-b-facial-animation/b1/README.md).

Run `shasum -a 256 -c SHA256SUMS` in this directory to check the saved packet. The sole new Git status entry in ecosystem-assets is this experiment. The earlier untracked experiments remain present. ecosystem-skills and app-momee stayed clean. E0 used zero image-generation calls and stops at mask review.
