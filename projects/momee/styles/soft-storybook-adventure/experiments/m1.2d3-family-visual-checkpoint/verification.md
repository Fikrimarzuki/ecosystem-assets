# Checkpoint verification

**Pass for experimental reference use.** All four selected source PNGs and all three A fallbacks matched the SHA-256 values in their prior packets. The H2-02 original, M1.2A Mom B generator original, B0 transparent Mom, family master and bedroom plate also matched. The registry contains their full paths relative to the ecosystem-assets root and their full digests. Its filesystem mode in this checkout is 0444. [Registry](selection.json)

Mom’s canonical standing selection is the 1024 × 1576 extended-canvas file in M1.2A. The sheet builder uses the registered B0 transparent derivative. For Dad, Boy and Girl the builder reads their opaque selected B originals and applies the D0–D2 colour-distance matte only to working buffers. It uses the existing native crop bounds and uniformly resamples each figure once per sheet. Colour keying and resampling can affect fine edge pixels. These sheets establish visual consistency at the stated sizes; the original files remain the colour and texture authority.

## Render checks

| Sheet | Painted heights, Dad / Boy / Girl / Mom | Common last painted row |
| --- | --- | ---: |
| Family portrait | 388 / 249 / 235 / 368 px | 472 |
| Desktop bedroom | 299 / 206 / 206 / 299 px | 370 |
| Phone portrait bedroom | 255 / 176 / 176 / 255 px | 328 |
| Landscape dialogue bedroom | 191 / 132 / 132 / 191 px | 266 |

The verifier measured the first and last rows with at least one pixel at 50% opacity in each resized layer before flattening onto the background. Every figure reached its planned top and floor row. All sixteen placements fit inside the sheet and each figure’s rectangle clears its neighbours. Visual inspection covered all four rendered PNGs at their delivered sizes. [Exact rectangles and painted rows](review/placements.json)

## Reproduction

Run these commands from the M1.2D3 directory with ecosystem-assets and app-momee in their existing sibling checkouts.

```sh
shasum -a 256 -c SHA256SUMS
node build.cjs
```

The first command checks the checkpoint files. The second verifies the registry’s source hashes, rebuilds the four sheets and placement record in memory, and compares the bytes with the saved files. A differing saved file stops the check before any write. To reproduce in a separate directory, use `node build.cjs /path/to/empty-directory`. This checkout reproduced all five outputs byte for byte with Node 24.16.0 and the existing Sharp 0.35.5 installation. Exact text rasterization can depend on system fonts and the graphics libraries. [Builder](build.cjs) · [Checkpoint checksums](SHA256SUMS)

Git status showed the new D3 directory as the sole addition relative to preflight. The preceding untracked experiments were preserved. The application and skills repositories remained clean. This checkpoint used zero image-generation calls.
