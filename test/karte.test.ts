import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { dateiname, karteHtml, renderKarte, safe } from "../src/karte.js";
import { uebersichtHtml } from "../src/uebersicht.js";
import type { Rezept } from "../src/typen.js";

const bsp = (JSON.parse(readFileSync("daten/beispiel.json", "utf-8")) as Rezept[])[0]!;

test("Karte enthält Titel, Zutaten und Schritte", () => {
  const h = renderKarte(bsp);
  assert.match(h, /Beispiel: Apfelkuchen/);
  assert.match(h, /<h2>Zutaten<\/h2>/);
  assert.match(h, /<div class="n">3<\/div>/);
});

test("Zwischenüberschriften zählen nicht als Schritt", () => {
  const h = renderKarte({ title: "T", steps: ["##Teil A", "Eins", "Zwei"] });
  assert.match(h, /<div class="n">2<\/div>/);
  assert.doesNotMatch(h, /<div class="n">3<\/div>/);
});

test("Bild ersetzt die Illustration, Text wird maskiert", () => {
  assert.match(renderKarte({ ...bsp, bild: "x.jpg" }), /<img src="x\.jpg"/);
  assert.doesNotMatch(renderKarte({ title: "<b>x</b>" }), /<b>x<\/b>/);
});

test("Dateiname", () => {
  assert.equal(safe("Käse: Spätzle / mit Tomaten!"), "Käse Spätzle mit Tomaten");
  assert.equal(dateiname({ title: "A", fname: "B – C" }), "B – C");
  assert.match(karteHtml(bsp), /data-fit|FIT|querySelector/);
});

test("Übersicht enthält alle Titel und Pfade", () => {
  const h = uebersichtHtml([bsp, { title: "Zweites", cat: "Dessert" }], { cooklang: "cooklang/" });
  assert.match(h, /Beispiel: Apfelkuchen/);
  assert.match(h, /Zweites/);
  assert.match(h, /"cooklang":"cooklang\/"/);
});
