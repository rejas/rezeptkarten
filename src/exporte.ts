/**
 * Exporte: Rezept -> Cooklang / schema.org-JSON-LD.
 * Es werden nur Angaben übernommen, die im Rezept stehen. Nichts wird geschätzt.
 */
import type { Rezept } from "./typen.ts";

const NUM = String.raw`\d+(?:[.,]\d+)?`;
const BRUCH = String.raw`\d+/\d+`;
const MENGE = new RegExp(
  String.raw`^(?:ca\.\s*)?(?<q>[½¼¾]|\d+\s+${BRUCH}|${BRUCH}(?:\s*[–-]\s*${BRUCH})?|${NUM}(?:\s*[–-]\s*${NUM})?)\s*(?<u>.*)$`,
);

/** "250 g|Mehl" -> ["250 g", "Mehl"]; "|Salz" und "Salz" -> ["", "Salz"]. */
export function splitZutat(zeile: string): [string, string] {
  const i = zeile.indexOf("|");
  return i < 0 ? ["", zeile.trim()] : [zeile.slice(0, i).trim(), zeile.slice(i + 1).trim()];
}

/** "250 g" -> ["250", "g"]; "1,5 kg" -> ["1.5", "kg"]; "etwas" -> ["etwas", ""]. */
export function splitMenge(menge: string): [string, string] {
  const m = MENGE.exec(menge.trim());
  if (!m?.groups) return [menge.trim(), ""];
  return [m.groups.q!.replace(",", "."), m.groups.u!.trim()];
}

/** "Titel.|Text" -> ["Titel.", "Text"]; sonst [undefined, Text]. */
export function splitSchritt(s: string): [string | undefined, string] {
  const i = s.indexOf("|");
  return i < 0 ? [undefined, s.trim()] : [s.slice(0, i).trim(), s.slice(i + 1).trim()];
}

const PORTION = new Set(["portionen", "personen", "stücke", "stück", "ergibt", "pastéis", "pasteis", "kekse"]);
const ZEITFELD: Record<string, "prepTime" | "cookTime" | "totalTime"> = {
  zubereitung: "prepTime",
  vorbereiten: "prepTime",
  backzeit: "cookTime",
  backen: "cookTime",
  garzeit: "cookTime",
  kochzeit: "cookTime",
  gesamtzeit: "totalTime",
};
const NAEHR: Record<string, string> = {
  kcal: "calories",
  fett: "fatContent",
  kohlenhydrate: "carbohydrateContent",
  eiweiß: "proteinContent",
  zucker: "sugarContent",
  ballaststoffe: "fiberContent",
};

// ---------------------------------------------------------------- Cooklang
function cookZutat(zeile: string): string {
  let [menge, name] = splitZutat(zeile);
  // Zusatz abtrennen: "Butter, weich" -> Butter + (weich); "Wasser (lauwarm)" -> Wasser + (lauwarm).
  // Aufzählungen wie "Salz, Pfeffer" bleiben als Name erhalten.
  let note = "";
  const klammer = name.indexOf("(");
  if (klammer >= 0) {
    note = name.slice(klammer).trim();
    name = name.slice(0, klammer).trim();
  } else if (name.split(",").length === 2) {
    const [a, b] = name.split(",").map((x) => x.trim()) as [string, string];
    if (/^\p{Ll}/u.test(b)) {
      name = a;
      note = `(${b})`;
    }
  }
  name = name.replace(/[@#~{}]/g, "");
  if (!menge) return `@${name}{}${note}`;
  const [q, u] = splitMenge(menge);
  return u ? `@${name}{${q}%${u}}${note}` : `@${name}{${q}}${note}`;
}

export function zuCooklang(r: Rezept): string {
  const meta: Record<string, string> = { title: r.title };
  const tags = [...(r.cat ? [r.cat] : []), ...(r.tags ?? [])];
  if (tags.length) meta.tags = tags.join(", ");
  if (r.sub) meta.description = r.sub;
  if (r.src) meta.source = r.src;
  for (const [gross, klein] of r.meta ?? []) {
    const k = klein.toLowerCase();
    meta[PORTION.has(k) ? "servings" : k] = gross;
  }
  const out: string[] = Object.entries(meta).map(([k, v]) => `>> ${k}: ${v}`);
  out.push("");

  const gruppen: { titel: string | null; items: string[] }[] = [];
  let cur: { titel: string | null; items: string[] } = { titel: null, items: [] };
  for (const z of r.ing ?? []) {
    if (z.startsWith("##")) {
      if (cur.titel || cur.items.length) gruppen.push(cur);
      cur = { titel: z.slice(2).trim(), items: [] };
    } else {
      cur.items.push(cookZutat(z));
    }
  }
  if (cur.titel || cur.items.length) gruppen.push(cur);
  if (gruppen.length) {
    out.push("= Zutaten =", "");
    for (const g of gruppen) out.push((g.titel ? `${g.titel}: ` : "") + g.items.join(", ") + ".", "");
  }
  out.push("= Zubereitung =", "");
  for (const s of r.steps ?? []) {
    if (s.startsWith("##")) {
      out.push(`= ${s.slice(2).trim()} =`, "");
      continue;
    }
    const [t, txt] = splitSchritt(s);
    out.push(t ? `${t} ${txt}` : txt, "");
  }
  for (const n of r.notes ?? []) out.push(/^(tipp|hinweis)/i.test(n) ? n : `Hinweis: ${n}`, "");
  return out.join("\n").trimEnd() + "\n";
}

// ------------------------------------------------------------- schema.org
function iso(wert: string): string | null {
  const m = /^(?:ca\.\s*)?(\d+)\s*(Min|Std)\.?$/.exec(wert.trim());
  return m ? `PT${m[1]}${m[2] === "Std" ? "H" : "M"}` : null;
}

type Json = Record<string, unknown>;

export function zuSchemaOrg(r: Rezept): Json {
  const d: Json = { "@context": "https://schema.org", "@type": "Recipe", name: r.title, inLanguage: "de" };
  if (r.sub) d.description = r.sub;
  if (r.cat) d.recipeCategory = r.cat;
  if (r.src) d.citation = r.src;
  if (r.tags?.length) d.keywords = r.tags.join(", ");
  if (r.tags?.includes("Diabetiker-geeignet")) d.suitableForDiet = "https://schema.org/DiabeticDiet";
  if (r.bild && !r.bild.startsWith("data:")) d.image = r.bild;
  for (const [gross, klein] of r.meta ?? []) {
    const k = klein.toLowerCase();
    const feld = ZEITFELD[k];
    if (feld && iso(gross) && !(feld in d)) d[feld] = iso(gross);
    else if (PORTION.has(k) && !("recipeYield" in d)) d.recipeYield = /\D/.test(gross) ? gross : `${gross} ${klein}`;
  }
  d.recipeIngredient = (r.ing ?? [])
    .filter((z) => !z.startsWith("##"))
    .map((z) => splitZutat(z).join(" ").trim());
  const steps: Json[] = [];
  let sektion: { itemListElement: Json[] } | null = null;
  for (const s of r.steps ?? []) {
    if (s.startsWith("##")) {
      sektion = { itemListElement: [] };
      steps.push({ "@type": "HowToSection", name: s.slice(2).trim(), itemListElement: sektion.itemListElement });
      continue;
    }
    const [t, txt] = splitSchritt(s);
    const step: Json = { "@type": "HowToStep", text: t ? `${t} ${txt}` : txt };
    if (t) step.name = t.replace(/\.$/, "");
    (sektion ? sektion.itemListElement : steps).push(step);
  }
  d.recipeInstructions = steps;
  if (r.nut?.length) {
    const n: Json = { "@type": "NutritionInformation" };
    if (r.nutper) n.servingSize = r.nutper;
    for (const [wert, label] of r.nut) {
      const f = NAEHR[label.toLowerCase()];
      if (f) n[f] = f === "calories" && !wert.includes("kcal") ? `${wert} kcal` : wert;
    }
    d.nutrition = n;
  }
  return d;
}
