# Momee M1.2C1b1 · First waving animation

**The raised hand supports two gentle wrist waves. The full lift and lowering need an intermediate arm drawing.** The owner preview plays the supported motion and stops at each missing transition. The diagnostic film shows the attempted lift and the visible change when the open palm replaces the resting hand.

[Open the interactive Phaser preview](index.html) · [Watch combined playback](review/combined.webm) · [Watch the unsuccessful lift test](review/lift-test.webm)

## Using the preview

Open `index.html` directly in the checkout. It uses the existing Phaser 4.2.1 installation in the sibling app-momee repository. Wave starts in the original neutral pose. At the small release, choose **Inspect raised wave** to start from the approved greeting. After the two wrist sweeps, choose **Inspect return from release** to see the arm settle into the original neutral. These two user-selected cuts identify the missing drawing in each direction. The combined recording holds each boundary for about 0.55 seconds so both cuts are visible.

Idle loops the C0 breath and blink. Combined adds the registered mouth frames and blink to the gesture. Pause holds the playhead, Resume continues it, and Replay starts the selected mode again. The three standing sizes stay synchronized when the background changes.

## Gesture timing

| Playhead | Motion |
|---|---|
| 0–450 ms | Rest in neutral. |
| 450–1,100 ms | Ease the shoulder outward 7° and the elbow a further 14°. The wrist follows the forearm. Hold at the verified small release for inspection. |
| 1,100–1,520 ms | After the first cut, hold the approved open palm beside the cheek for 420 ms. |
| 1,520–3,070 ms | Two wrist sweeps. The first reaches +5.5° and −4.5°. The second reaches +4.5° and −3.5°. Each settles back to the greeting orientation. |
| 3,070–3,270 ms | Hold the greeting for 200 ms. Pause for the reverse transition. |
| 3,270–4,000 ms | After the second cut, return from the small release over 620 ms and settle in neutral for 110 ms. |

The four seconds exclude time spent at the two inspection stops. A single elapsed-time function drives all three views. Raised-wave movement is confined to the hand and cuff. The elbow and shoulder stay planted, and the fingers retain the open-palm drawing. [Motion definitions](src/timeline.js)

## Artwork reuse

- B0 supplies the transparent standing neutral. C1a supplies the shoulder cap, upper sleeve, forearm and cuff, hand, wrist overlap, contact shadow, rear hair and exposed body repairs. The release rotates the existing pieces around the C1a pivots. Its contact shadow diminishes as the sleeve separates.
- C1b0 supplies the approved raised arm and greeting. The hand turns in the picture plane around native coordinate (857, 516). Rotation tapers to zero through the cuff by row 554. The palm above row 503 moves as one piece. The browser selects precomputed half-degree samples from the arm atlas.
- B1a supplies the blink. B1b supplies both speaking openings. Combined uses the existing C0 timing and sole-anchored breathing function. The runtime composites a local arm rectangle and registered face crop onto one shared figure texture for all three display heights.
- Image-generation calls used in C1b1 were **zero**. The existing selected character and six subsequent experiment packets passed their 143 listed checksums at preflight and final verification. The new experiment directory is the sole Git status addition. [Geometry and sampling code](checks/art.cjs) · [Native artwork checks](review/art-checks.json)

## Owner review

At 191 px, the wrist sweeps remain visible, especially on charcoal. The pale hand has lower contrast against the bedroom door. The largest limitation occurs during the lift: the loose sleeve takes on an angular elbow while the edge-on fingers still hang together. Switching to the greeting changes the forearm width, cuff and finger silhouette in a single frame. The reverse exchange has the same defect. [Intermediate comparison](review/intermediate.png) · [Joint inspection](review/joints.png) · [Playback measurements](verification.md)

For the next artwork milestone, draw one three-quarter, partially open hand with its wrist, cuff and bent sleeve as a registered unit. Start with the forearm near horizontal and the wrist near lower-chest height. On the 1024 × 1576 source, a test placement is shoulder (658, 563), elbow (730, 739), wrist (951, 736). Keep the thumb beginning to separate and show the compression fold forming at the elbow. Review both directions at 191 px before extending the timing.

The experiment is stopped for owner review. [Created files and checksums](SHA256SUMS)
