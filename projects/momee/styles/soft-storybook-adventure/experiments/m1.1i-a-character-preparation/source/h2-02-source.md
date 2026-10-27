# H2-02 source reference and checksum record

Recorded 2026-12-01 for M1.1i-A. The original is **referenced, not copied**. Nothing in the M1.1h-B folder was changed.

## The selected image

| | |
| --- | --- |
| Character | Mom, **H2-02: original Shape-first Gouache** (provisionally selected by the owner) |
| File | [`../../m1.1h-b-distinct-painted-character-generation/originals/H2-02.png`](../../m1.1h-b-distinct-painted-character-generation/originals/H2-02.png) |
| Path from the repository root | `projects/momee/styles/soft-storybook-adventure/experiments/m1.1h-b-distinct-painted-character-generation/originals/H2-02.png` |
| SHA-256 | `5d0fc4212b8ce3f6e5dee5c70e7f72b9ab990c1102ae1b48be3eb29ae55cb506` |
| MD5 | `c7fa774c07710a7dd3225f311a79a3e4` |
| Size | 1,988,985 bytes |
| Format | PNG, 1122 × 1402 px, 8-bit RGB, opaque, not interlaced |
| PNG chunks | `IHDR`, `caBX`, `IDAT`, `IEND` |
| Embedded content credentials | Present (`caBX`, 21,881 bytes). They name ChatGPT / `gpt-image`, OpenAI Media Service API, created 2026-11-30T15:56:58Z. The signature was read, not cryptographically verified. |

The SHA-256 matches the entry for `H2-02` in [`provenance.json`](../../m1.1h-b-distinct-painted-character-generation/provenance.json) (SHA-256 of that file: `f3a3cc847d519171b01397f75535cd00017495cd7afb1ed759d39101249c18bc`).

## Provenance, as recorded in M1.1h-B

| | |
| --- | --- |
| Generated | 2026-11-30, Codex built-in `image_gen.imagegen`, call cache `exec-69457bda-5fa9-4277-b84f-5ff138a21a70.png` |
| Model and seed | Not disclosed by the tool (`null` in the record) |
| Prompt | [`prompts/h2-shape-first-gouache.txt`](../../m1.1h-b-distinct-painted-character-generation/prompts/h2-shape-first-gouache.txt), SHA-256 `8fa876c2…e694bd`. Byte-identical to the M1.1h-A brief. |
| Input image | [`inputs/master-mom.png`](../../m1.1h-b-distinct-painted-character-generation/inputs/master-mom.png) only, SHA-256 `08337ecc…a778` |
| Background | Flat pale blue, requested as `#b0cde1`; returned as about RGB 166, 202, 221 |
| Rights | Unverified |

## Not to be confused with

Both revisions were made from H2-02 and are different pictures. Neither is used anywhere in M1.1i-A.

| File | SHA-256 | What differs |
| --- | --- | --- |
| `originals/H2-02-R1.png` | `0e3924a4969e0adc2497341867ebd4d0b9898dc0424590d44b9fe6c7a74cd2fb` | Narrower eye openings |
| `originals/H2-02-R2.png` | `78c7765939a05ed0fe4aed13fc6993c7dfa2a48c93ca33f6000db183df1cb10c` | Narrower eyes and darker hair. This is the one the M1.1h-B report recommended. |

## Existing comparisons that show H2-02

M1.1h-B built most of its comparison sheets around its own recommendation, **H2-02-R2**. Only these show the selected original:

| Sheet (in `m1.1h-b-…/review/`) | Shows H2-02 as |
| --- | --- |
| `H2-variations.png` | Second column, at 128 and 320 px, beside H2-01, H2-03, R1 and R2 |
| `H2-initial-128.png`, `H2-initial-320.png` | One of the three initial H2 variants |
| `H2-eye-revision.png` | The parent, beside its eye revision |
| `all-gameplay-sizes.png` | At 160, 128 and 96 px on flat sky-blue |
| `blind-128.png`, `blind-96.png` | Letter **C** on both sheets (`evidence/blind-key.json`) |

These sheets show **H2-02-R2 instead**: `directions-*.png`, `face-comparison.png`, `eyes-comparison.png`, `native-detail.png`, `full-detail.png`, `backgrounds.png`, `family-scale.png`, `family-floor.png`. They are not evidence about the selected image. M1.1i-A rebuilt the background and family comparisons from H2-02 itself.

M1.1h-B's own diagnostics for H2-02 at 128 px (`evidence/diagnostic-128.txt`): mean lightness 55.3, 10.3% of the figure darker than L 35, hair median lightness 41 at hue 45°.

## The derived file

[`../derived/h2-02-transparent-candidate.png`](../derived/h2-02-transparent-candidate.png), SHA-256 `044cf182052e1003b713c76a658c062f03468c2bb4ad6d000ca25595d4f4eb02`. Its settings, statistics and checks are in the JSON beside it. It is 8-bit RGBA with straight (not premultiplied) alpha and **does not carry the embedded content credentials**; this record and that JSON are its lineage.
