# M1.2E5 · Boy B small-open mouth

**Ready for owner visual review.** At 132 px the resting smile reads as a fine stroke, the new mouth as a shallow coral opening, and the broad grin as a wider, brighter shape. The difference holds on cream, charcoal and the Momee bedroom. The small opening gives Boy a relaxed, friendly expression suitable for testing an ordinary syllable. The closest pair is resting and small-open. At this size their distinction comes mainly from the depth of the paint. [132 px comparison](review/gameplay-132.png)

## Artwork and provenance

The open-eye candidate starts from the approved E3 resting smile. The original D0 Boy B and E0 registered grin remain the character and pigment references. A strip of E3 skin sampled 17 native pixels lower supplies grain where the resting stroke extends past the new corners. Local colour correction matches that strip to the intact skin above and below each column. The opening uses Boy’s own terracotta cavity and coral interior paint from E0. The contour is antialiased at 4× and softened before compositing. The shading and slightly raised corners carry the expression without a separate tooth, tongue shape or outline. All painting used deterministic local compositing with **zero image-generation or model-edit calls**. The E3 mask was sufficient. Its original grayscale values constrain the entire edit. [Composition recipe](evidence/compose.cjs) · [Source hashes](evidence/verification.json)

The E3 centreline at x = 550 spans y = 540–546, so the design pivot is (550, 543). Using the same pigment threshold for each face, the three centre-column depths are 7, 24 and 49 native pixels. The new painted span has a horizontal midpoint of 549.5 and a centre-column midpoint of 543.5. This places its measured centre within half a native pixel on each axis of the resting reference. The original grin opens farther toward the chin. All three share the E0 canvas, crop and sole anchor. [Native faces](review/native.png)

## Visual and pixel checks

At 2× native, the coral warms toward the rounded lower edge. The former grin interior blends into the chin, and the peach grain continues at both corners. No rectangular patch or abrupt skin seam is visible. At 206 and 176 px the curve and colour are both legible. At 132 px, 61 rendered pixels differ between resting and small-open, including 10 with a channel change of at least 40 levels. Small-open and broad grin differ at 111 pixels, including 26 at that threshold. All three grounds gave the same counts. [Mouth and cheek inspection](review/mouth-seams-2x.png)

| Registered verification | Result |
|---|---:|
| Full-canvas pixels compared | 1,572,570 |
| Small-open changes from E3 resting / E0 broad grin | 1,842 / 6,834 |
| Changed pixels outside original mouth support | 0 |
| Changed alpha samples | 0 |
| Maximum channel step across the E3 mask rim, resting / small-open | 4 / 4 |
| Pixels shared by eye and mouth masks | 0 |
| Differences between the two E5 eye states | 17,850, exactly the approved E1 eye changes |

The 1010 × 1557 candidates preserve the standing crop from (172, 31) through (819, 1505), right and bottom exclusive, with sole anchor (495.5, 1505). The compatibility still uses the finished E1 eye pixels directly on the small-open candidate. It preserves identical mouth RGB with either eye state. A full comparison with E1 also found zero changes outside the mouth region. The canonical Boy B hash and the D3, E0, E1, E2, E3, E4 and Mom B1b inventories passed. [Blink comparison](review/blink-compatibility.png)

## Exact file inventory

| Path | Contents |
|---|---|
| [registered-small-open.png](registered-small-open.png) | Registered open-eye candidate |
| [registered-blink-small-open.png](registered-blink-small-open.png) | Same mouth with approved closed eyes |
| [review/native.png](review/native.png) | Three native face crops |
| [review/mouth-seams-2x.png](review/mouth-seams-2x.png) | Both mouth corners, former grin interior and original mask rim at 2× |
| [review/blink-compatibility.png](review/blink-compatibility.png) | Open and closed eye stills side by side |
| [review/gameplay-206.png](review/gameplay-206.png) | Three expressions and backgrounds at desktop height |
| [review/gameplay-176.png](review/gameplay-176.png) | Phone portrait height |
| [review/gameplay-132.png](review/gameplay-132.png) | Smallest standing height |
| [evidence/compose.cjs](evidence/compose.cjs) | Reproducible local paint and composite recipe |
| [evidence/review.cjs](evidence/review.cjs) | Integrity checks and sheet renderer |
| [evidence/verification.json](evidence/verification.json) | Source hashes, output hashes, mask checks, registration and size measurements |
| [SHA256SUMS](SHA256SUMS) | Checksums of every other E5 file |
| [README.md](README.md) | Method, findings and inventory |

Verify this packet with `shasum -a 256 -c SHA256SUMS` in the E5 directory.

**E6 recommendation after owner approval.** Reuse E4’s long utterance at 132 px. Give ordinary beats the small-open shape and one accented beat the broad grin. Compare against the existing two-state recording at the same timing to judge whether the repeated excitement subsides while speech stays legible. Motion remains untested for this new expression.
