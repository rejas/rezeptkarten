import assert from "node:assert/strict";
import { test } from "node:test";
import { filtere, type Eintrag } from "../src/suche.ts";

const e = (slug: string, title: string, cat: string, zutaten: string[], tags: string[] = []): Eintrag => ({ slug, title, cat, zutaten, tags });
const alle = [
  e("a", "Nussecken", "Gebäck", ["Mandeln", "Butter"]),
  e("b", "Tiramisu", "Dessert", ["Mascarpone"]),
  e("c", "Brot", "Brot", ["Mehl"]),
  e("d", "Makronen", "Kekse", ["Eiweiß"], ["Diabetiker-geeignet"]),
];

test("Suche findet Titel, Kategorie und Zutaten ohne Rücksicht auf Groß-/Kleinschreibung", () => {
  assert.deepEqual(filtere(alle, "MANDEL", null).map((x) => x.slug), ["a"]);
  assert.deepEqual(filtere(alle, "dessert", null).map((x) => x.slug), ["b"]);
  assert.deepEqual(filtere(alle, "brot", null).map((x) => x.slug), ["c"]);
});

test("Leere Suche behält alles, Kategorie schränkt ein", () => {
  assert.equal(filtere(alle, "", null).length, 4);
  assert.equal(filtere(alle, "   ", null).length, 4);
  assert.deepEqual(filtere(alle, "", "Dessert").map((x) => x.slug), ["b"]);
});

test("Keine Treffer ergibt eine leere Liste", () => {
  assert.deepEqual(filtere(alle, "zzz", null), []);
});

test("Suche findet auch Tags", () => {
  assert.deepEqual(filtere(alle, "diabetiker", null).map((x) => x.slug), ["d"]);
});

test("Tag-Filter schränkt ein und lässt sich mit Kategorie und Suche kombinieren", () => {
  assert.deepEqual(filtere(alle, "", null, "Diabetiker-geeignet").map((x) => x.slug), ["d"]);
  assert.deepEqual(filtere(alle, "", "Kekse", "Diabetiker-geeignet").map((x) => x.slug), ["d"]);
  assert.deepEqual(filtere(alle, "", "Brot", "Diabetiker-geeignet"), []);
  assert.deepEqual(filtere(alle, "eiweiß", null, "Diabetiker-geeignet").map((x) => x.slug), ["d"]);
  assert.deepEqual(filtere(alle, "mehl", null, "Diabetiker-geeignet"), []);
  assert.equal(filtere(alle, "", null, null).length, 4);
});
