import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { KARTE_BLATT, KARTE_CSS, KARTE_SEITE, dateiname, karteHtml, renderKarte, safe } from "../src/karte.ts";
import { uebersichtHtml } from "../src/uebersicht.ts";
import type { Rezept } from "../src/typen.ts";

const bsp = JSON.parse(readFileSync("daten/beispiel/apfelkuchen.json", "utf-8")) as Rezept;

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

test("Karten-CSS ist in Seite und Blatt geteilt", () => {
  assert.match(KARTE_SEITE, /@page/);
  assert.match(KARTE_SEITE, /body\{width:794px/);
  assert.match(KARTE_BLATT, /\.page\{/);
  assert.doesNotMatch(KARTE_BLATT, /@page|body\{width/);
  assert.ok(KARTE_CSS.includes(KARTE_SEITE) && KARTE_CSS.includes(KARTE_BLATT));
});

test("Tags erscheinen als Marke in der Kopfzeile, ohne Tags keine Marke", () => {
  assert.match(renderKarte({ title: "T", cat: "Kekse", tags: ["Diabetiker-geeignet"] }), /<span class="tag">Diabetiker-geeignet<\/span>/);
  assert.doesNotMatch(renderKarte({ title: "T", cat: "Kekse" }), /class="tag"/);
  assert.match(KARTE_BLATT, /\.tag\{/);
});

test("Übersicht (HTML) enthält Tags für den Tag-Filter", () => {
  const h = uebersichtHtml([{ ...bsp, tags: ["Diabetiker-geeignet"] }, { title: "Zweites" }]);
  assert.match(h, /"g":\["Diabetiker-geeignet"\]/);
  assert.match(h, /id="tg"/);
});
