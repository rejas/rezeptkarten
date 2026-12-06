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
