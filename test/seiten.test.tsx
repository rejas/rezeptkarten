import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ladeAlle } from "../app/_daten.ts";
import Uebersichtsseite from "../app/page.tsx";
import Kartenseite, { generateStaticParams } from "../app/rezept/[slug]/page.tsx";

test("Übersicht verlinkt jedes Rezept auf seine Kartenseite", () => {
  const alle = ladeAlle();
  const html = renderToStaticMarkup(<Uebersichtsseite />);
  for (const { slug, rezept } of alle) {
    assert.ok(html.includes(`href="/rezept/${slug}/"`), `Link fehlt: ${slug}`);
    assert.ok(html.includes(rezept.title.replace(/&/g, "&amp;")), `Titel fehlt: ${rezept.title}`);
  }
});

test("Es gibt genau eine statische Seite pro Rezept", () => {
  const alle = ladeAlle();
  const params = generateStaticParams();
  assert.deepEqual(params.map((p) => p.slug), alle.map((x) => x.slug));
});

test("Kartenseite zeigt die Karte mit Blatt-CSS und Rücklink", async () => {
  const erstes = ladeAlle()[0]!;
  const html = renderToStaticMarkup(await Kartenseite({ params: Promise.resolve({ slug: erstes.slug }) }));
  assert.match(html, /<div class="page">/);
  assert.match(html, /\.page\{width:794px/);
  assert.doesNotMatch(html, /body\{width:794px/);
  assert.match(html, /href="\/"/);
});

test("Kartenseite mit unbekanntem Slug meldet einen Fehler", async () => {
  await assert.rejects(() => Kartenseite({ params: Promise.resolve({ slug: "gibt-es-nicht" }) }), /gibt-es-nicht/);
});

test("Übersicht bietet jeden vorkommenden Tag als Filter an", () => {
  const tags = [...new Set(ladeAlle().flatMap((x) => x.rezept.tags ?? []))];
  const html = renderToStaticMarkup(<Uebersichtsseite />);
  for (const t of tags) assert.ok(html.includes(`>${t} (`), `Tag-Filter fehlt: ${t}`);
});
