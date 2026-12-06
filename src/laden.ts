/** Rezepte aus JSON laden und prüfen. */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Rezept } from "./typen.ts";

const ist = {
  text: (x: unknown): x is string => typeof x === "string",
  liste: (x: unknown): x is string[] => Array.isArray(x) && x.every((e) => typeof e === "string"),
  paare: (x: unknown): boolean =>
    Array.isArray(x) && x.every((p) => Array.isArray(p) && p.length === 2 && p.every((e) => typeof e === "string")),
};

const TEXTFELDER = ["title", "cat", "sub", "src", "foot", "bild", "fname", "nutper"] as const;
const LISTENFELDER = ["ing", "steps", "notes", "tags"] as const;
const PAARFELDER = ["meta", "nut"] as const;
const BEKANNT = new Set<string>([...TEXTFELDER, ...LISTENFELDER, ...PAARFELDER]);

/** Gibt eine Liste verständlicher Fehlermeldungen zurück (leer = in Ordnung). */
export function pruefeRezept(x: unknown, nr: number): string[] {
  const fehler: string[] = [];
  if (typeof x !== "object" || x === null || Array.isArray(x)) return [`Rezept ${nr}: ist kein Objekt`];
  const r = x as Record<string, unknown>;
  const name = ist.text(r.title) ? `"${r.title}"` : `Nr. ${nr}`;
  if (!ist.text(r.title) || !r.title.trim()) fehler.push(`Rezept ${name}: "title" fehlt`);
  for (const f of TEXTFELDER) if (f in r && !ist.text(r[f])) fehler.push(`Rezept ${name}: "${f}" muss Text sein`);
  for (const f of LISTENFELDER) if (f in r && !ist.liste(r[f])) fehler.push(`Rezept ${name}: "${f}" muss eine Liste von Texten sein`);
  for (const f of PAARFELDER) if (f in r && !ist.paare(r[f])) fehler.push(`Rezept ${name}: "${f}" muss eine Liste von [Wert, Beschriftung] sein`);
  for (const k of Object.keys(r)) if (!BEKANNT.has(k)) fehler.push(`Rezept ${name}: unbekanntes Feld "${k}" (Tippfehler?)`);
  return fehler;
}

export function pruefeAlle(daten: unknown): { rezepte: Rezept[]; fehler: string[] } {
  const liste = Array.isArray(daten) ? daten : [daten];
  const fehler = liste.flatMap((x, i) => pruefeRezept(x, i + 1));
  return { rezepte: liste as Rezept[], fehler };
}

/** Ein geladenes Rezept samt Slug (Dateiname ohne .json). */
export interface GeladenesRezept {
  slug: string;
  rezept: Rezept;
}

const DATEINAME = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.json$/;

/** Lädt einen Ordner mit einer JSON-Datei pro Rezept, sortiert nach Dateiname. */
export function ladeVerzeichnis(pfad: string): GeladenesRezept[] {
  const dateien = readdirSync(pfad)
    .filter((f) => f.endsWith(".json") && statSync(join(pfad, f)).isFile())
    .sort();
  if (!dateien.length) throw new Error(`${pfad}: keine .json-Dateien gefunden`);
  return dateien.map((datei) => {
    const m = DATEINAME.exec(datei);
    if (!m) throw new Error(`${datei}: Dateiname nur mit a-z, 0-9 und "-" erlaubt (z. B. apfelkuchen.json)`);
    let daten: unknown;
    try {
      daten = JSON.parse(readFileSync(join(pfad, datei), "utf-8"));
    } catch (e) {
      throw new Error(`${datei}: ${e instanceof Error ? e.message : e}`);
    }
    const fehler = pruefeRezept(daten, 1);
    if (fehler.length) throw new Error(`${datei}: ${fehler.join("; ")}`);
    return { slug: m[1]!, rezept: daten as Rezept };
  });
}

/** Standard-Datenordner: daten/rezepte, sonst der Beispielordner daten/beispiel. */
export function standardPfad(): string {
  return existsSync("daten/rezepte") ? "daten/rezepte" : "daten/beispiel";
}

/** Lädt Rezepte aus einer JSON-Datei (Liste oder einzelnes Rezept) oder aus einem Ordner. */
export function ladeRezepte(pfad: string): Rezept[] {
  if (statSync(pfad).isDirectory()) return ladeVerzeichnis(pfad).map((x) => x.rezept);
  let daten: unknown;
  try {
    daten = JSON.parse(readFileSync(pfad, "utf-8"));
  } catch (e) {
    throw new Error(`${pfad}: ${e instanceof Error ? e.message : e}`);
  }
  const { rezepte, fehler } = pruefeAlle(daten);
  if (fehler.length) throw new Error(`${pfad} enthält Fehler:\n- ${fehler.join("\n- ")}`);
  return rezepte;
}
