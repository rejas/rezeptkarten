import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { dateiname } from "../src/karte.ts";
import { ladeRezepte, ladeVerzeichnis, pruefeRezept, standardPfad } from "../src/laden.ts";

test("Beispieldaten sind gültig", () => {
  assert.ok(ladeRezepte("daten/beispiel").length >= 1);
});

test("Validierung meldet Fehler verständlich", () => {
  assert.deepEqual(pruefeRezept({ title: "A", ing: ["x"], meta: [["1", "Min."]] }, 1), []);
  assert.match(pruefeRezept({ ing: ["x"] }, 3).join(), /"title" fehlt/);
  assert.match(pruefeRezept({ title: "A", ing: "x" }, 1).join(), /"ing" muss eine Liste/);
  assert.match(pruefeRezept({ title: "A", meta: [["nur eins"]] }, 1).join(), /"meta"/);
  assert.match(pruefeRezept({ title: "A", nuts: [] }, 1).join(), /unbekanntes Feld "nuts"/);
});

// Die eigene Sammlung ist nicht im Repo (siehe .gitignore); der Test läuft nur, wenn sie vorhanden ist.
test("Eigene Sammlung: gültig, Titel und Dateinamen eindeutig", { skip: !existsSync("daten/rezepte") }, () => {
  const r = ladeRezepte("daten/rezepte");
  assert.equal(new Set(r.map((x) => x.title)).size, r.length, "doppelte Titel");
  assert.equal(new Set(r.map(dateiname)).size, r.length, "doppelte Dateinamen");
});

function tmpOrdner(dateien: Record<string, unknown>): string {
  const d = mkdtempSync(join(tmpdir(), "rezepte-"));
  for (const [name, inhalt] of Object.entries(dateien)) writeFileSync(join(d, name), JSON.stringify(inhalt));
  return d;
}

test("Ordner: ein Rezept pro Datei, Slug = Dateiname, nach Dateiname sortiert", () => {
  const d = tmpOrdner({ "b-zwei.json": { title: "Zwei" }, "a-eins.json": { title: "Eins" } });
  const r = ladeVerzeichnis(d);
  assert.deepEqual(r.map((x) => x.slug), ["a-eins", "b-zwei"]);
  assert.equal(r[0]!.rezept.title, "Eins");
  assert.deepEqual(ladeRezepte(d).map((x) => x.title), ["Eins", "Zwei"]);
});

test("Ordner: Fehler nennen die Datei", () => {
  const d = tmpOrdner({ "a.json": { title: "A" }, "b.json": { title: "B", zutaten: [] } });
  assert.throws(() => ladeVerzeichnis(d), /b\.json.*zutaten/s);
});

test("Ordner: ungeeignete Dateinamen und leere Ordner werden abgelehnt", () => {
  assert.throws(() => ladeVerzeichnis(tmpOrdner({ "Mein Rezept.json": { title: "X" } })), /Mein Rezept\.json/);
  assert.throws(() => ladeVerzeichnis(tmpOrdner({ "Gross.json": { title: "X" } })), /Gross\.json/);
  const leer = mkdtempSync(join(tmpdir(), "leer-"));
  assert.throws(() => ladeVerzeichnis(leer), /keine \.json-Dateien/);
  mkdirSync(join(leer, "unter"));
});

test("Ordner: eine Datei mit einer Liste statt einem Rezept wird abgelehnt", () => {
  assert.throws(() => ladeVerzeichnis(tmpOrdner({ "a.json": [{ title: "A" }] })), /a\.json/);
});

test("Standardpfad ist ein vorhandener Ordner", () => {
  assert.ok(existsSync(standardPfad()));
});

test("Tags: Liste von Texten ist gültig, anderes wird gemeldet", () => {
  assert.deepEqual(pruefeRezept({ title: "A", tags: ["Diabetiker-geeignet"] }, 1), []);
  assert.match(pruefeRezept({ title: "A", tags: "Diabetiker-geeignet" }, 1).join(), /"tags" muss eine Liste/);
});
