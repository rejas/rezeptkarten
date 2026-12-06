/** Suche und Kategorie-Filter für die Übersicht. */

/** Ein Rezept in der Übersicht. `zutaten` enthält nur die Namen der Zutaten, ohne Mengen und Gruppen. */
export interface Eintrag {
  slug: string;
  title: string;
  cat: string;
  zutaten: string[];
  tags: string[];
}

/** Filtert nach Suchtext (Titel, Kategorie, Tag, Zutat; ohne Groß-/Kleinschreibung), Kategorie und Tag (null = alle). Alles zusammen gilt als "und". */
export function filtere(eintraege: Eintrag[], suche: string, kategorie: string | null, tag: string | null = null): Eintrag[] {
  const q = suche.trim().toLowerCase();
  return eintraege.filter(
    (e) =>
      (kategorie === null || e.cat === kategorie) &&
      (tag === null || e.tags.includes(tag)) &&
      (q === "" || [e.title, e.cat, ...e.tags, ...e.zutaten].some((t) => t.toLowerCase().includes(q))),
  );
}
