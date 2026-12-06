/** Kommandozeile. Aufruf: pnpm build | pnpm pdf | pnpm overview ... (siehe README) */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { zuCooklang, zuSchemaOrg } from "./exporte.ts";
import { FIT_JS, dateiname, karteHtml } from "./karte.ts";
import { ladeRezepte, standardPfad } from "./laden.ts";
import { migriereNach } from "./migrieren.ts";
import type { Rezept } from "./typen.ts";
import { uebersichtHtml } from "./uebersicht.ts";

const HILFE = `Rezeptkarten

  pnpm build [datei]        Alles: PDF, Vorschau, Cooklang, schema.org und Übersicht (ausgabe/index.html)
  pnpm pdf [datei]          Karten als PDF (und Vorschaubilder)
  pnpm cooklang [datei]     Cooklang-Dateien (.cook)
  pnpm schema [datei]       schema.org/Recipe als JSON
  pnpm overview [datei]     Nur die Übersichtsseite
  pnpm migrate [quelle] [ziel]
                            Eine Sammlung (Liste) in einzelne Dateien teilen. Standard: daten/rezepte.json -> daten/rezepte/
  [datei]: JSON-Datei oder Ordner mit einer Datei pro Rezept. Standard: daten/rezepte/, sonst daten/beispiel/

Optionen
  -o, --ausgabe <ordner>    Zielordner (Standard: ausgabe)
  --nur <text>              Nur Rezepte, deren Titel den Text enthält
  --offline                 Keine Web-Schriften laden (Bitter und Fira Sans müssen installiert sein)
  --chrome <pfad>           Vorhandenen Chrome/Chromium statt Playwright-Browser verwenden
  --pdf, --vorschau, --cooklang, --schema <ordner>
                            Nur für "uebersicht": Ordner der Dateien relativ zur index.html ("" = selber Ordner)
`;

const BEFEHLE = ["bauen", "pdf", "cooklang", "schema", "uebersicht", "html", "migrieren"] as const;
type Befehl = (typeof BEFEHLE)[number];

function schreibe(ordner: string, name: string, inhalt: string | Buffer): string {
  mkdirSync(ordner, { recursive: true });
  const p = join(ordner, name);
  writeFileSync(p, inhalt);
  return p;
}

async function karten(rezepte: Rezept[], aus: string, opt: { chrome?: string; offline: boolean; pdf: boolean }): Promise<void> {
  let chromium: typeof import("playwright").chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    throw new Error("Für PDF wird Playwright gebraucht: pnpm install && pnpm browser:install");
  }
  const browser = await chromium.launch(opt.chrome ? { executablePath: opt.chrome } : {});
  try {
    const ctx = await browser.newContext({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 0.4 });
    for (const r of rezepte) {
      const f = dateiname(r);
      const page = await ctx.newPage();
      await page.setContent(karteHtml(r, { webfonts: !opt.offline }), { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await page.evaluate(FIT_JS);
      const fit = (await page.evaluate(() => document.documentElement.getAttribute("data-fit"))) ?? "";
      if (opt.pdf) {
        const pdf = await page.pdf({ width: "794px", height: "1123px", printBackground: true, margin: { top: "0", right: "0", bottom: "0", left: "0" } });
        schreibe(join(aus, "pdf"), `${f}.pdf`, pdf);
      }
      schreibe(join(aus, "vorschau"), `${f}.jpg`, await page.screenshot({ type: "jpeg", quality: 72 }));
      console.log(`${fit.endsWith("OVER") ? "ZU LANG" : "ok     "}  ${f}`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

export async function main(argv: string[]): Promise<void> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      ausgabe: { type: "string", short: "o", default: "ausgabe" },
      nur: { type: "string" },
      offline: { type: "boolean", default: false },
      chrome: { type: "string" },
      pdf: { type: "string" },
      vorschau: { type: "string" },
      cooklang: { type: "string" },
      schema: { type: "string" },
      hilfe: { type: "boolean", short: "h", default: false },
    },
  });
  const befehl = positionals[0] as Befehl | undefined;
  if (values.hilfe || !befehl || !BEFEHLE.includes(befehl)) {
    console.log(HILFE);
    process.exit(values.hilfe || !befehl ? 0 : 1);
  }
  if (befehl === "migrieren") {
    const quelle = positionals[1] ?? "daten/rezepte.json";
    const ziel = positionals[2] ?? "daten/rezepte";
    const dateien = migriereNach(ladeRezepte(quelle), ziel);
    console.log(`${dateien.length} Rezepte aus ${quelle} nach ${ziel}/ geschrieben. ${quelle} bleibt unverändert.`);
    return;
  }
  const datei = positionals[1] ?? standardPfad();
  let rezepte = ladeRezepte(datei);
  if (values.nur) rezepte = rezepte.filter((r) => r.title.toLowerCase().includes(values.nur!.toLowerCase()));
  if (!rezepte.length) throw new Error("Keine passenden Rezepte gefunden.");
  const aus = values.ausgabe;
  const alle = befehl === "bauen";
  console.log(`${rezepte.length} Rezepte aus ${datei}`);

  if (befehl === "html") for (const r of rezepte) console.log(schreibe(join(aus, "html"), `${dateiname(r)}.html`, karteHtml(r, { webfonts: !values.offline })));
  if (alle || befehl === "cooklang") for (const r of rezepte) schreibe(join(aus, "cooklang"), `${dateiname(r)}.cook`, zuCooklang(r));
  if (alle || befehl === "schema") for (const r of rezepte) schreibe(join(aus, "schema"), `${dateiname(r)}.json`, JSON.stringify(zuSchemaOrg(r), null, 2) + "\n");
  if (alle || befehl === "pdf") await karten(rezepte, aus, { chrome: values.chrome, offline: values.offline, pdf: true });
  if (alle || befehl === "uebersicht") {
    const opt = alle
      ? { pdf: "pdf/", vorschau: "vorschau/", cooklang: "cooklang/", schema: "schema/" }
      : { pdf: values.pdf, vorschau: values.vorschau ?? "vorschau/", cooklang: values.cooklang, schema: values.schema };
    console.log(schreibe(aus, "index.html", uebersichtHtml(rezepte, opt)));
  }
  if (["bauen", "pdf", "cooklang", "schema"].includes(befehl)) console.log(`Fertig: ${aus}/`);
}

// Nur ausführen, wenn direkt gestartet (nicht beim Import in Tests).
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("cli.ts")) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
}
