import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { splitMenge, splitZutat, zuCooklang, zuSchemaOrg } from "../src/exporte.ts";
import type { Rezept } from "../src/typen.ts";

const bsp = JSON.parse(readFileSync("daten/beispiel/apfelkuchen.json", "utf-8")) as Rezept;

test("Mengen werden zerlegt", () => {
  assert.deepEqual(splitMenge("250 g"), ["250", "g"]);
  assert.deepEqual(splitMenge("1,5 kg"), ["1.5", "kg"]);
  assert.deepEqual(splitMenge("1/2 TL"), ["1/2", "TL"]);
  assert.deepEqual(splitMenge("3/8 l"), ["3/8", "l"]);
  assert.deepEqual(splitMenge("1/8–1/4 l"), ["1/8–1/4", "l"]);
  assert.deepEqual(splitMenge("1 1/3 Tassen"), ["1 1/3", "Tassen"]);
  assert.deepEqual(splitMenge("½ TL"), ["½", "TL"]);
  assert.deepEqual(splitMenge("etwas"), ["etwas", ""]);
  assert.deepEqual(splitZutat("|Salz"), ["", "Salz"]);
  assert.deepEqual(splitZutat("Salz"), ["", "Salz"]);
});

test("Cooklang", () => {
  const c = zuCooklang(bsp);
  assert.match(c, /@Mehl\{250%g\}/);
  assert.match(c, /@Butter\{125%g\}\(kalt\)/);
  assert.match(c, /@Zimt und Zucker\{\}/);
  assert.match(c, />> servings: 8/);
  assert.match(c, /= Zubereitung =/);
});

test("Cooklang: Aufzählungen und Klammern", () => {
  const c = zuCooklang({ title: "T", ing: ["|Salz, Pfeffer", "3/8 l|Wasser (lauwarm)"] });
  assert.match(c, /@Salz, Pfeffer\{\}/);
  assert.match(c, /@Wasser\{3\/8%l\}\(lauwarm\)/);
});

test("schema.org", () => {
  const d = zuSchemaOrg(bsp) as any;
  assert.equal(d["@type"], "Recipe");
  assert.equal(d.prepTime, "PT30M");
  assert.equal(d.cookTime, "PT45M");
  assert.equal(d.recipeYield, "8 Stücke");
  assert.ok(d.recipeIngredient.includes("250 g Mehl"));
  assert.equal(d.nutrition.calories, "320 kcal");
  assert.equal(d.recipeInstructions[0].name, "Teig kneten");
});

test("schema.org: Zeitbereiche werden nicht geraten", () => {
  const d = zuSchemaOrg({ title: "T", meta: [["10–15 Min.", "Backzeit"]] }) as any;
  assert.equal(d.cookTime, undefined);
});

test("Tags: Cooklang-Metadaten und schema.org (Diabetiker-geeignet)", () => {
  const r: Rezept = { title: "T", cat: "Kekse", tags: ["Diabetiker-geeignet"] };
  assert.match(zuCooklang(r), />> tags: Kekse, Diabetiker-geeignet/);
  const s = zuSchemaOrg(r);
  assert.equal(s.keywords, "Diabetiker-geeignet");
  assert.equal(s.suitableForDiet, "https://schema.org/DiabeticDiet");
  const ohne = zuSchemaOrg({ title: "T", tags: ["Vegan"] });
  assert.equal(ohne.keywords, "Vegan");
  assert.equal("suitableForDiet" in ohne, false);
  assert.equal("keywords" in zuSchemaOrg({ title: "T" }), false);
});
