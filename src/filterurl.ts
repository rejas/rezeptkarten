/** Filterzustand der Übersicht; wird in der Adresse gespeichert, damit Vor/Zurück ihn behält. */
export interface Filter {
  suche: string;
  kategorie: string | null;
  tag: string | null;
}

/** Liefert die Parameter ohne führendes Zeichen ("" wenn kein Filter aktiv ist). */
export function filterZuUrl(f: Filter): string {
  const p = new URLSearchParams();
  if (f.suche) p.set("q", f.suche);
  if (f.kategorie) p.set("kat", f.kategorie);
  if (f.tag) p.set("tag", f.tag);
  return p.toString();
}

/** Liest Filter aus `location.search` oder `location.hash` (führendes ? oder # erlaubt). */
export function filterAusUrl(s: string): Filter {
  const p = new URLSearchParams(s.replace(/^[?#]/, ""));
  return { suche: p.get("q") ?? "", kategorie: p.get("kat") || null, tag: p.get("tag") || null };
}

/** Entfernt Kategorie und Tag, die nicht (mehr) vorkommen, damit eine alte Adresse nie eine leere Seite ohne aktiven Filter-Chip erzeugt. */
export function bereinige(f: Filter, kategorien: string[], tags: string[]): Filter {
  return { suche: f.suche, kategorie: f.kategorie !== null && kategorien.includes(f.kategorie) ? f.kategorie : null, tag: f.tag !== null && tags.includes(f.tag) ? f.tag : null };
}
