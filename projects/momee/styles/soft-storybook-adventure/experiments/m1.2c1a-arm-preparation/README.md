# Momee M1.2C1a · Independent arm artwork

**Mom’s anatomical left arm (viewer’s right) supports a small outward release. The raised-hand study needs a different palm and bent-sleeve artwork before a wave test.** Both poses are static composites from the extracted pieces. The neutral reproduces Candidate B’s verified B0 paint exactly.

Start with the four native crops, then compare the gesture with the opposite resting arm at the smallest standing size. [Native comparison](review/native-arm.png) · [191 px](review/standing-191.png) · [255 px](review/standing-255.png) · [299 px](review/standing-299.png) · [Joint details and exposed body](review/seams.png)

## Arm choice and construction

Both hands have a visible thumb, grouped fingers and a distinct cuff. Both shoulder caps merge into the blouse, both elbows sit inside continuous painted sleeves, and both shoulders cover rear hair. Mom’s right sleeve has a larger hanging fold and 38,795 visible B0 pixels. Her left has 33,834, a clear outer shoulder against the rear lock and a compact cuff that turns into clear space as the arm lifts. That made the left side the smaller reconstruction. The resting palm is edge-on on both sides. [Original and B0 ownership](../m1.2b0-full-body-layer-preparation/review/ownership-and-pivots.png)

Three moving pieces retain the original paint. The cuff travels with the forearm. A fourth, stationary-at-rest tile holds 823 source pixels of contact shadow between sleeve, shirt and hip. Assigning that shadow to the rotating forearm produced a pointed flap when the arm left the body. The two separated studies omit the contact tile. Intermediate contact shading remains an open artwork question.

| Piece | Native top left | Extent | File |
|---|---|---|---|
| Upper sleeve | 628, 546 | 94 × 207 | [Upper sleeve](components/upper-sleeve.png) |
| Forearm and cuff | 631, 731 | 138 × 246 | [Forearm and cuff](components/forearm-cuff.png) |
| Resting hand | 697, 965 | 69 × 138 | [Hand](components/resting-hand.png) |
| Neutral contact shadow | 621, 752 | 27 × 127 | [Contact shadow](components/neutral-contact-shadow.png) |

The stationary body reuses B0. Use the four visible tile alpha footprints to remove their original samples from the fixed artwork. Draw the B0 blouse over the upper sleeve, then the wrist, hand and cuff. The readback script implements the exact order from the exported PNGs. The body and blouse records in the coordinate file are derived references. [Coordinates, bounding boxes, pivots and draw order](evidence/measurements.json) · [Independent reassembly](evidence/verify.cjs)

## Hidden paint and pivots

Coordinates are native pixel centres on the 1024 × 1576 neutral canvas, measured from the top left. The B0 shoulder estimate moved 5 px down to (658, 563) under the coral shoulder. The elbow moved 10 px inboard and 3 px up to (679, 752), near the centre of the sleeve at the cut. The wrist remains at (727, 968). These are working centres for the two tested orientations.

| Area | Concealed artwork and its limit |
|---|---|
| Shoulder / torso | The 41 × 61 px cap carries existing shoulder cloth under the fixed blouse. Adjacent coral paint extends the side of the shirt behind the sleeve. The coverage supports the slight release. A higher shoulder needs a posed underarm fold. [Cap](hidden/shoulder-cap.png) · [Blouse side](hidden/blouse-side.png) |
| Rear hair / hip | The exposed rear lock continues the adjacent russet paint into the former sleeve footprint. A narrow strip finishes the cream hip edge at contact. The inferred lock tip is rounder and quieter than the visible outer waves. Fine edge roughness remains near the hip at native size. [Rear lock](hidden/rear-lock.png) · [Hip edge](hidden/hip-edge.png) |
| Elbow | A curved cut follows the sleeve across the joint. A rounded region of the original distal sleeve extends beneath the forearm on the upper piece. Its 93 × 68 px bounds provide overlap for the small bend. The steep bend exposes the change in fold direction. [Elbow underlap](hidden/elbow-underlap.png) |
| Forearm / wrist | The cuff remains intact. A tapered 49 × 31 px patch samples the adjacent painted wrist and extends the hand inside the cuff. Larger wrist turns or an exposed forearm need additional paint. [Wrist extension](hidden/wrist-under-cuff.png) |

## Static articulation review

Angles below are relative to the parent segment, in shoulder, elbow and wrist order. Negative angles rotate counterclockwise on the image. Premultiplied bilinear sampling was applied once per assembled moving piece. The upper arm, forearm and hand maintain their lengths.

| Pose | Angles | Observed result |
|---|---|---|
| Neutral | 0°, 0°, 0° | The original and the reconstruction have the same painted texture, silhouette and joint edges at native size. |
| Small release | −7°, −14°, 0° | The shoulder stays attached, the cuff meets the wrist, and the curved fingers read as relaxed. The opening beside the waist is legible at all three heights. A subtle change in the sleeve’s vertical painted shadow is visible in the native elbow detail. Suitable for owner review as a small pose. |
| Raised-hand stress test | −26°, −105°, +8° | The arm reaches shoulder level. The hanging sleeve’s highlight rotates sharply across the elbow, leaving a short dark crease. The lifted cuff has a small notch on the thumb side. The resting fingers point sideways and read as an offering or indicating gesture. At 191 px the direction of the arm is clear, but the hand silhouette cannot communicate an open greeting. |

Cream makes the elbow and cuff contour easiest to see. Charcoal reveals the thin wrist edge and the shape of the opening at the waist. The shoulder and hand remain distinct against the bedroom furniture at all three sizes. Mom’s face, opposite arm, body proportions and planted feet stay registered throughout the static comparisons. [Native joints](review/seams.png) · [Standing comparison](review/standing-299.png)

## Verification and provenance

- The independent readback reopened the ten exported artwork tiles, B0 layers and saved neutral. All 624,530 original visible pixels have exactly one owner. There are zero missing or duplicated original pixels, zero changed RGBA pixels across the full canvas, and zero samples of new paint visible at rest. The six hidden tiles contain 25,428 nontransparent samples across 17,768 unique positions. The solid black difference image indicates equality across all four channels. [Neutral](neutral.png) · [Difference](review/difference.png) · [Independent measurements](evidence/readback.json)
- Both posed composites have zero pixel changes left of x=605, above y=420 or below y=1110. This covers the face, opposite arm and both shoes. The rendered figure clears the right canvas edge in each case. [Static checks](evidence/static-checks.json)
- Candidate B is the M1.2A selected 1024 × 1576 image with SHA-256 beginning `003dd482`. The transparent authority is the B0 composite beginning `efc169af`. The saved neutral has a different PNG encoding from B0. Their decoded RGBA values match exactly. The full selected-source, B0, output and bedroom hashes are in the readback. C0 supplied the standing sizes and floor reference. [Source history](../m1.2a-full-body-mom/provenance.json) · [B0 layer provenance](../m1.2b0-full-body-layer-preparation/evidence/verification.json) · [C0 reference](../m1.2c0-full-body-motion-prototype/verification.md)
- C1a used zero image-generation calls. All repairs use local source pixels with deterministic masks and sampling. Existing pngjs and sharp decoded and rendered the artwork. The Momee character-art and stylized-game-art review criteria informed inspection. The Phaser 4 skills registry was consulted for scope. [Preparation code](evidence/prepare.cjs) · [Static review rendering](evidence/review.cjs)
- Before preparation, all 59 entries across the A, B0 and C0 checksum manifests passed. The final check covered all 101 entries across A, B0, B1a, B1b and C0. The assets repository had nine existing untracked experiment directories. C1a adds one. The skills and application working trees were clean at both checks.
- The checksum manifest lists every created file except itself. From this directory, run `shasum -a 256 -c SHA256SUMS` and `node evidence/verify.cjs` for read-only verification. [Exact file inventory and SHA-256 values](SHA256SUMS)

## Owner decision for M1.2C1b

Review the small release as the first usable arm pose. For a greeting, commission one outward-facing open palm with a matching wrist entry and one bent-elbow sleeve drawing with a compression fold and an adjusted cuff. Review the contact shadow and exposed lock in a single static raised pose at 191 px before authorizing a motion test.
