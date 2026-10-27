# Momee M1.2C1b0 · Static greeting pose

Mom raises her anatomical left hand beside her cheek. The thumb clears the rear lock of hair, the four fingertips fan toward the viewer, and a short fold follows the rounded elbow. **Experimental static pose, awaiting owner visual review.** [Full transparent pose](artwork/greeting.png) · [Native arm comparison](review/native.png)

## Visual review

| Standing height | What to look for |
|---|---|
| [191 px](review/standing-191.png) | The thumb and staggered fingertips give the palm its greeting silhouette. The gaps read most clearly on charcoal. On the pale bedroom wall, the fingertips have less contrast and the palm crease is too fine to contribute much. [Actual and enlarged hand pixels](review/palm-191.png) |
| [255 px](review/standing-255.png) | The elbow stays below the shoulder. There is a visible gap between the thumb and the hair, and the cuff meets the wrist on all three backgrounds. |
| [299 px](review/standing-299.png) | The taper toward the cuff and the single elbow fold are clear. The raised sleeve looks slimmer than the hanging sleeve on the opposite arm. |
| [Native joints](review/joints.png) | The shoulder retains Candidate B’s coral brushwork. The generated distal sleeve has a quieter paint texture. The wrist enters a continuous cuff edge, including the thumb side where C1a showed a notch. |

## Artwork and registration

The B0 transparent figure supplies the neutral artwork. C1a supplies the stationary body repairs, upper sleeve and shoulder cap. One built-in image edit used a transparent guide made solely from the accepted arm pieces. The output supplied the open palm, cuff and bent sleeve. The integrated arm retains the registered C1a shoulder and blends into the new paint down the upper sleeve. A local horizontal adjustment opens the finger gaps and moves the hand clear of the hair. The wrist, cuff and forearm move together in that adjustment.

The final cutout is 296 × 381 pixels. Place it at **(631, 379)** on the 1024 × 1576 native canvas, over the exposed C1a body and under the fixed blouse. The saved full pose already contains this assembly. [Integrated arm](artwork/greeting-arm.png) · [Registration and coverage measurements](evidence/registration.json) · [Original tool output](originals/greeting-arm.png) · [Provenance](evidence/provenance.json)

## Verification

- Reopening and placing the saved arm reproduces the saved full pose exactly. Against B0 there are zero RGBA changes outside the union of the resting and greeting arm footprints. This includes the face, opposite arm, trousers and shoes wherever the arm does not cover them.
- The retained proximal shoulder matches the C1a upper-arm plate pixel for pixel in the checked region at x ≤ 739 and y < 599. Through the wrist and cuff, all 48 tested source rows have one continuous span at 50% alpha.
- At 191 px, the downsampled upper-finger region reaches four separate spans at 50% alpha, with the thumb excluded. The visual sheets show how their contrast changes with the background.
- All 18 neutral and small-release gameplay panels match the C1a panels exactly. Independent native comparisons also match both archived reference crops. All 125 entries in the A, B0, B1a, B1b, C0 and C1a checksum manifests verified at the end. [Comparison measurements](evidence/review-checks.json)
- The output is a single static greeting. Shoulder movement through intermediate angles and the timing of a wave remain untested.

## Files and reproduction

The three scripts use the existing pngjs and sharp installations. From this directory, run `node evidence/plates.cjs` to rebuild the transparent input guide, `node evidence/compose.cjs` to assemble the stored generation and verify placement, and `node evidence/review.cjs` to rebuild the review sheets. To verify the saved files without rewriting them, run `shasum -a 256 -c SHA256SUMS`. [File inventory and checksums](SHA256SUMS)
