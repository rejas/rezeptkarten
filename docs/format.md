# Rezeptformat (JSON)

Im Ordner `daten/rezepte/` liegt ein Rezept (JSON-Objekt) pro Datei, der Dateiname ist der Slug. Die Befehle nehmen auch eine einzelne Datei mit einer Liste von Rezepten. Der Typ steht in `src/typen.ts`. Unbekannte Felder (z. B. Tippfehler) und falsche Typen werden beim Laden gemeldet.

| Feld | Pflicht | Bedeutung |
|---|---|---|
| `title` | ja | Titel |
| `cat` | nein | Kategorie (Kopfzeile der Karte) |
| `sub` | nein | Untertitel / Beschreibung |
| `tags` | nein | Liste von Marken, z. B. `["Diabetiker-geeignet"]`. Stehen als Marke in der Kopfzeile der Karte und werden gesucht. |
| `src` | nein | Quelle (Fußzeile) |
| `foot` | nein | Text links in der Fußzeile |
| `bild` | nein | Bild im Kopfbereich: Dateipfad, URL oder `data:`-URL |
| `fname` | nein | Dateiname für die Ausgabe (sonst der Titel) |
| `meta` | nein | `[["8","Stücke"],["45 Min.","Backzeit"]]` Leiste unter dem Kopf |
| `ing` | nein | Zutaten, siehe unten |
| `steps` | nein | Schritte, siehe unten |
| `notes` | nein | Hinweise (Kasten) |
| `nut` / `nutper` | nein | Nährwerte `[["434","kcal"],["6 g","Fett"]]` und Bezug, z. B. `pro Portion` |

## Zutaten (`ing`)

- `"250 g|Mehl"` Menge und Name, getrennt durch `|`
- `"|Salz"` oder `"Salz"` ohne Menge
- `"##Teig"` Zwischenüberschrift

## Schritte (`steps`)

- `"Teig kneten.|Mehl, Butter ..."` Kurztitel und Text
- `"Nur Text"` ohne Titel
- `"##Füllung"` Zwischenüberschrift (wird nicht nummeriert)

## Zuordnung zu den Exportformaten

| Feld | Cooklang | schema.org |
|---|---|---|
| `title` | `>> title:` | `name` |
| `cat` | `>> tags:` | `recipeCategory` |
| `sub` | `>> description:` | `description` |
| `tags` | `>> tags:` (nach der Kategorie) | `keywords`; `"Diabetiker-geeignet"` setzt zusätzlich `suitableForDiet: DiabeticDiet` |
| `src` | `>> source:` | `citation` |
| `meta` Portionen, Personen, Stück(e), Ergibt | `>> servings:` | `recipeYield` |
| `meta` Zubereitung, Vorbereiten | `>> zubereitung:` usw. | `prepTime` (ISO, z. B. `PT30M`) |
| `meta` Backzeit, Backen, Garzeit, Kochzeit | `>> backzeit:` usw. | `cookTime` |
| `meta` Gesamtzeit | `>> gesamtzeit:` | `totalTime` |
| `ing` | `@Name{Menge%Einheit}` in Abschnitt „Zutaten“ | `recipeIngredient` (Text) |
| `ing` mit `##` | Zeilenpräfix „Teig:“ | (verliert die Gruppen) |
| `steps` | Absätze | `HowToStep`, `##` wird `HowToSection` |
| `nut` | nicht abgebildet | `nutrition` |

Andere `meta`-Einträge (z. B. Temperatur) stehen in Cooklang als Metadaten und fehlen bei schema.org.

Zeiten werden nur übernommen, wenn sie eindeutig sind (`30 Min.`, `1 Std.`). Bereiche wie `25–30 Min.` bleiben in Cooklang als Text und fehlen bei schema.org.
