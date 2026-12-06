/**
 * Browser-Teil der HTML-Vorlage (vorlage/Rezeptkarte-Vorlage.html).
 * Wird von scripts/bauen-vorlage.mjs mit karte.ts zu einer einzigen HTML-Datei zusammengesetzt.
 */
import { FIT_JS, KARTE_CSS, esc, renderKarte } from "../karte.js";
import type { Rezept } from "../typen.js";

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
let liste: Rezept[] = JSON.parse($("daten").textContent ?? "[]");
let cur = 0;

$("css").textContent =
  KARTE_CSS +
  `
html,body{background:#d9d4cc}
body{width:auto;height:auto}
.page{box-shadow:0 4px 24px rgba(0,0,0,.25)}
@media print{html,body{background:none}.page{box-shadow:none}}`;

function passend(): void {
  (0, eval)(FIT_JS);
  const fit = document.documentElement.getAttribute("data-fit") ?? "";
  const aktuell = liste[cur];
  document.title = (aktuell?.title ?? "Rezept") + (fit.endsWith("OVER") ? " – ACHTUNG: Text zu lang" : "");
  $("warn").style.display = fit.endsWith("OVER") ? "inline" : "none";
}

function neuZeichnen(): void {
  const r = liste[cur];
  if (!r) return;
  $("karte").innerHTML = renderKarte(r);
  void document.fonts.ready.then(passend);
}

function zeigen(): void {
  const r = liste[cur];
  if (!r) return;
  $<HTMLTextAreaElement>("ed").value = JSON.stringify(r, null, 1);
  $<HTMLSelectElement>("sel").innerHTML = liste.map((x, i) => `<option value="${i}">${esc(x.title)}</option>`).join("");
  $<HTMLSelectElement>("sel").value = String(cur);
  neuZeichnen();
}

function lesen(file: File, als: "text" | "url"): Promise<string> {
  return new Promise((ok) => {
    const rd = new FileReader();
    rd.onload = () => ok(String(rd.result));
    if (als === "text") rd.readAsText(file);
    else rd.readAsDataURL(file);
  });
}

$<HTMLSelectElement>("sel").onchange = (e) => {
  cur = Number((e.target as HTMLSelectElement).value);
  zeigen();
};
$("bprint").onclick = () => window.print();
$("bed").onclick = () => {
  const e = $("ed");
  e.style.display = e.style.display === "block" ? "none" : "block";
};
$<HTMLTextAreaElement>("ed").oninput = (e) => {
  const t = e.target as HTMLTextAreaElement;
  try {
    liste[cur] = JSON.parse(t.value) as Rezept;
    t.style.background = "";
    neuZeichnen();
  } catch {
    t.style.background = "#fde";
  }
};
$<HTMLInputElement>("fimg").onchange = async (e) => {
  const input = e.target as HTMLInputElement;
  const f = input.files?.[0];
  const r = liste[cur];
  if (!f || !r) return;
  r.bild = await lesen(f, "url");
  input.value = "";
  zeigen();
};
$("bimg0").onclick = () => {
  const r = liste[cur];
  if (r) delete r.bild;
  zeigen();
};
$<HTMLInputElement>("fjson").onchange = async (e) => {
  const input = e.target as HTMLInputElement;
  const f = input.files?.[0];
  if (!f) return;
  try {
    const d: unknown = JSON.parse(await lesen(f, "text"));
    const l = (Array.isArray(d) ? d : [d]) as Rezept[];
    if (!l.length || l.some((r) => typeof r?.title !== "string")) throw new Error("kein Rezept");
    liste = l;
    cur = 0;
    zeigen();
  } catch {
    alert("Die Datei ist kein gültiges Rezept-JSON.");
  }
  input.value = "";
};
$("bsave").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(liste, null, 1)], { type: "application/json" }));
  a.download = "rezepte.json";
  a.click();
};
zeigen();
