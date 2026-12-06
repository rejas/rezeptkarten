import { splitZutat } from "../src/exporte.ts";
import type { Eintrag } from "../src/suche.ts";
import { ladeAlle } from "./_daten.ts";
import { Uebersicht } from "./_komponenten/Uebersicht.tsx";

export default function Uebersichtsseite() {
  const eintraege: Eintrag[] = ladeAlle().map(({ slug, rezept: r }) => ({
    slug,
    title: r.title,
    cat: r.cat ?? "Ohne Kategorie",
    tags: r.tags ?? [],
    zutaten: (r.ing ?? []).filter((z) => !z.startsWith("##")).map((z) => splitZutat(z)[1]),
  }));
  return <Uebersicht eintraege={eintraege} />;
}
