/** Rezepte für die Seiten (läuft nur auf dem Server, beim Bauen). */
import { ladeVerzeichnis, standardPfad, type GeladenesRezept } from "../src/laden.ts";

/** Alle Rezepte aus daten/rezepte/ (sonst daten/beispiel/), nach Dateiname sortiert. Der Slug ist der Dateiname. */
export function ladeAlle(): GeladenesRezept[] {
  return ladeVerzeichnis(standardPfad());
}
