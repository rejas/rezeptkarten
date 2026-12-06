import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { ladeVerzeichnis } from "../src/laden.ts";
import { migriere, migriereNach } from "../src/migrieren.ts";
import type { Rezept } from "../src/typen.ts";

const mit = (...titel: string[]): Rezept[] => titel.map((title) => ({ title, ing: ["1|x"] }));

test("Gleiche Titel ergeben verschiedene Dateinamen, nichts geht verloren", () => {
  const r = migriere(mit("A", "A", "a!", "B"));
  assert.deepEqual(r.map((x) => x.datei), ["a.json", "a-2.json", "a-3.json", "b.json"]);
  assert.deepEqual(r.map((x) => x.rezept.title), ["A", "A", "a!", "B"]);
});

test("Geschriebene Dateien lassen sich wieder laden und enthalten dieselben Rezepte", () => {
  const ziel = join(mkdtempSync(join(tmpdir(), "mig-")), "rezepte");
  const quelle = mit("Käse-Spätzle", "Brot", "Brot");
  assert.deepEqual(migriereNach(quelle, ziel).sort(), ["brot-2.json", "brot.json", "kaese-spaetzle.json"]);
  const geladen = ladeVerzeichnis(ziel).map((x) => x.rezept);
  const nachTitel = (a: Rezept, b: Rezept) => a.title.localeCompare(b.title);
  assert.deepEqual([...geladen].sort(nachTitel), [...quelle].sort(nachTitel));
});

test("Ein zweiter Lauf in denselben Ordner wird abgelehnt", () => {
  const ziel = join(mkdtempSync(join(tmpdir(), "mig-")), "rezepte");
  migriereNach(mit("A"), ziel);
  assert.throws(() => migriereNach(mit("B"), ziel), /enthält bereits/);
});
