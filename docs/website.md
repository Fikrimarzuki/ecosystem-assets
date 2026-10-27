# Ecosystem Assets website (EA3–EA6)

The public website lives in [`apps/web/`](../apps/web/). It is a React, TypeScript, Vite, Tailwind CSS, and Lucide application. It has no authentication, database, server runtime, or dependency on private catalog files in browser code. Since EA6 it is presented as **Ecosystem Assets, the FM Work creative museum**: an Entrance, the Grand Gallery (Explore), project Exhibitions (one room per project), showcase detail pages, Asset Health, and About. Downloads remain available only for separately approved files.

## EA6 museum

- **Entrance (`/`)**: an original vector archway scene with floating worlds, lanterns and light motes; featured creations (empty pedestals until something is approved); a row of exhibition doors; collection highlight plaques; and signposts into the museum.
- **Exhibitions (`/collections`, `/collections/:projectId`)**: a museum map grouped into wings (Hall of Marks, Observatory Wing, Character Wing). Rooms come from the static presentation registry [`apps/web/src/exhibitions.ts`](../apps/web/src/exhibitions.ts) (name, room title, tagline, wing, hue, emblem). A room holds no assets of its own; it shows only approved showcases for its project and otherwise says it is being installed. Rooms link to their neighbours (previous/next room). A project with approved showcases but no registry entry still gets a plain room.
- **Gallery (`/explore`)**: compact horizontal filters on desktop (search, project, category, format, sort, grid/list); on narrow screens the selects collapse behind a **Filters** button with an active-filter count. The format filter matches approved preview formats and catalogued original formats. Cards are framed exhibits with a stage plaque, preview and original format chips, and the room name.
- **Detail (`/assets/:projectId/:slug`)**: a large framed preview and thumbnail gallery, an exhibit label (room, project, category, stage, preview and original formats), an **Original files** panel, **Creative history** milestone notes, related work plus more from the same room, and Request Asset.
- **Originals**: `.blend`, `.kra`, `.glb`, `.gltf`, `.fbx` and SVG masters are listed as metadata only (format, size, label). They have no public URL, are never copied into the build, and the page states that browsers cannot open them natively; the gallery shows an approved render or screenshot instead.
- Light mode is "Daylight Atrium" (parchment stone, amethyst, gilt); dark mode is "Lantern Night" (indigo vault, lantern gold). Under `prefers-reduced-motion` the motes are hidden and all scene animation stops. EN/ID translations cover all new interface copy; published titles, descriptions, captions and history notes stay in their source language.

The curated, **unapproved** proposals for real work and how to approve them are recorded in [EA6 curation](ea6-curation.md).

## Local commands

Use Node 24 or later and the repository's pnpm version:

```sh
pnpm install --frozen-lockfile
pnpm web:dev
pnpm web:build
pnpm web:preview
```

The app also builds independently with `pnpm --filter @ecosystem-assets/web build`. Its `dev` and `build` scripts run the catalog preparation step. `web:build` adds the final public-output audit. The local UI check needs a running dev server and a Playwright Chromium browser already installed for this repository:

```sh
pnpm web:ui-check
```

That check covers the published catalog (or the empty state when nothing is approved), theme persistence, navigation, direct routes, keyboard focus, mobile menu, unavailable or malformed catalog responses, and a browser-mocked synthetic catalog for gallery, detail, request, download, and collection behavior. It saves QA screenshots under the ignored `apps/web/.generated/` directory. The non-browser security tests run with `pnpm test:web-security`.

## Catalog and publication boundary

[`scripts/prepare-web.mjs`](../scripts/prepare-web.mjs) runs the existing catalog generator and stops on validation errors. It prepares **only** `apps/web/.generated/public/` through a staging directory, writes `catalog.json` from the generated **public catalog**, and copies only approved preview and download bytes into `published/`. Vite's `publicDir` points to that directory. The browser fetches `/catalog.json` and validates its structure before rendering. Missing or malformed data shows an error with a retry action. It never imports the internal catalog or private validation report.

The publication allowlist remains empty, so the production catalog has zero assets, showcases, and collections. For a later owner-approved entry, the generator validates the physical ID, pinned SHA-256, role, rights assertion, approver and date, Momee exclusion, and file format. It emits a deterministic `/published/<SHA-256 of ID>.<format>` URL. Preview approval is independent from download approval. The delivery step rejects traversal and symlinks, checks the source byte count and hash, and copies only the approved file. Copying `projects/`, `incoming/`, `catalog-output/`, documentation, or the repository root into a web root is forbidden. See [the catalog publication model](catalog.md#showcase-publication-ea5b) for an entry example and approval gates.

[`scripts/verify-web-dist.mjs`](../scripts/verify-web-dist.mjs) compares the built catalog to a fresh public catalog generated from the current allowlist. It permits only `index.html`, `catalog.json`, Vite's JavaScript/CSS files, and exact approved `published/` URLs. It requires every approved preview and download binary, verifies its size and hash, and rejects symlinks, unexpected files, stale catalogs, and private asset paths in built text. The synthetic fixtures live under `tests/fixtures/` or temporary directories, outside catalog inventory and static output; the production build audit fails if one is copied in.

## Navigation and themes

The app uses a small History API router, with ordinary anchor links and `popstate` support. `/collections/:projectId` opens a project only when it has public showcases. `/assets/:projectId/:slug` opens one showcase. Vercel rewrites the six non-root route patterns to `index.html`, so direct page refresh works while static files are served normally. The desktop sidebar and page header stay visible while scrolling; the sidebar becomes a keyboard-accessible mobile menu. Both navigation layouts link to Support and to the Gateway for more projects.

Explore (the Gallery) displays one card per public showcase, with its first approved media item as the representative image. It supports title, description, project, tag, and public caption search; project, category, and format filters (preview or original formats); name and preview-size sorting; grid and list views; clear filters; and distinct empty and no-results states. These controls use URL query parameters (`q`, `project`, `category`, `format`, `sort`, `view`) for sharing and browser back/forward. Exhibition rooms group showcases by project and link to each other. Image media use contained sizing and a transparency grid; missing previews show a fallback. Detail pages show ordered gallery media, captions, public metadata, related showcases, and approved download options. Showcase-only entries show no original download links.

The **Request Asset** action opens a prefilled email to the **shared public support address** published in Ecosystem Config (`contact.supportEmail`), the same address FM Work sites share. The message subject and body contain the public showcase title and ID and an intended-use prompt, and no private repository path. The address reaches the app through a committed build-time snapshot (see [Ecosystem Config snapshot](#ecosystem-config-snapshot)); no environment variable is needed. If the snapshot is missing or invalid, the build stops, and a page that somehow lacks it shows a disabled control with a setup note instead of inventing an address. Requests are reviewed individually and do not guarantee access or permission to reuse the work. There is no backend or request tracking.

Light and dark themes use shared CSS tokens. The user's choice is stored in `localStorage`; if no choice exists, the system preference is used. The header also switches the interface between English and Indonesian, remembering the choice in `localStorage` and initially following the browser language. Published showcase titles, descriptions, captions, categories, and tags remain in their source language. The UI includes a skip link, visible focus styles, semantic navigation, and reduced-motion support.

## Ecosystem Config snapshot

The Support website, the Gateway ("More projects") link and the public support email come from [Ecosystem Config](../../ecosystem-config/docs/consumers/integration.md#contact) (`contact.supportEmail`, `contact.supportUrl` and the Gateway deployment), not from hardcoded values or environment variables. [`scripts/sync-ecosystem.mjs`](../scripts/sync-ecosystem.mjs) copies only those three public values into the **committed** snapshot [`apps/web/src/generated/ecosystem.json`](../apps/web/src/generated/ecosystem.json). Builds need no network, no sibling repository and no runtime request to the Config site; the browser never fetches the config.

```sh
pnpm sync                                                  # refresh from the canonical config, then review and commit the diff
pnpm sync --from ../ecosystem-config/dist/ecosystem.json   # refresh from a local checkout before it is published
```

`web:dev` and `web:build` run `sync-ecosystem.mjs --check` first and fail with a clear message if the snapshot is missing or malformed. A failed refresh never overwrites a valid snapshot. Only public values are ever read: the config holds no API keys or private recipient addresses, and the private inbox that Support's server uses (`SUPPORT_EMAIL`) is not part of it. Changing the address means editing `contact.supportEmail` in Ecosystem Config, then running `pnpm sync`.

## Vercel preparation

The tracked [`vercel.json`](../vercel.json) is configuration only; EA4 does not deploy. Connect the repository with its root as the project root. Set Node.js to 24.x and add the Vercel environment variable `ENABLE_EXPERIMENTAL_COREPACK=1` so dependency installation uses the root package's pinned pnpm 11.17.0. Leave Vercel's Install Command at its default; an explicit `pnpm install` override can select an older pnpm. Enable Git LFS in the Vercel project's Git settings so the catalog generator receives hydrated binary content; it fails safely when it sees LFS pointers. The config specifies `pnpm web:build` and output directory `apps/web/dist`. Do not add `projects/`, `incoming/`, `catalog-output/`, or the repository root to Vercel's static output. Keep the Vercel project private until the owner chooses to deploy the public site. The deployment does not depend on the GitHub repository being public; see [Repository visibility](repository-visibility.md#deploying-from-a-private-repository) for the private-repository checklist (GitHub App access, Git LFS, and the roughly 560 MB LFS download per build).

## Known limits

- There are no approved public assets or showcases, so the gallery and collections display real empty states. No private statistics or demo assets are bundled.
- The public Asset Health page describes the publication boundary. Detailed internal validation findings stay in the private repository.
- The lightweight router covers the documented routes. New route shapes need a matching Vercel rewrite and route test.
- Preview files are public bytes and can be saved from the browser. Only approve derivatives and screenshots suitable for unrestricted public viewing; the interface cannot prevent copying them.
- There is no ZIP bundle, 3D viewer, email backend, or authentication. Blender, Krita and glTF originals are never rendered in the browser. Technical model statistics are not shown until approved public metadata exists.
- Browser UI checks require local Chromium; production build and security checks do not.
