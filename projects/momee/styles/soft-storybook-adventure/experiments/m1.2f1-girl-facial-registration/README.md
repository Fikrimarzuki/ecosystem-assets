# M1.2F1 · Girl B facial registration

The selected D1 Girl B is registered for F0 in her existing open-eyed, gently smiling pose. The eye masks follow the two painted eyes independently. The mouth mask reserves room around the original smile. All masks are experimental editing boundaries awaiting owner review.

[Native mask comparison](review/native-face-masks.png) · [Enlarged boundaries](review/boundaries-2x.png) · [132 px gameplay review](review/gameplay-132.png)

## Registration

The D3 registry selects `../m1.2d1-girl-shape-first-gouache/originals/B.png`. Its SHA-256 is `3b62e4fd53aa34360abca199553c132a5b8b04e813167fdc3d42b6c5a4d0ad61`. The neutral derivative retains the 1055 × 1491 canvas. Coordinates below use native pixels from the top left. Right and bottom bounds are exclusive.

| Feature | Geometry |
| --- | --- |
| Standing crop | (136, 111) to (873, 1400), 737 × 1289 |
| Sole anchor | (504.5, 1400), the bottom edge after the last sole row at 1399 |
| Visible facial oval | Approximately (392, 296) to (718, 638), excluding hair, ears and bow |
| Anatomical right eye, viewer-left | Paint box center (475.5, 489.5), catchlight (503.1, 478.2) |
| Anatomical left eye, viewer-right | Paint box center (660, 466), catchlight (650.2, 458.9) |
| Original smile | Pigment bounds (552, 554) to (620, 579), center (585.5, 566) |

Her face and gaze turn slightly toward viewer-right. The viewer-right eye sits 23.5 px higher. In image coordinates the eye-center line rises 7.26° toward viewer-right. The catchlights give a similar 7.48° rise. The center of each paint box describes the eye opening, while the catchlight records the gaze separately.

To map a source position into a standing sprite, subtract (136, 111), then multiply x by rendered width / 737 and y by rendered height / 1289. F0 rounds width to whole pixels. The measured sprites are 118 × 206, 101 × 176 and 75 × 132. Align the bottom center to the ground line. The JSON records the per-axis scales and local sole anchors.

## Masks and visual review

Each grayscale PNG uses the full native canvas. Black protects the source, white permits full coverage, and gray permits partial coverage. The combined eye mask is the pixelwise maximum of the two individual masks. The two eyes have disjoint support, and neither touches the mouth support.

| Mask | Nonzero bounds | Nonzero pixels |
| --- | --- | ---: |
| Anatomical right eye | (420, 443) to (532, 537) | 7,968 |
| Anatomical left eye | (618, 422) to (703, 511) | 5,809 |
| Both eyes | (420, 422) to (703, 537) | 13,777 |
| Mouth | (544, 542) to (629, 592) | 3,029 |

The eye boundaries follow connected eye paint, including attached outer lashes. A narrow soft rim tapers sooner near the blush. The anatomical left eye is smaller and has less clearance near the temple hair. Inspect the outer lash tips, lower eye edges and peach upper-lid creases when placing future paint. The mouth contour follows the inclined smile, with 13 native pixels of clearance below the measured pigment for a modest opening. A larger future expression would need a fresh boundary review.

Across the three standing sizes and backgrounds, the bow, hair silhouette, gaze, cheek color and sole position agree with the selected portrait. At 132 px, each overlay still lands on its own feature. The gameplay sheet tests placement and readability. The enlarged sheet resolves the clearance from blush and temple hair that is too small to judge at 132 px.

## Pixel integrity and F0 compatibility

The canonical RGB painting has a pale-blue background. The derivative uses the D3 sky key (166, 214, 242). Alpha increases linearly from zero to one over RGB distances 14 to 48. Fractional edge colors are corrected for the original sky. Of 1,573,005 pixels, 958,250 become fully transparent and 3,635 become partially transparent. Of the 3,635 fractional edge pixels, 3,613 change RGB. The 611,120 opaque pixels, the stored RGB beneath fully transparent pixels, and every RGBA sample in the face rectangle retain their source values. Reblending fractional edges onto the nominal sky differs from the original by at most 14 channel levels.

Independent D3 reconstruction matched the neutral's visible RGB and full alpha plane. The nine saved neutral gameplay panels also matched independent D3 renders pixel for pixel. The verifier checks both eye centers, both catchlights, the mouth center, mask footprints and the union. Protected pigment and area probes produced zero mask hits across the bow, fringe/brows, temple hair, blush, nose and chin. The boundary sheets supplement those sampled checks.

The provisional adapter type-checks against F0. Its only registered pose is `open/resting`, which resolves to this neutral. F0 rejects the five unavailable eye/mouth combinations. Asset paths resolve from this experiment. The exported combined mask is sufficient for F0's eye channel. Use the two anatomical masks for future local artwork. No timing override is needed at this stage.

## Files

| Path | Contents |
| --- | --- |
| `README.md` | Findings, limitations and inventory |
| `SHA256SUMS` | Digest of every other F1 file |
| `girl.ts` | F0 character configuration and unavailable poses |
| `neutral/registered.png` | Full-canvas registered RGBA neutral |
| `masks/left.png` | Anatomical left eye |
| `masks/right.png` | Anatomical right eye |
| `masks/eyes.png` | Combined eyes |
| `masks/mouth.png` | Candidate smile edit region |
| `evidence/prepare.cjs` | Source verification, matte, landmarks and mask construction |
| `evidence/review.cjs` | Native and gameplay sheet renderer |
| `evidence/verify.mjs` | Independent pixel, registration, contract and upstream checks |
| `evidence/registration.json` | Native geometry, full contours, landmarks, matte counts and scales |
| `evidence/verification.json` | Upstream checksums, protected probes, mask counts and render results |
| `review/original-and-registered.png` | Original on sky and registered neutral on cream at native scale |
| `review/native-face-masks.png` | Neutral, individual eye overlays, union, mouth and all boundaries |
| `review/boundaries-2x.png` | Two-times enlarged original and outlined eye/mouth details |
| `review/gameplay-206.png` | 206 px neutral and overlays on cream, charcoal and bedroom |
| `review/gameplay-176.png` | 176 px on the same three backgrounds |
| `review/gameplay-132.png` | 132 px on the same three backgrounds |

From this directory, run `shasum -a 256 -c SHA256SUMS` to audit the saved experiment. To repeat the technical checks with existing workspace dependencies, run `node evidence/verify.mjs`. The verifier checks the D1, D3, E0, E3 and F0 inventories and writes its result to `evidence/verification.json`.

## Owner review

After mask approval, the smallest next test is one registered, static closed-eye expression. Follow each eye's own corners and tilt, and preserve the peach creases, temple hair and lower blush. Inspect at native size and 132 px before considering a blink timeline.
