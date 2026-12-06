/** Rezepte aus JSON laden und prüfen. */
import { readFileSync } from "node:fs";
import type { Rezept } from "./typen.ts";

const ist = {
  text: (x: unknown): x is string => typeof x === "string",
  liste: (x: unknown): x is string[] => Array.isArray(x) && x.every((e) => typeof e === "string"),
  paare: (x: unknown): boolean =>
    Array.isArray(x) && x.every((p) => Array.isArray(p) && p.length === 2 && p.every((e) => typeof e === "string")),
};

const TEXTFELDER = ["title", "cat", "sub", "src", "foot", "bild", "fname", "nutper"] as const;
const LISTENFELDER = ["ing", "steps", "notes"] as const;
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

export function ladeRezepte(pfad: string): Rezept[] {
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
