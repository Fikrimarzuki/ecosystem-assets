# The public museum and its source repository

Two different things share one name, and they have different audiences.

| | What it is | Who can see it | What controls it |
| --- | --- | --- | --- |
| **The museum** | The deployed website (`apps/web/dist`) | Everyone | The publication allowlist in [`catalog/publications.json`](../catalog/publications.json): only approved previews are copied into the build, each pinned to a SHA-256. [`scripts/verify-web-dist.mjs`](../scripts/verify-web-dist.mjs) audits the output. |
| **The source repository** | Every committed file: sources, imported collections, generation records, review evidence, Git LFS binaries | **Depends on GitHub visibility** | GitHub's repository visibility setting, nothing else |

The approval workflow never hides a committed file. A showcase being "Showcase only" with no downloads means the *website* serves no original; it says nothing about who can read the repository.

**This document is conditional.** The visibility decision belongs to the repository owner. Nothing in the code or the approvals changes either way: the museum deploys the same 16 showcases from a public or a private repository.

## State when this was written (2026-11-22)

Verified from GitHub itself, using anonymous requests:

* `Fikrimarzuki/ecosystem-assets` is **public**, and the Ecosystem Config registry agrees (`repositoryVisibility: "public"`).
* The remote has a single branch whose history is two commits: a 2020 README and one squashed commit (`4a0e903`) containing every file. A local `refs/safety/pre-squash-*` ref holds the older, unsquashed history; it is **not** on the remote.
* The repository has 0 forks and 0 stars. Whether anyone has cloned it cannot be known.
* The 58 Git LFS files (about 560 MB: 17 `.blend`, 26 `.kra`, 3 `.fbx`, 9 `.npz`, 3 `.webm`) are served to anonymous visitors from GitHub's LFS media endpoint. The non-LFS `.glb` files are served raw.

### What a security review of the committed files found

No credentials: no private keys, API tokens, passwords, `.env` files, or credentials in URLs, and no GPS data in image metadata. The `apps/web/.env.example` template is empty.

What is public and should be a deliberate decision:

| Area | What is exposed | Why it matters |
| --- | --- | --- |
| **Meshy and Mixamo material** | The Scriptoria Explorer collection (199 files under `projects/scriptoria/characters`, including the Meshy-generated original `.glb`, every optimized, rigged and animated derivative, and the Blender sources) and the Gateway astronaut (`projects/gateway/astronaut`, three Mixamo `.fbx` files in LFS, and 432 files of astronaut review evidence under `projects/gateway/automation`) | The repository's own notes record that Meshy/Mixamo "provenance, redistribution and attribution rights" are undocumented or unresolved. These are the museum's held-back exhibits. |
| **Momee** | 484 files in `projects/momee` and 73 in `incoming/momee`, including 26 Krita masters (LFS), generation logs, and tool-call transcripts that contain generation prompts | The Momee manifest marks all 53 assets' rights as `unverified`. Fifteen Momee PNGs carry embedded C2PA content credentials naming OpenAI/ChatGPT and `trainedAlgorithmicMedia`. The registry also has no confirmed Momee ID. |
| **AI-generated concept sheet** | `references/branding/group1-refined-concept.png` carries the same C2PA credentials (OpenAI, ChatGPT, `gpt-image`) | Its origin is now known to be AI-generated. It is a reference, not a production asset, but it is public. |
| **Personal and machine details** | 104 absolute local paths in 54 files (the macOS username `mfm`, a Windows profile name, and a `~/.codex` tooling path); 204 Blender render PNGs embed the original Windows source path (a `D:\Code\...` folder structure) in their metadata; one capture records GPU model and OS build | Low severity, but permanent once published. |
| **Review evidence and tooling** | Browser automation reports, screenshots, `.agents`/`.claude` skill files | No secrets found. Reveals tooling and process. |

Nothing in this list affects the museum website. It is about the repository.

## Choosing

### A. Make the repository private (recommended)

The museum is unaffected. The repository policy in the [README](../README.md#source-policy) ("private creative source files") becomes true.

1. In GitHub: Settings → General → Danger zone → Change visibility → Private. *(Owner action; no tool in this repository does this.)*
2. Update [Ecosystem Config](../../ecosystem-config): set `config/projects/ecosystemAssets.json` `repositoryVisibility` to `"private"`. Otherwise the public Ecosystem Config site links to a repository that now returns 404.
3. Re-issue **only** the Ecosystem Assets A–Z evidence, through the documented review path, because the canonical eligibility and grant fingerprints bind the public source identity. A dry run on 2026-11-22 showed the approvals correctly go stale, and that re-issuing just these two values validates while the other 73 grants and 36 eligibility decisions stay untouched; the presentation fingerprint is unchanged because Gateway's projection carries no repository metadata:
   ```sh
   # in ecosystem-config, after editing the project record and running `pnpm build`
   node scripts/review-showcase-eligibility.mjs config/production.json <decision.json>   # decision: {"kind":"project","id":"ecosystemAssets","surface":"az","listing":"hidden"}
   node scripts/review-showcase.mjs config/production.json <grant.json> <gateway-presentation.json>
   ```
   Apply only those two `fingerprint` values to `config/showcase-eligibility.json` and `config/showcase-publication.json`, rebuild, and update the visibility pin in `test/a4-14-parity.test.mjs`. See [Gateway A–Z approvals](../../ecosystem-config/docs/showcase-publication-approvals.md).
4. Check the Vercel project can still read the repository ([below](#deploying-from-a-private-repository)).
5. Remember that privacy is **not retroactive**: anything already cloned or cached stays out there (see [history](#git-history)).

### B. Keep the repository public

Then the repository is a public artifact, and the policy must say so (the README already states it). Before pushing anything further:

* Decide, file by file, what must not be public: at minimum the Meshy/Mixamo collections, Momee, and the AI-generated concept sheet until their terms are confirmed.
* Remove those files from the **current tree** and from **history** (below). Deleting them in a new commit does not remove them from the existing commit.
* Move them to a private repository or private storage, and keep only registered, approved exports here.

Either way, **do not push `refs/safety/pre-squash-*`** (for example with `git push --all` or `--mirror`): it holds the older history, including files the current tree no longer has.

## Git history

Everything public lives in one commit (`4a0e903`), so there is no "clean" older state to fall back to, and removing a file from the working tree leaves it in that commit.

If material must leave the public record:

1. **Make the repository private first.** This stops new access immediately and is reversible.
2. Rewrite history with [`git filter-repo`](https://github.com/newren/git-filter-repo) to drop the paths (or start a fresh repository from the cleaned tree), then force-push. Coordinate this deliberately: it changes every commit ID. This repository does not do it for you.
3. Git LFS objects are stored separately from commits. Rewriting history does **not** delete them from GitHub, and they may stay reachable by hash. Ask GitHub Support to purge the LFS objects and to run garbage collection and clear cached views of the old commit.
4. Treat anything that was public as potentially copied: there is no way to confirm it was not cloned, indexed or archived. If any rights holder (Meshy, Adobe/Mixamo, OpenAI outputs) could object, resolving the terms matters more than the purge.
5. There is nothing to rotate: no credentials were found.

## Deploying from a private repository

The museum's deployment does not depend on the repository being public. The build output contains only approved previews. Items to check in Vercel (they cannot be verified from this repository):

* **GitHub access.** The Vercel GitHub App must have access to this repository. If it was installed for "only select repositories", re-grant access after the change. A personal (Hobby) Vercel account can deploy a private repository from a personal GitHub account.
* **Git LFS must be enabled** in the Vercel project's Git settings. The catalog generator reads every catalogued file and **fails on an un-hydrated LFS pointer** by design, so a build without LFS fails rather than shipping a broken site.
* **LFS bandwidth.** A full hydrate fetches about **560 MB** of LFS objects on every deployment. GitHub's LFS bandwidth quota applies to private and public repositories alike; check your plan's allowance, because a few deployments a month can exhaust a small quota and fail builds. Options if that bites: a larger LFS data pack, or moving rarely-needed source binaries out of this repository, which also helps the exposure problem.
* **Settings stay the same:** root as project root, Node 24, `ENABLE_EXPERIMENTAL_COREPACK=1`, Install Command default, build command and output directory from [`vercel.json`](../vercel.json). No environment variable is needed for the contact address; it comes from the committed Ecosystem Config snapshot (see [Ecosystem Config snapshot](website.md#ecosystem-config-snapshot)).
* **Never add** `projects/`, `incoming/`, `catalog-output/` or the repository root to the static output.
