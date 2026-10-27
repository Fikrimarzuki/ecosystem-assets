# EA6 curation (proposals, not approvals)

The museum is built, but **nothing is approved**. `catalog/publications.json` still has empty `approved` and `showcases` arrays, so the public site shows empty pedestals and rooms "being installed" until the owner approves exhibits.

The 21 drafts live in [`catalog/proposals.json`](../catalog/proposals.json). Each references real physical catalog IDs and pins the SHA-256 of today's bytes. Titles, descriptions and milestone notes come from the READMEs and reports beside the files, and where a record gives no milestone or date, none was written.

## Ready for owner approval (16)

| Proposal | Title | Stage | Previews | Originals listed (never served) |
| --- | --- | --- | --- | --- |
| `cv/icon` | CV Icon | current | 1 | SVG |
| `playground/icon` | Playground Icon | current | 1 | SVG |
| `support/icon` | Support Icon | current | 1 | SVG |
| `projects/icon` | Projects Icon | current | 1 | SVG |
| `tools/icon` | Tools Icon | current | 1 | SVG |
| `configEcosystem/icon` | Config Ecosystem Icon | current | 1 | SVG |
| `devtools/icon` | DevTools Icon | current | 1 | SVG |
| `cv/icon-design-history` | CV Icon Design History | previous-version | 2 | SVG |
| `links/brand-identity` | Links Brand Identity | candidate | 2 | SVG |
| `templates/brand-identity` | Templates Brand Identity | candidate | 2 | SVG |
| `gateway/games-planet` | Games Planet: Hybrid Game Kingdom | milestone | 3 | BLEND, GLB |
| `gateway/games-planet-v1` | Games Planet v1 | previous-version | 3 | BLEND, GLB |
| `gateway/products-planet` | Products Planet: Orbital Product City | experimental | 3 | BLEND, GLB |
| `gateway/tools-planet` | Tools Planet: The Mechanical Workshop | experimental | 3 | BLEND, GLB |
| `gateway/learning-planet` | Learning Planet: Academy Town | milestone | 3 | BLEND, GLB |
| `gateway/explorer-rocket` | Explorer Rocket | milestone | 3 | BLEND, GLB |

Approving publishes in **Showcase** mode only: the tool always writes `downloads: []`, so source downloads cannot be enabled by approval. Visitors use Request Asset. Originals appear as listed metadata with no URL.

### Clean contact sheets

The original review sheets (`contact-sheet.png`) print "projects/<id>/branding/exports" and, for Group 1, embed a crop of the blocked concept sheet. They are preserved and are not proposed. The proposals use new `contact-sheet-public.png` files from `pnpm contact-sheet <id> --public`: no repository paths, no review-aid wording, no concept crop, and the family view limited to the seven Group 1 icons (plus the sheet's own project). The sheets still show the live site tab titles and addresses as sample text (for example "CV | Fikri Marzuki", cv.fikrimarzuki.work).

### Labels

- **Current production version**: the seven Group 1 icons.
- **Previous version**: CV icon design history (comparison sheets and the rejected or superseded concepts), Games Planet v1.
- **Candidate design**: Links and Templates branding, which their READMEs record as "candidate, awaiting owner approval". Approving the showcase does not approve the brand.
- **Experimental work**: Products and Tools planets, which their notes call "prototype only, not staged or integrated".
- **Milestone work**: Games v2, Learning and the Explorer Rocket. Dates appear only where a document states them (the Gateway notes of 2026-10-23, and 2026-10-30 for Links and Templates).

### Rights evidence on file

- **Group 1 icons and CV history:** owner-made SVG masters drawn from scratch in this repository, with no third-party material recorded.
- **Links and Templates:** owner-made. Links uses hand-drawn lettering. The Templates wordmark is outlined from Bricolage Grotesque (SIL OFL 1.1, which permits outlined artwork).
- **Gateway planets and rocket:** all eight GLB exports contain 0 images and 0 textures, every build script is in the repository with no external imports or downloads, and the design notes describe hand-built low-poly geometry.

This is evidence, not a rights decision. **The owner must confirm.**

## Approval commands (do not run until you confirm rights)

Each command asserts verified rights for every preview it publishes. The tool refuses without `--rights-verified`, refuses changed bytes, runs full catalog validation, and writes nothing if any check fails. Add `--dry-run` first to see the result without writing. Add `--on YYYY-MM-DD` to set the approval date (default: today).

**1. Group 1 icons and CV design history**

```sh
pnpm catalog:approve cv/icon playground/icon support/icon projects/icon tools/icon configEcosystem/icon devtools/icon cv/icon-design-history \
  --by "<owner name>" --rights-verified
```

**2. Links and Templates candidate branding**

```sh
pnpm catalog:approve links/brand-identity templates/brand-identity \
  --by "<owner name>" --rights-verified
```

**3. Gateway planets and rocket**

```sh
pnpm catalog:approve gateway/games-planet gateway/games-planet-v1 gateway/products-planet gateway/tools-planet gateway/learning-planet gateway/explorer-rocket \
  --by "<owner name>" --rights-verified
```

After approving, run `pnpm catalog:build` to review `catalog-output/public.json`, then `pnpm web:build`.

## Held back (5)

| Proposal | Reason |
| --- | --- |
| `shared/group1-concept` | Provenance of the concept sheet is not recorded and it looks rendered or generated. Blocked until the owner confirms how it was made and its terms. |
| `gateway/astronaut` | Meshy-generated source model (and Mixamo for the astronaut). Blocked until those licences are confirmed. |
| `gateway/world-walkthrough` | Meshy-generated source model (and Mixamo for the astronaut). Blocked until those licences are confirmed. |
| `scriptoria/explorer-character` | Meshy-generated source model (and Mixamo for the astronaut). Blocked until those licences are confirmed. |
| `scriptoria/explorer-rig-studies` | Meshy-generated source model (and Mixamo for the astronaut). Blocked until those licences are confirmed. |
| Momee (incoming/momee, projects/momee) | The generator blocks every Momee path by design: the registry ID is pending, no Momee export is approved, and the manifest records rights as unverified. Krita (.kra) masters live here. |

The tool refuses held-back Meshy proposals unless `--third-party-cleared` is also passed; do not pass it until the licences are resolved.

## Remaining owner decisions

1. Confirm rights for the three batches above (or approve a subset).
2. Decide whether the live site tab titles and addresses shown in the contact sheets are acceptable as public sample text.
3. Decide whether Links and Templates should be on display while still candidates.
4. Provide the Group 1 concept sheet's provenance, and the Meshy and Mixamo licence terms.
5. Confirm that the shared public support address in Ecosystem Config (`contact.supportEmail`) is an inbox you read; Request Asset mail goes there. No environment variable is needed.

## Room registry

The exhibition rooms in [`apps/web/src/exhibitions.ts`](../apps/web/src/exhibitions.ts) are public interface copy: twelve rooms, shown before any work is approved and marked "Exhibition being installed". The Group 1 Atelier room stays empty while the concept sheet is blocked. Momee has no room.
