import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Karte } from "../app/_komponenten/Karte.tsx";
import { renderKarte } from "../src/karte.ts";
import type { Rezept } from "../src/typen.ts";

const bsp = JSON.parse(readFileSync("daten/beispiel/apfelkuchen.json", "utf-8")) as Rezept;

/** Vergleichbare Struktur: sichtbarer Text, Tags, Klassen und Stile in Dokumentreihenfolge. */
function struktur(roh: string) {
  // React 19 fügt für <img> einen <link rel="preload"> hinzu; das gehört nicht zur Karte.
  const html = roh.replace(/<link\b[^>]*>/g, "");
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
  const tags = [...html.matchAll(/<([a-z][a-z0-9]*)/g)].map((m) => m[1]);
  const klassen = [...html.matchAll(/class="([^"]*)"/g)].map((m) => m[1]);
  const stile = [...html.matchAll(/style="([^"]*)"/g)].map((m) => m[1]!.replace(/;$/, ""));
  return { text, tags, klassen, stile };
}

const faelle: [string, Rezept][] = [
  ["Beispielrezept", bsp],
  ["nur Titel", { title: "T" }],
  [
    "Sonderzeichen, Gruppen, Notizen ohne Zutaten-Spalte",
    { title: "A & <b>B</b> \"C\" 'D'", steps: ["##Teil", "Eins|Text", "Nur Text"], notes: ["Merke: <i>x</i>"] },
  ],
  ["Tags in der Kopfzeile", { title: "T", cat: "Kekse", tags: ["Diabetiker-geeignet", "Vegan"], ing: ["1|x"] }],
  [
    "Bild, Zutaten mit Gruppe, Meta, Nährwerte",
    {
      title: "Ein ziemlich langer Titel für ein Rezept mit vielen Wörtern darin",
      cat: "Kuchen",
      sub: "Unterzeile",
      bild: "x.jpg",
      meta: [["8", "Stücke"]],
      ing: ["##Teig", "250 g|Mehl", "|Salz", "Zucker"],
      steps: ["Rühren.|Alles mischen."],
      notes: ["Tipp"],
      nut: [["434", "kcal"]],
      nutper: "pro Stück",
      foot: "Fuß",
      src: "Quelle",
    },
  ],
];

for (const [name, r] of faelle) {
  test(`Karte (React) entspricht renderKarte: ${name}`, () => {
    assert.deepEqual(struktur(renderToStaticMarkup(<Karte rezept={r} />)), struktur(renderKarte(r)));
  });
}

test("Karte (React) zeigt Markup im Text als Text", () => {
  const html = renderToStaticMarkup(<Karte rezept={{ title: "<b>x</b>" }} />);
  assert.doesNotMatch(html, /<b>x<\/b>/);
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
});
