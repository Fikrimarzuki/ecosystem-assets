# Mom’s complete greeting motion test

**The wrist wave passes. The continuous lift and return fail visual review at two drawing changes.** Mom stays planted and her wrist travels smoothly through all four registered poses. At 1.53 s the full resting sleeve narrows abruptly. At 2.36 s the two curled fingers open together and the palm suddenly faces the viewer. Both changes survive at 191 px.

[Open the Phaser preview](index.html) · [Watch the full greeting](review/full-greeting.webm) · [Watch the return](review/reverse.webm)

## Owner review

Open `index.html` directly from this checkout with the sibling app-momee dependencies present. Full greeting plays the entire 7.4-second test. Choose either transition and use ½×, ¼× or the time slider to inspect it. The slider pauses at the chosen time. Combined adds the registered blink and a sole-anchored breath. All three sizes share the same clock.

**Hold last supported pose** plays from rest to the small release and holds there. **Raised wrist wave** starts with the approved raised drawing, plays the two wrist sweeps and holds at the top. These are the two sections I would reuse today.

| Passage | Result | What to look for |
|---|---|---|
| Rest ↔ small release | Pass | The sleeve moves away from the hip smoothly and the hand settles back onto its original silhouette. |
| Small release ↔ intermediate | Fail | The wrist continues along its arc, but the sleeve loses its rounded fullness in one frame. The bunched hand turns into two leading fingers at the same instant. The reverse makes the sudden volume gain especially clear. |
| Intermediate ↔ raised | Fail | The wrist stays at the cuff. The narrow three-quarter palm broadens, the ring and little fingers spread, and the inner elbow fold changes. This reads as a change of drawing at all three sizes. |
| Raised wrist wave | Pass | Two small sweeps remain legible at 191 px. The elbow stays down, the cuff stays connected and the palm holds its painted shape. |
| Final neutral | Pass | Both the full test and Combined restore the starting canvas exactly. |

[Forward transition frames](review/transitions-full.png) · [Reverse transition frames](review/transitions-reverse.png) · [Hands and joints at matched positions](review/joints-and-hands.png) · [191 px comparison on all three backgrounds](review/gameplay-191.png)

## Smallest next test

For the **upper exchange**, one localized drawing is justified. Place the forearm about 33° above horizontal, the wrist near original-canvas (935, 610), the palm between edge-on and frontal, and the ring and little fingers halfway extended. Carry the cuff into the same wrist and keep the intermediate elbow fold until the palm is further through its turn.

**One upper drawing leaves the lower sleeve pop unresolved.** For the lower exchange, first try retaining a common sleeve through the wrist turn and changing the hand and elbow fold at separate points on the arc. If that still pops, the smallest lower drawing to test is a settling sleeve fold and cuff with the thumb starting to separate while the remaining fingers stay grouped. The present results establish the two defects. A new drawing’s sufficiency would require another playback test.

## Files and verification

The three-size screenshots show the actual running Phaser canvas. The two transition sheets sample the delivered recordings. The joint sheet aligns the two candidate arms at each exchange and magnifies the 191 px hand pixels. [Cream](review/playback-cream.png) · [Charcoal](review/playback-charcoal.png) · [Bedroom](review/playback-bedroom.png)

The experiment reuses existing paint throughout. The six arm sheets contain deterministic samples for playback. Generation calls used **0**. All 191 entries in the nine upstream checksum manifests verified, and all four registered keys matched their filtered references exactly. The only Git status addition is this experiment in ecosystem-assets. This packet stops at owner review.

[Motion measurements, artwork reuse and reproduction](verification.md) · [Source checks](review/source-verification.json) · [Exact experiment inventory and SHA-256 checksums](SHA256SUMS)

