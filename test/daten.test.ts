import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { dateiname } from "../src/karte.ts";
import { ladeRezepte, pruefeRezept } from "../src/laden.ts";

test("Beispieldaten sind gültig", () => {
  assert.ok(ladeRezepte("daten/beispiel.json").length >= 1);
});

test("Validierung meldet Fehler verständlich", () => {
  assert.deepEqual(pruefeRezept({ title: "A", ing: ["x"], meta: [["1", "Min."]] }, 1), []);
  assert.match(pruefeRezept({ ing: ["x"] }, 3).join(), /"title" fehlt/);
  assert.match(pruefeRezept({ title: "A", ing: "x" }, 1).join(), /"ing" muss eine Liste/);
  assert.match(pruefeRezept({ title: "A", meta: [["nur eins"]] }, 1).join(), /"meta"/);
  assert.match(pruefeRezept({ title: "A", nuts: [] }, 1).join(), /unbekanntes Feld "nuts"/);
});

// Die eigene Sammlung ist nicht im Repo (siehe .gitignore); der Test läuft nur, wenn sie vorhanden ist.
test("Eigene Sammlung: gültig, Titel und Dateinamen eindeutig", { skip: !existsSync("daten/rezepte.json") }, () => {
  const r = ladeRezepte("daten/rezepte.json");
  assert.equal(new Set(r.map((x) => x.title)).size, r.length, "doppelte Titel");
  assert.equal(new Set(r.map(dateiname)).size, r.length, "doppelte Dateinamen");
  JSON.parse(readFileSync("daten/rezepte.json", "utf-8"));
});
