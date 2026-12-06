/** Unterpfad der Seite, z. B. "/rezeptkarten" bei rejas.github.io/rezeptkarten; leer bei eigener Domain. Wird beim Build über BASE_PATH gesetzt. */
export const BASIS = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Hängt den Unterpfad an einen absoluten Link (nötig, weil einfache <a>-Tags basePath nicht kennen). */
export function mitBasis(basis: string, pfad: string): string {
  return basis + pfad;
}

export const link = (pfad: string): string => mitBasis(BASIS, pfad);
