import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Die Karte ist eine A4-Druckvorlage (statischer Export, kein next/image): <img> ist Absicht.
    files: ["app/_komponenten/Karte.tsx"],
    rules: { "@next/next/no-img-element": "off" },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", ".vorlage-build/**", "ausgabe/**", "vorlage/**", "node_modules/**"]),
]);
