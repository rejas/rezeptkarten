/** URL-tauglicher Name aus einem Titel: Kleinbuchstaben, Umlaute aufgelöst, Sonderzeichen als "-". */
export function slug(titel: string): string {
  const s = titel
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || "rezept";
}
