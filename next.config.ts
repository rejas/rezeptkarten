import type { NextConfig } from "next";

const config: NextConfig = {
  // Statische Seiten in out/: kein Server nötig.
  output: "export",
  trailingSlash: true,
  typescript: { tsconfigPath: "tsconfig.next.json" },
};

export default config;
