/** Ein Paar aus Wert und Beschriftung, z. B. ["45 Min.", "Backzeit"]. */
export type Paar = [string, string];

/** Ein Rezept. Nur `title` ist Pflicht. Das Format ist in docs/format.md beschrieben. */
export interface Rezept {
  title: string;
  /** Kategorie, steht in der Kopfzeile der Karte und gruppiert die Übersicht. */
  cat?: string;
  sub?: string;
  /** Marken wie "Diabetiker-geeignet"; stehen auf der Karte und in Suche und Exporten. */
  tags?: string[];
  /** Quelle, steht in der Fußzeile. */
  src?: string;
  foot?: string;
  /** Bild im Kopfbereich: Dateipfad, URL oder data:-URL. */
  bild?: string;
  /** Dateiname für die Ausgabe (ohne Endung). Sonst wird der Titel verwendet. */
  fname?: string;
  /** Leiste unter dem Kopf: [["8","Stücke"],["45 Min.","Backzeit"]]. */
  meta?: Paar[];
  /** "250 g|Mehl", "|Salz", "Salz" oder "##Überschrift". */
  ing?: string[];
  /** "Titel.|Text", "Nur Text" oder "##Zwischenüberschrift". */
  steps?: string[];
  notes?: string[];
  /** Nährwerte, nur wenn die Quelle sie nennt: [["434","kcal"],["6 g","Fett"]]. */
  nut?: Paar[];
  /** Bezug der Nährwerte, z. B. "pro Portion". */
  nutper?: string;
}
