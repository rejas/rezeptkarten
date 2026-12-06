import type { NextConfig } from "next";

const config: NextConfig = {
  // Statische Seiten in out/: kein Server nötig.
  output: "export",
  trailingSlash: true,
  // Bei Veröffentlichung unter einem Unterpfad (z. B. /rezeptkarten) über NEXT_PUBLIC_BASE_PATH setzen; auf eigener Domain leer lassen.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  typescript: { tsconfigPath: "tsconfig.next.json" },
};

export default config;
