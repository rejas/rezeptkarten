# Next.js browser interface Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Browse all recipes in a browser (overview with search/filter, one page per card) built with Next.js as a static site, without touching the PDF CLI.

**Architecture:** The Next app lives at the repo root (`app/`) next to the CLI (`src/`). Recipes are stored one file per recipe. Shared code (`src/typen.ts`, `karte.ts`, `laden.ts`, new `slug.ts`, `suche.ts`, `migrieren.ts`) is imported from `app/`. The card is a React server component that mirrors `renderKarte`; a parity test keeps them in step.

**Tech Stack:** TypeScript ~6.0.3, Node >=22, pnpm, Next.js + React (latest stable at install time), `node:test` + tsx, existing Playwright CLI.

**Spec:** `docs/superpowers/specs/2026-12-06-next-oberflaeche-design.md`

## Global Constraints

- Do not bump TypeScript (`~6.0.3`), Node (`>=22`), `@types/node`, or add eslint. Before adding Next/React, read their release notes for the installed version and implement no new features beyond this plan.
- Use pnpm only. Script names are standard English words (see Task 1); CLI subcommands such as `tsx src/cli.ts bauen` keep their German names. Pin `next`, `react`, `react-dom`, `@types/react`, `@types/react-dom` with `~` to the versions pnpm installs.
- `pnpm test`, `pnpm typecheck`, `pnpm build` and `pnpm template` must stay green/working after every task.
- Card CSS and markup must stay identical in effect to the PDF cards (palette `#FBF6EE #5A3A22 #E9B77E #B4531C #2B1B10`, fonts Bitter and Fira Sans).
- UI texts are German; code identifiers follow the existing German naming.
- Data: one JSON object per recipe in `daten/rezepte/<slug>.json` (filename = slug = URL, only `a-z`, `0-9`, `-`). If `daten/rezepte/` does not exist, use `daten/beispiel/`. Never commit `daten/rezepte/`. The CLI still accepts a single JSON file (array) as before.
- The repo must be a git repo for the commit steps (`git init` is the user's call; if it is not one, skip the commit steps and say so).

## Review Focus

- Two recipes with the same title must end up as two files (`name.json`, `name-2.json`) in the migration, and none may be lost. Test in Task 4.
- Titles with umlauts, `ß`, `/`, `&`, `:` or quotes must give URL-safe slugs; a title that reduces to nothing must still give a usable slug. Test in Task 3.
- One broken file in `daten/rezepte/` must produce an error that names that file; a filename with uppercase letters, spaces or a non-`.json` ending must not be used as a slug. Test in Task 3.
- A recipe with only a `title` (no `ing`, `steps`, `meta`) must render without error and match the string renderer. Test in Task 5.
- Text with `<`, `&` and quotes must be shown as text, never as markup, in the card. Test in Task 5.

---


### Task 1: `.ts` import specifiers

**Files:**
- Modify: `src/*.ts`, `src/vorlage/vorlage.ts`, `test/*.test.ts` (every relative import `./x.js` / `../x.js` becomes `./x.ts` / `../x.ts`)
- Modify: `tsconfig.json` (add `"allowImportingTsExtensions": true`), `tsconfig.vorlage.json` (add `"allowImportingTsExtensions": true` and `"rewriteRelativeImportExtensions": true`)
- Modify: `package.json` scripts and every mention in `README.md` and `docs/format.md`, renamed to English: `einrichten`→`browser:install` (`pnpm setup` is a built-in pnpm command and cannot be used), `bauen`→`build`, `uebersicht`→`overview`, `vorlage`→`template`, `typen`→`typecheck`; `pdf`, `cooklang`, `schema`, `test` stay. Later tasks add `migrate`, `dev` (Next dev server) and `build:web` (Next static export).

**Interfaces:**
- Produces: all later tasks import project files with a `.ts`/`.tsx` extension (bundlers do not map `.js` to `.ts`).

This approach was run in a scratch copy: `tsc --noEmit` exit 0, 13 tests pass, `pnpm template` builds.

- [ ] **Step 1: Replace the specifiers** in the files above with a regex over `from "….js"` that starts with `./` or `../`; add the compiler options; rename the scripts.
- [ ] **Step 2: Verify** — Run: `pnpm typecheck && pnpm test && pnpm template`. Expected: tsc exit 0, `# pass 13`, "Geschrieben: …/Rezeptkarte-Vorlage.html".
- [ ] **Step 3: Commit** — `git add -A && git commit -m "refactor: .ts-Importendungen für Bundler"`

### Task 2: Split card CSS

**Files:**
- Modify: `src/karte.ts` (`KARTE_CSS`)
- Test: `test/karte.test.ts`

**Interfaces:**
- Produces: `export const KARTE_SEITE: string` (the `@page` rule, `html,body` reset and the fixed-size `body` rule); `export const KARTE_BLATT: string` (`*{box-sizing}` and every rule from `.page` onward); `KARTE_CSS === KARTE_SEITE + KARTE_BLATT` in effect (same rules, only `*{box-sizing}` moves after the page rules).

- [ ] **Step 1: Write failing tests** in `test/karte.test.ts`: `KARTE_BLATT` contains `.page{` and not `@page`/`body{width`; `KARTE_SEITE` contains `@page` and `body{width:794px`; `KARTE_CSS` includes both strings.
- [ ] **Step 2: Run** `pnpm test`. Expected: FAIL (exports missing).
- [ ] **Step 3: Implement** the split; `KARTE_CSS = KARTE_SEITE + KARTE_BLATT`.
- [ ] **Step 4: Verify** — Run `pnpm test`. Expected: all pass. Then `pnpm pdf --nur Beispiel` (or the CLI's equivalent single-recipe filter) and open the PDF: it must look unchanged (one A4 page, same layout).
- [ ] **Step 5: Commit** — `git commit -am "refactor: Karten-CSS in Seite und Blatt teilen"`

### Task 3: One file per recipe — slugs, folder loader, search filter

**Files:**
- Create: `src/slug.ts`, `src/suche.ts`, `daten/beispiel/apfelkuchen.json` (the single recipe object from `daten/beispiel.json`; delete `daten/beispiel.json`)
- Modify: `src/laden.ts`, `src/cli.ts:90` (default path), `scripts/bauen-vorlage.mjs` (embed `[<contents of daten/beispiel/apfelkuchen.json>]` instead of `daten/beispiel.json`), `test/karte.test.ts` (read the example from the new file), `test/daten.test.ts` (test the folder `daten/rezepte` only if it exists), `.gitignore` (`daten/rezepte/` instead of `daten/*` rules; keep `daten/beispiel/`), `docs/format.md`
- Test: `test/slug.test.ts`, `test/suche.test.ts`, `test/daten.test.ts`

**Interfaces:**
- Produces: `slug(titel: string): string` — lowercase, `ä→ae ö→oe ü→ue ß→ss`, other diacritics stripped, every run of non-alphanumerics becomes one `-`, no leading/trailing `-`, `"rezept"` if nothing remains.
- Produces: `interface GeladenesRezept { slug: string; rezept: Rezept }` and `ladeVerzeichnis(pfad: string): GeladenesRezept[]` — reads every `*.json` in the folder, sorted by filename; each file holds one recipe object; slug = filename without `.json`. Errors are prefixed with the filename (`apfelkuchen.json: …`); a filename not matching `/^[a-z0-9]+(-[a-z0-9]+)*\.json$/` is an error; a folder without `.json` files is an error.
- Produces: `standardPfad(): string` — `"daten/rezepte"` if that folder exists, else `"daten/beispiel"`.
- Changes: `ladeRezepte(pfad: string): Rezept[]` — if `pfad` is a folder, returns `ladeVerzeichnis(pfad).map(x => x.rezept)`; a file works as before.
- Produces: `interface Eintrag { slug: string; title: string; cat: string; zutaten: string[] }` and `filtere(eintraege: Eintrag[], suche: string, kategorie: string | null): Eintrag[]` — case-insensitive; `suche` matches title, category or any ingredient name; `kategorie` null means all; blank search keeps everything.

- [ ] **Step 1: Write failing tests**: `slug("Käse-Spätzle / mit Tomaten!") === "kaese-spaetzle-mit-tomaten"`; `slug("Süßer Brei") === "suesser-brei"`; `slug("!!!") === "rezept"`; `ladeVerzeichnis` on a temp folder with `a.json` (valid) and `b.json` (`{"title":"B","zutaten":[]}`) throws a message containing `b.json` and `zutaten`; a file named `Mein Rezept.json` is rejected; `ladeVerzeichnis` returns slugs in filename order; `filtere` with `"mandel"` finds a recipe whose ingredient is `"Mandeln"`; `filtere(..., "", "Dessert")` returns only Dessert; `filtere(..., "zzz", null)` returns `[]`; `standardPfad()` returns an existing folder.
- [ ] **Step 2: Run** `pnpm test`. Expected: FAIL (modules/functions missing).
- [ ] **Step 3: Implement** as specified; reuse `pruefeRezept` for validation and prefix its messages with the filename. Move the example file, fix the readers listed above, use `standardPfad()` in `src/cli.ts`.
- [ ] **Step 4: Verify** — Run `pnpm test && pnpm typecheck && pnpm template && pnpm build --offline`. Expected: tests pass, tsc exit 0, Vorlage written, PDFs for the example recipe written.
- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat: ein Rezept pro Datei, Slugs und Suchfilter"`

### Task 4: Migration to one file per recipe

**Files:**
- Create: `src/migrieren.ts`
- Modify: `src/cli.ts` (command `migrieren [quelle] [-o ziel]`; help text), `package.json` (script `"migrate": "tsx src/cli.ts migrieren"`)
- Test: `test/migrieren.test.ts`

**Interfaces:**
- Consumes: `slug` (`src/slug.ts`), `ladeRezepte`, `ladeVerzeichnis` (`src/laden.ts`).
- Produces: `migriere(rezepte: Rezept[]): { datei: string; rezept: Rezept }[]` — one entry per input recipe, same order; `datei` is `slug(title) + ".json"`, a repeated name becomes `name-2.json`, `name-3.json`, … in order of appearance.
- Produces: `migriereNach(rezepte: Rezept[], ziel: string): string[]` (writes the files, returns the file names; throws if `ziel` already holds `.json` files).
- Produces: CLI `migrieren`: source defaults to `daten/rezepte.json`, target to `daten/rezepte/`; writes each recipe as `JSON.stringify(rezept, null, 2) + "\n"`; refuses (error, exit code 1) if the target folder already contains `.json` files.

- [ ] **Step 1: Write failing tests**: titles `["A","A","a!"]` give files `["a.json","a-2.json","a-3.json"]`; running the writer into a temp folder and loading it with `ladeVerzeichnis` returns the same set of recipes (compare as JSON, sorted by title); a second run into the same folder fails.
- [ ] **Step 2: Run** `pnpm test`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `migriere` and the CLI command; keep the source file untouched.
- [ ] **Step 4: Verify on the real data** — Run `pnpm migrate`. Expected: `daten/rezepte/` holds 83 `.json` files (`ls daten/rezepte | wc -l` → 83). Then `pnpm build --offline` — Expected: 83 PDFs, none reported "ZU LANG". Keep `daten/rezepte.json` as a backup until the user deletes it.
- [ ] **Step 5: Commit** — `git add src test package.json && git commit -m "feat: Migration von rezepte.json in einzelne Dateien"` (`daten/rezepte/` is ignored).

### Task 5: React card component with parity test

**Files:**
- Create: `app/_komponenten/Karte.tsx`
- Test: `test/karte-react.test.tsx`
- Modify: `tsconfig.json` (`"jsx": "react-jsx"`), `package.json` (`test` script glob `test/*.test.ts*`; `react`, `react-dom` dependencies; `@types/react`, `@types/react-dom` dev)

**Interfaces:**
- Consumes: `Rezept` (`src/typen.ts`), `blob(title: string): string` and `renderKarte(r: Rezept): string` (`src/karte.ts`).
- Produces: `export function Karte(props: { rezept: Rezept }): React.JSX.Element` — returns the same element tree as `renderKarte`: root `div.page` with `.hd`, `.meta`, `.body > .bc > .cols`, `.nut`, `.ft`. The decorative illustration is inserted with `dangerouslySetInnerHTML` on `div.hr` (the string only contains numbers and fixed attributes); with `bild` set, `div.hr` holds `<img src alt="">`.
- Produces (test helper): `struktur(html: string): { text: string; klassen: Record<string, number> }` — visible text with entities decoded (`&amp; &lt; &gt; &quot; &#x27; &#39;`) and whitespace collapsed, plus a count per class token.

- [ ] **Step 1: Install** — `pnpm add react react-dom` and `pnpm add -D @types/react @types/react-dom`; pin with `~` in `package.json`.
- [ ] **Step 2: Write the failing test** `test/karte-react.test.tsx`: for each of these recipes, `struktur(renderToStaticMarkup(<Karte rezept={r} />))` deep-equals `struktur(renderKarte(r))` — the example recipe from `daten/beispiel/apfelkuchen.json`; `{ title: "T" }`; `{ title: "A & <b>B</b> \"C\"", ing: ["2|x"], steps: ["##Teil", "Eins|Text"], notes: ["n"] }`; one with `bild: "x.jpg"`, `nut`, `meta` and no `ing` (notes appear in the right column).
- [ ] **Step 3: Run** `pnpm test`. Expected: FAIL (component missing).
- [ ] **Step 4: Implement `Karte`** mirroring `renderKarte` (title font size rule `n <= 20 ? 46 : n <= 30 ? 40 : n <= 44 ? 34 : 29`; ingredient lines `"menge|name"`, `"|name"`, plain, `##` group; steps numbered excluding `##` headings; group heading style as in `GRUPPE`). React escapes text, so no `esc`.
- [ ] **Step 5: Verify** — Run `pnpm test && pnpm typecheck`. Expected: all pass (`pnpm typecheck` needs `include` to cover `app` — add `"app"` to `tsconfig.json` `include`).
- [ ] **Step 6: Commit** — `git add -A && git commit -m "feat: Karte als React-Komponente mit Paritätstest"`

### Task 6: Next app (overview and card pages)

**Files:**
- Create: `next.config.ts`, `tsconfig.next.json`, `app/layout.tsx`, `app/page.tsx`, `app/_daten.ts`, `app/_komponenten/Uebersicht.tsx`, `app/_komponenten/Anpassen.tsx`, `app/rezept/[slug]/page.tsx`
- Modify: `package.json` (add `next`; scripts `"dev": "next dev"`, `"build:web": "next build"`), `.gitignore` (add `.next/`, `out/`, `next-env.d.ts`)

**Interfaces:**
- Consumes: `ladeVerzeichnis`, `standardPfad` (`src/laden.ts`), `filtere`, `Eintrag` (`src/suche.ts`), `splitZutat` (`src/exporte.ts`), `KARTE_BLATT`, `FIT_JS`, `SCHRIFTEN_LINK` (`src/karte.ts`), `Karte`.
- Produces: `ladeAlle(): GeladenesRezept[]` in `app/_daten.ts` (server only) — `ladeVerzeichnis(standardPfad())`; the slug is the filename.
- Produces: `Uebersicht(props: { eintraege: Eintrag[] }): JSX.Element` — `"use client"`; search box, category chips with counts, grid of links `/rezept/<slug>/`, message "Keine Rezepte gefunden." when `filtere` returns `[]`.
- Produces: `Anpassen(): null` — `"use client"`; after `document.fonts.ready`, runs `FIT_JS` once.

- [ ] **Step 1: Install and configure** — `pnpm add next`, read the release notes of the installed version, pin with `~`. `next.config.ts`: `output: "export"`, `trailingSlash: true`, `typescript.tsconfigPath: "tsconfig.next.json"`. `tsconfig.next.json`: `module esnext`, `moduleResolution bundler`, `jsx preserve`, `allowImportingTsExtensions`, `noEmit`, `strict`, `noUncheckedIndexedAccess`, `plugins: [{ name: "next" }]`, `include` `next-env.d.ts`, `app`, `src`, `.next/types/**/*.ts`. Next may rewrite this file on first run; keep what it adds.
- [ ] **Step 2: Implement `ladeAlle`, layout and pages.** Layout: `<html lang="de">`, the Google Fonts `<link>` from `SCHRIFTEN_LINK`, page background `#FBF6EE`. `app/page.tsx` builds `Eintrag`s (`zutaten` = names from `splitZutat` of each `ing` entry that is not a `##` group). Card page: `generateStaticParams` over all slugs, `dynamicParams = false`, `params` awaited (Next ≥15), renders `<style>{KARTE_BLATT}</style>`, a "← Alle Rezepte" link outside the card, `<Karte>` and `<Anpassen />`.
- [ ] **Step 3: Verify the build** — Run `pnpm build:web`. Expected: exit 0; `find out/rezept -name index.html | wc -l` equals the recipe count (83 with `daten/rezepte/`, 1 with the example); `out/index.html` exists.
- [ ] **Step 4: Verify in the browser** — Run `pnpm dev`, open `http://localhost:3000`. Expected: all recipes listed; typing `mandel` narrows the list; a category chip filters; an unknown search shows "Keine Rezepte gefunden."; a card page looks like the matching file in `ausgabe/vorschau/` (same header, columns, fonts), content fits on the page.
- [ ] **Step 5: Verify the CLI is intact** — Run `pnpm typecheck && pnpm test && pnpm build`. Expected: all green, PDFs written as before.
- [ ] **Step 6: Commit** — `git add -A && git commit -m "feat: Next.js-Oberfläche (Übersicht und Kartenseiten)"`

### Task 7: Docs

**Files:**
- Modify: `README.md` (German: section "Browser-Oberfläche" with `pnpm dev`, `pnpm build:web`, what `out/` contains, that PDFs still come from `pnpm build`; section "Daten": one file per recipe in `daten/rezepte/`, filename = URL, `pnpm migrate` for an old `rezepte.json`)

- [ ] **Step 1: Write the sections**, listing the commands and the non-goals (no editor yet, no Vivliostyle yet).
- [ ] **Step 2: Commit** — `git commit -am "docs: Browser-Oberfläche im README"`
