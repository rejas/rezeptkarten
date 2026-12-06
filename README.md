# Rezeptkarten

Rezepte einmal strukturiert in JSON pflegen und daraus ausgeben:

- **Karten-PDF** (A4, Druckdesign mit Kopfbereich, Zutatenspalte und nummerierten Schritten)
- **Übersichtsseite** (`index.html`) mit Vorschaubildern, Suche (Titel, Kategorie, Zutat) und Kategorien
- **Browser-Oberfläche** (Next.js): Übersicht mit Suche und eine Seite pro Karte
- **Cooklang** (`.cook`, Textformat für Rezepte)
- **schema.org/Recipe** (JSON-LD, Austauschformat für Mealie, Tandoor u. a.)

TypeScript, ein einziger Renderer für Browser und Node. Paketverwaltung: pnpm.

## Starten

Voraussetzung: Node 22 oder neuer und pnpm.

```bash
pnpm install
pnpm browser:install      # einmalig: lädt den Chromium-Browser für die PDFs
pnpm build           # alles erzeugen -> ausgabe/
open ausgabe/index.html
```

`pnpm build` liest `daten/rezepte/` (eine JSON-Datei pro Rezept; sonst `daten/beispiel/`) und schreibt:

```
ausgabe/index.html     Übersichtsseite
ausgabe/pdf/           eine Karte pro Rezept
ausgabe/vorschau/      Vorschaubilder für die Übersicht
ausgabe/cooklang/      .cook-Dateien
ausgabe/schema/        schema.org-JSON
```

Einzelne Schritte: `pnpm pdf`, `pnpm cooklang`, `pnpm schema`, `pnpm overview`. Hilfe und Optionen: `pnpm build --hilfe`.
Nützlich: `--nur Kuchen` (nur Rezepte, deren Titel das enthält), `-o ordner` (Zielordner), `--offline` (keine Web-Schriften laden), `--chrome /Pfad` (vorhandenen Chrome statt Playwright-Chromium).

**Schriften:** Die Karten nutzen Bitter und Fira Sans. Ohne `--offline` werden sie von Google Fonts geladen, mit `--offline` müssen sie installiert sein, sonst erscheinen Ersatzschriften.

## Browser-Oberfläche (Next.js)

```bash
pnpm dev          # Entwicklungsserver, http://localhost:3000
pnpm build:web    # statische Seiten -> out/
```

Die Übersicht (`/`) zeigt alle Rezepte mit Suche (Titel, Kategorie, Zutat) und Kategoriefilter. Jede Karte hat eine Seite unter `/rezept/<dateiname>/`, im gleichen Design wie das PDF. Die PDFs, Cooklang- und schema.org-Dateien kommen weiterhin aus `pnpm build`. Noch nicht enthalten: Editor, Bild-Upload, Vivliostyle/EPUB.

## Ohne Installation: HTML-Vorlage

`vorlage/Rezeptkarte-Vorlage.html` im Browser öffnen. Dort lassen sich Rezepte laden, Texte ändern, Fotos einfügen und die Karte als PDF drucken. Nach Änderungen an `src/` neu bauen: `pnpm template`.

## Daten

Ein Rezept pro Datei: `daten/rezepte/<name>.json`. Der Dateiname (nur `a-z`, `0-9`, `-`) ist zugleich die Adresse der Seite (`/rezept/<name>/`) und ändert sich nicht, wenn der Titel geändert wird.
Eine alte Sammlung (`daten/rezepte.json`, eine Liste) wird einmalig geteilt: `pnpm migrate` (Quelle und Ziel optional: `pnpm migrate quelle.json ziel-ordner`). Die Quelldatei bleibt unverändert.

Format: `docs/format.md`, Beispiel: `daten/beispiel/apfelkuchen.json`, Typ: `src/typen.ts`.
Beim Laden werden die Daten geprüft. Fehler werden mit Rezepttitel und Feldname gemeldet.

**Wichtig für GitHub:** `.gitignore` schließt `daten/rezepte/` und `daten/rezepte.json` aus; das Beispiel in `daten/beispiel/` bleibt im Repo. Eine eigene Sammlung enthält meist Texte aus Zeitschriften und Blogs und sollte nicht veröffentlicht werden.

## Entwicklung

```bash
pnpm test      # Tests (node:test)
pnpm typecheck     # Typprüfung (tsc)
```

```
src/typen.ts          Rezept-Typ
src/karte.ts          Renderer: Rezept -> HTML (Design, Fit-Skript)
src/exporte.ts        Cooklang, schema.org
src/laden.ts          JSON laden und prüfen (Datei oder Ordner)
src/slug.ts           Dateinamen aus Titeln
src/suche.ts          Suchfilter der Übersicht
src/migrieren.ts      Sammlung in Einzeldateien teilen
app/                  Next.js-Oberfläche (Übersicht, Kartenseiten, React-Karte)
src/uebersicht.ts     Übersichtsseite
src/cli.ts            Kommandozeile
src/vorlage/          Browser-Teil der HTML-Vorlage
scripts/              Build der HTML-Vorlage
test/                 Tests
```

## Hinweise

- Nährwerte und Zeiten werden nur ausgegeben, wenn sie im Rezept stehen. Es wird nichts geschätzt.
- Ist ein Text zu lang für eine Seite, schrumpft die Schrift bis auf 50 %. Reicht das nicht, meldet `pnpm pdf` „ZU LANG“.
- `pnpm-lock.yaml` entsteht beim ersten `pnpm install` und gehört ins Repo.
- Lizenz: noch offen. Vor dem Veröffentlichen eine wählen.
