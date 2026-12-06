import assert from "node:assert/strict";
import { test } from "node:test";
import { bereinige, filterAusUrl, filterZuUrl } from "../src/filterurl.ts";

test("leere Filter ergeben einen leeren String", () => {
  assert.equal(filterZuUrl({ suche: "", kategorie: null, tag: null }), "");
});

test("Filter überleben den Weg durch die Adresse (inkl. Umlaute und Sonderzeichen)", () => {
  const f = { suche: "mandel & nuss", kategorie: "Plätzchen & Gebäck", tag: "Diabetiker-geeignet" };
  assert.deepEqual(filterAusUrl(filterZuUrl(f)), f);
});

test("filterAusUrl akzeptiert führendes ? oder # und ignoriert Unbekanntes", () => {
  assert.deepEqual(filterAusUrl("?kat=Brot&x=1"), { suche: "", kategorie: "Brot", tag: null });
  assert.deepEqual(filterAusUrl("#tag=A"), { suche: "", kategorie: null, tag: "A" });
  assert.deepEqual(filterAusUrl(""), { suche: "", kategorie: null, tag: null });
});

test("bereinige verwirft Kategorie und Tag, die es nicht (mehr) gibt", () => {
  const f = { suche: "x", kategorie: "Gibt es nicht", tag: "Auch nicht" };
  assert.deepEqual(bereinige(f, ["Brot"], ["A"]), { suche: "x", kategorie: null, tag: null });
  assert.deepEqual(bereinige({ suche: "", kategorie: "Brot", tag: "A" }, ["Brot"], ["A"]), { suche: "", kategorie: "Brot", tag: "A" });
});
