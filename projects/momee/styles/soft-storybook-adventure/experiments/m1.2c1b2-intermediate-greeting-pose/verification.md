# Registration, seams and hidden artwork

**The saved arm reassembles the full intermediate PNG exactly.** Against the B0 neutral, zero RGBA pixels changed outside the combined footprints of the old and new arm, including the area added at the right of the canvas. The original shoulder pixels match the registered C1a upper sleeve throughout the protected proximal region. [Measurements](evidence/registration.json)

| Area | Measurement and observation |
|---|---|
| Shoulder | The fixed pivot is (658, 563). The C1a upper sleeve rotates outward 16° about that point. Its cap extends behind the original blouse. In the finished pose the upper contour meets the blouse and hair continuously on cream, charcoal and bedroom. |
| Elbow | The elbow registers at (730.3, 738.9), with a 62° bend relative to the upper arm. A rounded outer edge and curved inner compression fold carry the coral paint around the joint. The fold is a little darker than the one in the raised greeting. |
| Forearm and wrist | The wrist registers at (951.5, 736.8), giving a forearm 0.53° above horizontal. Every column from x = 928 through 963 crosses one continuous half-alpha span through the wrist and cuff, 37–45 px thick. The native crops show an unbroken wrist entry on both edges. |
| Hand and proportions | The registered shoulder-to-elbow and elbow-to-wrist lengths are 190.2 and 221.3 native px, the same as the B0-derived anchor lengths. The wrist-to-farthest-fingertip distances measured 134.1 px in neutral, 133.5 px in the intermediate and 137.1 px in the greeting. A uniform hand scale preserves the painted finger proportions. |
| Connected paint | All 31,842 cutout samples at or above half alpha connect to the shoulder, including the elbow, wrist and palm. Visual inspection at native scale covers the internal folds and the cutout edges. |
| Rear hair, torso and hip | C1a supplies the fixed rear lock, blouse side and hip edge exposed by lifting the sleeve. The original blouse covers the shoulder cap, and the resting contact shadow drops away with the arm. The repaired hair ends behind the elbow. Its previously documented rounded tip is most apparent against cream. |

[Native arm on three backgrounds](review/native-arm.png) · [Enlarged shoulder, elbow, wrist and hand comparisons](review/joint-details.png) · [Readability and proportion measurements](evidence/visual-checks.json)

## Evidence and reproduction

The prior C1b1 lift-test and combined recordings were decoded for inspection alongside the accepted joint crops. The C1b1 motion test provided the working shoulder, elbow and wrist targets. C1b2 uses the accepted static greeting at the opposite end of the transition.

From this directory, run `shasum -a 256 -c SHA256SUMS` for a read-only integrity check. To reproduce the static outputs from the stored original edit, run `node evidence/source.cjs`, `node evidence/prepare.cjs`, `node evidence/review.cjs` and `node evidence/handoff.cjs`. These use the existing local pngjs and sharp dependencies.
