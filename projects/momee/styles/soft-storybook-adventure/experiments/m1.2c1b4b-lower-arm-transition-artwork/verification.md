# Registration and motion verification

## Static artwork

The verified lower arc places the native shoulder at (658, 563), elbow at (716.26, 744.02) and wrist at (911.68, 847.80). Upper and lower segments measure 190.16 and 221.27 native pixels. The body stays at its original origin on the 1088 × 1576 canvas, including the earlier 64 px extension on the right. The transparent arm cutout is 400 × 364 at (628, 541). Its composite reconstructed exactly after reopening the exported cutout.

The two edit guides show the previously painted sleeves and hands at the same joint positions. C1b4a’s rigid and split trials established that repositioning these parts alone leaves a 53 px sleeve-width discontinuity. Built-in edit 01 supplied a localized fold and narrower sleeve, but its front-facing palm opened early. Edit 02 refined the same painting to overlapping fingers and a small thumb opening. Both generated PNGs remain byte-for-byte originals.

The generated distal arm was aligned from its elbow and cuff. The hand received a local uniform scale and a 22° rotation toward the halfway finger heading. The transition in registration falls inside the cuff. The original shoulder and upper sleeve are exact through native y = 624. A static join over y = 625–689 aligns the painted edges. The lower cloth contour was fitted once to the halfway outline of the two existing paintings, keeping paint detail and protecting elbow and cuff. This static fit produced the 91 px sleeve. Motion playback uses this single result for every sample that needs the new drawing. [Registration code](checks/register.cjs) · [Bounds, transforms and readback](evidence/registration.json) · [Generation provenance](evidence/provenance.json)

Compared directly with B0, zero pixels changed outside the union of previous arm ownership and the new arm. C1a’s neutral reconstruction still equals B0 in every RGBA channel. In the native character crop the shoulder overlaps the blouse and hair in the original order. The elbow has a shallow rounded compression fold. The wrist enters the cuff with continuous coverage. The grouped fingers retain a visible thumb edge. At 191 px, finger separation reads mainly through the silhouette. [Native crop](review/native-joints.png) · [Standing figure](review/static-299.png)

## Measured handoffs

The movement uses the unchanged C1b3 lower path and the 49 sampled positions from C1b4a. For this test I placed the two new painting exchanges halfway between the registered keys. Frames 0–11 use the release painting, 12–35 the new painting, and 36–48 the existing intermediate. Frame 24 is the exact registered midpoint. All columns share the 900 ms outward and approximately 769 ms return travel. Each end has a short inspection hold. The renderer composites a local arm rectangle. It uses the same sole position, crop and common canvas across all samples. [Sampler](checks/build.cjs) · [Preview logic](src/preview.js)

| Matched joint positions | Mid-forearm width, native px | Width step at 191 px | Sleeve / hand silhouette pixels changed |
|---|---:|---:|---:|
| C1b4a simultaneous baseline, frame 24 | 118 → 65 | 7.0 | 162 / 62 |
| C1b4a split trial, sleeve-only exchange, frame 32 | 118 → 65 | 7.0 | 163 / 0 |
| C1b4b release to new, frame 12 | 118 → 90 | 3.7 | 90 / 51 |
| C1b4b new to intermediate, frame 36 | 91 → 64 | 3.6 | 76 / 32 |

At 299 and 255 px, the new worst width step projects to 5.8 and 4.9 px respectively. At 191 px the peak width step is 47% smaller than in C1b4a. The largest sleeve-side silhouette change drops from 163 to 90 gameplay pixels compared with its split trial. The 90/91 and 64/65 differences reflect sampling the rotated paintings at different positions on the arc. The matched-position test removes wrist travel, samples perpendicular widths at five forearm stations and counts differing alpha ≥ 128 pixels on either side of the wrist. All 49 lower-arc samples have connected shoulder, elbow, wrist and palm cores and one continuous half-alpha span through the wrist center. [Geometry and connectivity](review/geometry.json) · [C1b4a source measurements](../m1.2c1b4a-lower-arm-transition-refinement/review/geometry.json)

## Playback evidence

Chromium opened the Phaser 4.2.1 preview directly in the checkout. The browser exercised both directions at 299, 255 and 191 px on cream, charcoal and bedroom grounds. All 49 poses appeared at quarter speed in both recorded directions. The paired recordings include 1× and ¼× playback. Sole rows remained fixed at 317, 597 and 817. The endpoint textures matched across methods and the out-and-back stage restored its starting pixels on each ground. [Renderer and decoder checks](review/playback.json) · [Round-trip check](review/round-trip.json)

The two new recordings and the two original C1b4a recordings were reopened in the browser decoder. The 191 px normal-speed sheet samples the first pass from each film. Compared with C1b4a, the moving sleeve changes less abruptly in both directions. The change at the release end remains perceptible at 1×, especially against charcoal. At the intermediate end the fingers unfurl more quickly than the wrist turns. Against the bedroom the warm skin has less contrast. At 255 and 299 px the sleeve fold appearing and disappearing is easier to see. Static identity, contact, neutral preservation and reduced peak change passed. A seamless lower lift and return did not pass visual review. [Normal-speed film samples](review/normal-191.png) · [Lift details](review/motion-forward.png) · [Return details](review/motion-reverse.png)

## Integrity

All 282 upstream entries across eleven checksum manifests passed before preparation and after registration. The additional bedroom and runtime hashes are recorded as workspace inputs. The only addition to the preflight Git status was this experiment. Both ecosystem-skills and app-momee remained clean. The local experiment inventory excludes its own checksum manifest. Use `shasum -a 256 -c SHA256SUMS` from this directory to verify the packet. [Source verification](review/source-verification.json) · [Experiment checksums](SHA256SUMS)
