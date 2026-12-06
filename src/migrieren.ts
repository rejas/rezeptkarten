/** Einmalige Umstellung: eine Sammlung (Liste) in einzelne Dateien, ein Rezept pro Datei. */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { slug } from "./slug.ts";
import type { Rezept } from "./typen.ts";

/** Dateiname je Rezept (`slug.json`), bei gleichen Namen `slug-2.json`, `slug-3.json` ... in Reihenfolge. */
export function migriere(rezepte: Rezept[]): { datei: string; rezept: Rezept }[] {
  const belegt = new Set<string>();
  return rezepte.map((rezept) => {
    const basis = slug(rezept.title);
    let name = basis;
    for (let n = 2; belegt.has(name); n++) name = `${basis}-${n}`;
    belegt.add(name);
    return { datei: `${name}.json`, rezept };
  });
}

/** Schreibt jedes Rezept als eigene Datei nach `ziel`. Gibt die Dateinamen zurück. Bricht ab, wenn dort schon .json-Dateien liegen. */
export function migriereNach(rezepte: Rezept[], ziel: string): string[] {
  if (existsSync(ziel) && readdirSync(ziel).some((f) => f.endsWith(".json"))) {
    throw new Error(`${ziel} enthält bereits .json-Dateien, es wird nichts überschrieben.`);
  }
  mkdirSync(ziel, { recursive: true });
  return migriere(rezepte).map(({ datei, rezept }) => {
    writeFileSync(join(ziel, datei), JSON.stringify(rezept, null, 2) + "\n");
    return datei;
  });
}
