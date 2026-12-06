# Next.js browser interface for the recipe cards — design

Status: approved by the user on 2026-12-06 (short design, agreed in chat).

## Intent
Browse all recipes in a browser (overview with search and category filter, one page per card) with a real web framework as the base, so an editor and image upload can follow later. Vivliostyle is tried afterwards for PDF/EPUB output; this step must not block it.

## Goals
- Overview page `/` and card page `/rezept/[slug]` for every recipe in `daten/rezepte.json` (fallback `daten/beispiel.json`), built as a static site (`output: 'export'`).
- The card looks the same as in the PDFs (same CSS, same markup structure).

## Non-goals
Editor, image upload, Vivliostyle, EPUB, thumbnails, links to PDF/Cooklang/JSON-LD in the web UI, replacing the Playwright CLI.

## Anti-goals
Breaking `pnpm build`, `pnpm test`, `pnpm typecheck`; two card designs drifting apart.

## Approaches considered
1. Keep the current setup (no web UI). Rejected: user wants a framework base.
2. Next.js static export in the same repo (chosen). CLI stays; shared code is imported from `src/`.
3. Astro. Better fit for pure content sites, but the user chose Next.js for the later editor.

## Decisions (mine unless noted)
- Same repo, Next app at the repo root (`app/`), so `src/` is inside the Next project root. A separate `tsconfig.next.json` is used via `typescript.tsconfigPath`; the CLI keeps `tsconfig.json`.
- `src/` imports use `.ts` specifiers (`allowImportingTsExtensions`), because bundlers do not map `./x.js` to `./x.ts`.
- `KARTE_CSS` is split into page rules (`KARTE_SEITE`: `@page`, fixed body size) and card rules (`KARTE_BLATT`) so the web can use the card rules without a fixed-size body. The PDF output keeps using both.
- The card is a React server component `Karte` (JSX port of `renderKarte`). `renderKarte` stays for the CLI; a parity test keeps both in step. Switching the CLI to the React renderer is a later step.
- The one-page fit script (`FIT_JS`) runs in a small client component on the card page.
- Pins: Next.js and React at the latest stable versions at install time, written to `package.json` with `~`; TypeScript, Node and `@types/node` are not bumped.

- Data layout (decided in chat, 2026-12-06): one JSON object per recipe in `daten/rezepte/<slug>.json`; the filename is the slug and the URL and stays stable when the title changes. A one-time `pnpm migrate` splits the old `daten/rezepte.json`. The CLI still accepts a single JSON file. Fallback folder: `daten/beispiel/`. My call: filenames are the slug of the title, not the long PDF names (those stay in `fname`).

## Left to the builder
Exact visual styling of overview tiles (use the existing palette), German UI texts, slug collision suffix format.
