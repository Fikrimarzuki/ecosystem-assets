# M1.2G0 · Dad B facial registration

**Ready for owner mask review.** The two eye regions can support a localized static closure test. At 191 px the viewer-left eye already reads as partly closed. Its sloping lid and broad, shallow opening are important to Dad’s attentive expression. The viewer-right eye needs its own shorter contour. [Native face and masks](review/native-face-masks.png) · [Enlarged boundaries](review/boundaries-2x.png) · [191 px on three backgrounds](review/gameplay-191.png)

## Source and placement

D3 selects D2’s refined Dad B. The canonical SHA-256 is `7e3b67840702e6fad17e70a5d56c18da90105b284464d2d07066e19589d0b661`. The registered neutral retains the 1010 × 1557 native canvas. Its painted face, smile, clothing, shoes and pose remain in their original positions. [Canonical artwork](../m1.2d2-dad-shape-first-gouache/originals/B.png) · [Registered neutral](neutral/registered.png) · [Original and registered at native resolution](review/original-and-registered.png)

Coordinates use native pixels from the upper left, with x increasing right and y down. Rectangles give left, top, right exclusive and bottom exclusive. Centers are pixel indices. The sole is a pixel-edge anchor.

| Landmark | Native coordinate or rectangle |
| --- | --- |
| Visible bounds at any nonzero alpha | (248, 36)–(755, 1510) |
| D3 standing crop at alpha ≥128 | (248, 37)–(755, 1509), 507 × 1472 |
| Sole, bottom center of standing crop | (501.5, 1509), final standing row 1508 |
| Head including hair and ears, estimated | (306, 37)–(665, 411) |
| Exposed facial oval, estimated | (417, 147)–(628, 411) |
| Near eye, anatomical right, viewer-left | Paint (454, 277)–(516, 313), center (484.5, 294.5), catchlight centroid (495.96, 291.42) |
| Far eye, anatomical left, viewer-right | Paint (574, 253)–(620, 291), center (596.5, 271.5), catchlight centroid (592.10, 270.90) |
| Smile | Coral paint (516, 348)–(584, 365), center (549.5, 356) |

The eye-center line rises 23 native pixels over 112 toward viewer-right, an image-plane angle of −11.60°. Dad bows his head slightly and turns toward viewer-right. The near eye spans 62 × 36 native pixels including lid paint. The far eye spans 46 × 38. The dark upper lid covers part of the near iris and a thin strip of shadow follows the lid above the pale sclera. At 191 px those pigment boxes occupy approximately 8.1 × 4.7 and 6.0 × 4.9 display pixels. The short vertical span makes the broad near eye read as half-closed. Both irises are visible at native size. The head turn compresses the far eye horizontally. Temple hair approaches that eye but does not cover it. The warm crease above each eye remains separately visible.

The neutral stands at 103 × 299, 88 × 255 and 66 × 191 px. To map a native point into the sprite, subtract (248, 37), multiply x by display width / 507 and y by display height / 1472. Align the bottom center to the ground. The portrait uses the established Dad 388 px and Mom 368 px heights on one baseline. Each figure’s rendered rectangle matched its D3 portrait pixel for pixel. [299 px](review/gameplay-299.png) · [255 px](review/gameplay-255.png) · [Adult portrait](review/adult-portrait.png)

## Editing boundaries

Each full-canvas grayscale PNG encodes permission from 0 to 255. The individual eye paths follow the painted upper lids, exposed sclera and lower iris boundaries. The combined image takes the per-pixel maximum. The mouth contour follows the rising smile and reserves a small pocket beneath its center for a future opening. The nose tip, chin accent and broad cheek washes lie outside. Exact vector contours, edge sampling and coordinates are recorded with the registration. [Registration data](evidence/registration.json)

| Mask | Outer bounds, any nonzero permission | Supported pixels |
| --- | --- | ---: |
| Anatomical right eye | (450, 272)–(519, 316) | 2,263 |
| Anatomical left eye | (569, 248)–(624, 295) | 1,932 |
| Both eyes | (450, 248)–(624, 316), two disconnected regions | 4,195 |
| Mouth | (511, 342)–(589, 374) | 1,516 |

All 1,385 near-eye, 1,082 far-eye and 226 smile pigment samples measured in the documented windows have full mask coverage. Individual eye supports have zero overlap. Eyes and mouth have zero overlap. All support lies on fully opaque source paint. Sampled brow, sideburn, temple, cheek, nose and chin regions have zero mask hits. Soft paint transitions have no single anatomical pixel boundary, so the enlarged overlay is part of the review.

## Pixel integrity and contract

The canonical painting has an opaque blue sky. Registration uses D3’s sky-distance matte, with key RGB (171, 220, 248). It clears 1,086,703 pixels and gives 2,874 edge pixels fractional alpha. Their RGB is compensated for the original sky. All 482,993 fully opaque pixels retain their original RGB, and fully transparent pixels retain their original hidden RGB. The derived alpha and visible RGB match D3’s reference processing throughout. Native editable facial RGBA differences are zero. Cream, charcoal and bedroom neutral comparisons at all three sizes each returned zero differing pixels. The six upstream checksum lists passed for all 99 entries. [Verification data](evidence/verification.json)

The provisional adapter type-checks against F0 and exposes only `open/resting`, Dad’s original gentle smile and lowered gaze. Its asset paths resolve from G0. It supplies the combined eye support to F0 and exports both anatomical masks and registration metadata for artwork preparation. F0 frame resolution correctly rejects all five unavailable combinations. The same placement function preserves the sole at every review height. [Dad B adapter](dad.ts)

## Next owner decision

After mask approval, test one static closed-eye painting on this neutral. Use the near eye’s long, shallow lid and the far eye’s shorter, steeper lid as separate guides. Inspect the lower sclera for pale remnants and the far outer corner for contact with temple hair. Compare against the neutral at native and 191 px before considering playback. A forward-looking pose would require a separate expression decision.

## Exact file inventory

| Files | Purpose |
| --- | --- |
| `neutral/registered.png` | Full-canvas transparent neutral |
| `masks/right.png`, `masks/left.png`, `masks/eyes.png`, `masks/mouth.png` | Individual eyes, combined eyes and mouth |
| `dad.ts` | Provisional F0 adapter and supported-state map |
| `evidence/registration.json`, `evidence/verification.json` | Landmarks, full mask contours, measurements, source hashes and test results |
| `evidence/prepare.cjs`, `evidence/review.cjs`, `evidence/verify.mjs` | Reproducible neutral, masks, sheets and checks using existing workspace dependencies |
| `review/original-and-registered.png`, `review/native-face-masks.png`, `review/boundaries-2x.png` | Native alignment, individual overlays and enlarged boundaries |
| `review/gameplay-299.png`, `review/gameplay-255.png`, `review/gameplay-191.png` | Actual standing heights on all three backgrounds |
| `review/adult-portrait.png` | Dad and Mom at the D3 portrait heights |
| `README.md`, `SHA256SUMS` | Review findings, file inventory and packet digests |

Run `shasum -a 256 -c SHA256SUMS` from this directory for a read-only packet check. To reproduce the derived files, run the prepare, review and verification scripts in that order with Node.
