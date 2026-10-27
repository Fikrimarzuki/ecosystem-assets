# Momee M1.1i-B0 · H2-02 neutral layers

**1 December 2026 · Verified for the B1 facial-expression test.** Five registered layers reproduce the M1.1i-A transparent derivative exactly. Three single-channel masks define where B1 can replace the two eyes or the smile. The neutral is the only expression in this packet.

## Exact inputs for B1

Paths below are relative to this README. Keep the 1122 × 1402 canvas at 1:1. Every file uses the same top-left origin (0, 0).

| Use | Verified file |
| --- | --- |
| Visual reference for the image editor | [Original H2-02](../../m1.1h-b-distinct-painted-character-generation/originals/H2-02.png) |
| Source of the neutral RGBA pixels | [M1.1i-A transparent derivative](../../m1.1i-a-character-preparation/derived/h2-02-transparent-candidate.png) |
| Registered neutral frame and B1 compositing base | [neutral/composite.png](neutral/composite.png) |
| Closed-eye replacement, both eyes | [masks/blink.png](masks/blink.png) |
| Small-open speaking mouth | [masks/mouth-small.png](masks/mouth-small.png) |
| Wide-open speaking mouth | [masks/mouth-wide.png](masks/mouth-wide.png) |
| Exact layer order, coordinates, anchors, file digests and test results | [verification.json](verification.json) |

B1 should start each expression from a fresh copy of the neutral composite. Align generated paint to the original using unchanged landmarks, then blend RGB through the matching grayscale mask in source coordinates. Keep neutral alpha. Black preserves the base, white fully replaces it and intermediate values weight the aligned patch. The source and derivative have identical RGB inside all three masks. After saving an expression, compare every channel outside the nonzero mask against neutral and inspect the transition at both native and gameplay sizes.

## Neutral layer coordinates

Bounds use (left, top, right, bottom), excluding the right and bottom endpoints. Bounds describe visible content. The PNGs themselves are full canvas with straight alpha. The hard pixel assignment gives each existing antialiased sample, including its original alpha, to exactly one layer.

| Back-to-front paint order | Visible bounds | Visible pixels |
| --- | --- | ---: |
| [Static hair and remaining painted edges](neutral/01-static-hair.png) | 36, 15, 1080, 1172 | 501,800 |
| [Torso, sleeves, neck and visible trousers](neutral/02-torso-neck.png) | 157, 653, 950, 1402 | 448,086 |
| [Head, face, ears, blush, brow and nose](neutral/03-head-face.png) | 300, 206, 819, 664 | 118,363 |
| [Open eyes and immediate paint margins](neutral/04-eyes-open.png) | 389, 393, 757, 500 | 19,153 |
| [Neutral mouth and immediate paint margin](neutral/05-mouth-neutral.png) | 525, 557, 619, 589 | 1,581 |

Front and back hair stay together. Sleeves stay attached to the blouse. Any ambiguous paint at a boundary remains on its visible layer. [Layer inspection](review/layer-ownership.png)

## Edit limits and alignment

| Mask | Nonzero bounds | Full-strength area | Feather area |
| --- | --- | ---: | ---: |
| Blink, viewer-left island | 385, 389, 511, 503 | 9,798 px | Both eyes together, 2,507 px |
| Blink, viewer-right island | 637, 391, 761, 504 | 9,355 px | Included above |
| Small mouth | 521, 552, 623, 595 | 2,460 px | 900 px |
| Wide mouth | 519, 538, 626, 609 | 4,773 px | 1,011 px |

The eye cores follow the lid, iris and cream sclera, including a one-pixel margin around the detected paint. Their bounding-box centres are (447.5, 445.5) and (698.5, 447). The nose, the visible brow and the skin between the eyes remain available for registration. The two mouth cores include the complete neutral stroke and an ellipse centred at (572, 573). Its horizontal and vertical radii are 41 × 17 px for small and 49 × 31 px for wide. This extra skin gives each opening room while preserving the chin and cheek paint.

The masks have 8-bit grayscale weights. At distances up to four source pixels outside each core, the outward feather uses rounded weights of 255 × (1 − distance / 5) and clips to opaque light face skin. The blink islands stay separate. The masks add no blur to the source. Use the inner end of the visible brow near (668, 332), nose mark near (578, 517) and lower chin near (567, 663) as unchanged reference landmarks. Each point is an approximate visual anchor. The native raster origin is exact. [Enlarged mask boundaries](review/mask-detail.png)

## Verification and visual inspection

| Measurement | Result |
| --- | ---: |
| Canvas pixels compared, including fully transparent pixels | 1,573,044 |
| Visible source pixels with exactly one layer owner | 1,088,983 |
| Missing visible pixels / duplicated visible pixels | 0 / 0 |
| Pixels differing from the A derivative / largest absolute channel difference | 0 / 0 |
| Differing R, G, B and alpha samples in independent Pillow recomposition | 0, 0, 0, 0 |
| Partially transparent source pixels preserved | 11,590 |

Both the straight-alpha source-over verifier and Pillow independently reassembled the reopened layer PNGs. The shared decoded RGBA SHA-256 is `46923abd5cbb39e95eeff92eec8a9e93dc02ff7a5c025f4198a8827d9f7d94d1`. The [difference visualization](neutral/difference.png) stores the largest absolute RGBA difference at every pixel. It is black throughout.

**Observed.** On light and dark grounds the hair outline and shirt edge match the A derivative. At 200% the open lids, eye whites, cheek texture and smile join the same skin strokes in both images. At 160, 128 and 96 px the neutral pairs have the same expression and silhouette. The small dark-background speckle documented in M1.1i-A remains part of the source edge. The mask overlay shows room around both mouth shapes and two separate eye regions that follow the paint clear of the adjacent hair. [Light and dark](review/light-dark.png) · [Enlarged face](review/face-detail.png) · [Gameplay sizes](review/gameplay.png)

**Readiness limit.** Lifting an eye or the mouth exposes a hole. Each future replacement must supply the skin revealed by the new expression. The fringe hides forehead and one brow, the chin hides neck, and the blouse hides hair and shoulder anatomy. The neutral test establishes pixel preservation at rest. B1 still has to demonstrate that each new feature aligns, blends into the gouache and reads at gameplay size. Visual acceptance and production approval remain open.

**Method.** Claude Code Fable 5.2 at high effort supplied the generic partition, feathering and verification routine with project access disabled. Codex prepared the project-specific regions and ran the extraction, visual review and independent pixel checks locally. The first direct workspace-access request was rejected by automatic approval review because it could send internal artwork and reports to an external service. The successful model call received only the generic programming task. Scripts used the installed Pillow and NumPy. [Method files](method/) · [File checksums](SHA256SUMS)
