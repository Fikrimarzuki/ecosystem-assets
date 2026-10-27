# Momee M1.2C1b4a · Lower arm transition

**The visible pop comes from switching between two differently painted sleeves.** Both trials keep the shoulder attached and the wrist on the approved arc. Neither produces a continuous change of sleeve volume from small release to intermediate. Separating the hand change makes the cause easier to see, especially on the return when the sleeve suddenly puffs out.

[Open the interactive comparison](index.html) · [Watch the lift](review/forward.webm) · [Watch the return](review/reverse.webm)

## Owner review

The three columns play together. The rows show 299, 255 and 191 px standing heights. Choose **Out and back**, either direction, or quarter speed. Use **−1 frame**, **+1 frame** or the slider to pause at an exact pose. Open the HTML directly from the checkout. Each recording shows one normal-speed pass followed by one quarter-speed pass.

| Column | What the motion shows | Result |
|---|---|---|
| C1b3 baseline | At frame 24 the hanging sleeve narrows and the grouped hand opens together. | Original defect reproduced. |
| A · Keep release sleeve | Rotating the original upper sleeve, forearm/cuff and hand keeps the cloth full as the arm lifts. Near horizontal the elbow looks squared and the forearm still hangs heavily. Returning to the registered intermediate at frame 48 concentrates the pop at the endpoint. | Fails at the endpoint. |
| B · Hand first, sleeve later | At frame 18 the hand turns while the sleeve holds its outline. At frame 32 the hand continues along its arc while the forearm loses fullness and the curved elbow fold appears. The reverse separates the same two changes in the opposite order. | The hand and cuff can be staged separately. The sleeve exchange still fails. |

At the same elbow and wrist position, the midpoint width of the forearm changes from **118 to 65 native px**. That is about **11 px at 299**, **9 px at 255** and **7 px at 191**. The change remains visible on cream, charcoal and the bedroom background. The bedroom reduces contrast around the fingers, but the sleeve still reads as a different volume. [Matched joint and silhouette sheet](review/joint-silhouettes.png) · [191 px comparison](review/gameplay-191.png) · [Forward frame pairs](review/motion-forward.png) · [Reverse frame pairs](review/motion-reverse.png)

## Smallest additional artwork

For the sleeve discontinuity, the smallest useful drawing is **one localized elbow-to-cuff in-between**. Use the middle of the lower arc as the registration guide. The elbow is near (716, 744), the wrist near (912, 848), and the forearm points about 28° down and outward. Retain part of the hanging sleeve’s fullness along the lower contour, begin the inside elbow fold and taper into the existing wrist opening. The existing upper sleeve and shoulder can be retained.

A sleeve-only drawing would still leave the smaller hand turn. For a single drawing intended to address the **whole lower handoff**, include a short wrist overlap and the hand just beginning to unfold, with the thumb separating and the fingers still mostly grouped. One drawing is the smallest next test. Its sufficiency needs forward and reverse playback at 191 px.

**Status for owner review:** retain the registered small release and intermediate as keys. Both new trials are diagnostic. Image-generation calls used **0**.

[Exact motion changes and verification](verification.md) · [Upstream source check](review/source-verification.json) · [Experiment file inventory and checksums](SHA256SUMS)

