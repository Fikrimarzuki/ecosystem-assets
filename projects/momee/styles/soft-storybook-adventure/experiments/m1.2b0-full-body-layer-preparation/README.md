# Momee M1.2B0 · Full-body Mom layer preparation

**Candidate B’s neutral preparation passed.** Twelve cropped paint layers reassemble to the transparent full-body artwork with zero differing RGBA samples. An independent decoder confirmed that every visible pixel has exactly one owner. The first suitable movement is a subtle, planted whole-figure breath. Independent limb motion still needs hidden artwork.

[Transparent derivative](transparent.png) · [Reassembled neutral](composite.png) · [Layer files](layers/) · [Ownership and proposed pivots](review/ownership-and-pivots.png)

## Source and background removal

The source is the owner-selected 1024 × 1576 Candidate B, SHA-256 `003dd4820d9842cf751013626133706cd1916123d9af999e4c9d0e1b82af45d0`. The complete M1.2A checksum list passed. The extra 40 rows of blue below the original generation are part of this selected canvas. H2-02 original, B0 neutral, the three B1 candidates and their masks also matched the recorded hashes. The B0 layer preparation and the M1.1i-C prototype supplied the registered neutral and the whole-portrait breathing precedent. [M1.2A provenance](../m1.2a-full-body-mom/provenance.json) · [Verified input and output records](evidence/verification.json)

The existing app-momee keyer sampled the blue ground at RGB (166, 207, 228). Its border flood and three-pixel edge unmix used tolerance 24 and maximum residual 48. Speck removal was disabled to preserve dry brushwork. The border flood left two enclosed blue slivers between thumbs and fingers. Overlapping local crops opened those slivers to the same keyer and refined 391 pixels. The final derivative retains 14,698 partially transparent samples. All 609,832 opaque pixels preserve their source RGB. A separate check found zero fully removed warm pixels under the stated red-minus-blue threshold.

On cream, charcoal and the bedroom plate the long waves have continuous edges, the two resting hands read separately from the trousers, and each sneaker keeps its sole. Tiny cool flecks remain at native scale around the dry hair and viewer-right finger gap. Nine pixels with alpha of at least 128 meet the diagnostic threshold of blue exceeding red by 22. At 299, 255 and 191 px the brush silhouette and hand gaps hold without a conspicuous blue outline. Fine laces and finger marks recede at the smallest size. [Three backgrounds](review/backgrounds.png) · [Enlarged edges](review/edge-detail.png) · [Actual standing sizes](review/gameplay.png)

## Neutral reconstruction

| Saved-PNG check | Result |
| --- | ---: |
| Canvas positions compared, including fully transparent pixels | 1,613,824 |
| Visible positions with exactly one owner | 624,530 |
| Missing, extra or multiply owned positions | 0 / 0 / 0 |
| Differing R, G, B, alpha samples | 0 / 0 / 0 / 0 |
| Maximum absolute channel error | 0 |

Each patch retains the derivative’s straight-alpha pixels and native integer coordinates. The routine follows the existing face registration, estimates garment boundaries from visible contours, and adjusts the cut along local paint changes. Hair stays together. Head and neck share a layer, as do each sleeve and cuff. The waistband, two hands, two trouser panels and two shoes have distinct ownership. Neither elbow nor knee has a painted internal joint. Those soft boundaries are editorial cuts. At rest the gouache grain runs continuously across every cut, including collar, cuffs, fly and hems. The transparent derivative and saved composite also have identical encoded PNG hashes.

[Black difference image, maximum RGBA difference per pixel](review/difference.png) · [Independent check](evidence/independent-check.json) · [Layer classifications and concealed artwork](movement-feasibility.md)

## Facial reuse

B’s face was placed from the 1122 × 1402 H2-02 canvas at **684 × 855**, offset **(170, 55)**. A local search of the mapped neutral found best integer offsets of (0, 0) for both eyes, nose and mouth and (0, −1) for the visible brow. The mean channel difference across those regions was 4.5–6.9 levels on a 0–255 scale. The geometrical fit is close enough to transfer the expression shapes; the skin and edges still need local matching.

The review sheet compares B neutral, the mapped B1 paint blended through the corresponding B0 mask, and the change from B0 neutral to B1 added onto B. Only diagnostic crops were rendered. The neutral layers, derivative and composite all contain B’s original open eyes and smile.

- **Blink.** Direct donor paint gives two correctly seated eyelids. At native detail there is a faint arc above the viewer-right lid and a smoother skin patch. Adding the donor change produces clear rings from the old irises and highlights. This method clipped one or more channels in 4,005 blink pixels.
- **Small-open mouth.** The direct transfer sits centrally and reads as a shallow opening. The donor skin looks smoother around the former smile tips. Adding the donor change leaves a light rim at the corners.
- **Wide-open mouth.** The direct opening preserves the rounded silhouette and tongue placement. The additive version retains a competing smile line across the mouth. The two additive mouth trials clipped 239 and 231 pixels respectively.

Across the soft mask edge, the direct trial reduced measured fine luminance variation for all three expressions. For the wide mouth, local variation fell from 2.34 to 1.24 levels RMS. These paired samples include pigment transitions as well as skin texture. The visible marks and texture difference are the reasons to withhold a seamless-transfer verdict. [Facial overlays and diagnostic trials](review/facial-reuse.png) · [Mapping, texture and clipping measurements](evidence/facial-reuse.json)

## Owner review and next decision

**Recommend M1.2B1 begin with a localized blink integration using the existing B1 lid paint.** Match surrounding skin colour and grain, then inspect the old iris contour at full resolution and the eyelids at 191 px standing height. If the blink blends, use the same approach for the two mouth shapes. Request new localized expression paint only if the existing donor cannot be integrated cleanly. The whole-figure breath can use the verified neutral. Waving, walking and independent joint work require the concealed surfaces described in the movement assessment.

All B0 outputs are in this experiment. Git status gained this directory in ecosystem-assets. The six earlier untracked experiment directories remain. The ecosystem-skills and app-momee working trees were clean at preflight and final inspection. No image-generation calls were made. [Git status](evidence/git-status.txt) · [File checksums](SHA256SUMS)

The image routines are [derivation and partition](evidence/prepare.mjs), [diagnostic sheets](evidence/review.cjs), and [independent neutral verification](evidence/check.cjs). To verify the saved delivery from this directory, run `shasum -a 256 -c SHA256SUMS` and `node evidence/check.cjs`.
