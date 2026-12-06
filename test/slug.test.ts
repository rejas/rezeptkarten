import assert from "node:assert/strict";
import { test } from "node:test";
import { slug } from "../src/slug.ts";

test("Umlaute und Sonderzeichen werden zu einem URL-tauglichen Namen", () => {
  assert.equal(slug("Käse-Spätzle / mit Tomaten!"), "kaese-spaetzle-mit-tomaten");
  assert.equal(slug("Süßer Brei"), "suesser-brei");
  assert.equal(slug("Pastéis de Nata"), "pasteis-de-nata");
  assert.equal(slug("Rind & \"Bohnen\": Eintopf"), "rind-bohnen-eintopf");
});

test("Ein Titel ohne Buchstaben und Ziffern ergibt einen brauchbaren Namen", () => {
  assert.equal(slug("!!!"), "rezept");
  assert.equal(slug(""), "rezept");
});
