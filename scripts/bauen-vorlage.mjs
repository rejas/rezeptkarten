// Baut vorlage/Rezeptkarte-Vorlage.html: eine einzige HTML-Datei ohne Abhängigkeiten.
// 1. TypeScript -> JavaScript (tsc), 2. Module zu einem Skript zusammenfügen, 3. in die Vorlage einsetzen.
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const build = join(root, ".vorlage-build");
const tsc = createRequire(import.meta.url).resolve("typescript/bin/tsc");

rmSync(build, { recursive: true, force: true });
execFileSync(process.execPath, [tsc, "-p", join(root, "tsconfig.vorlage.json")], { cwd: root, stdio: "inherit" });

// Reihenfolge: erst karte.js (keine Importe), dann vorlage.js. Import-Zeilen entfernen, "export " streichen.
const teile = ["karte.js", "vorlage/vorlage.js"].map((f) =>
  readFileSync(join(build, f), "utf-8")
    .replace(/^import\s[^;]*;\s*$/gm, "")
    .replace(/^export\s+(?=(const|let|function|class|interface|type)\b)/gm, "")
    .replace(/^export\s*\{[^}]*\};?\s*$/gm, ""),
);
const skript = `(() => {\n${teile.join("\n")}\n})();`.replace(/<\/script/gi, "<\\/script");
const daten = ("[" + readFileSync(join(root, "daten", "beispiel", "apfelkuchen.json"), "utf-8").trim() + "]").replace(/</g, "\\u003c");

const html = readFileSync(join(root, "vorlage", "vorlage.template.html"), "utf-8")
  .replace("{{DATEN}}", () => daten)
  .replace("{{SKRIPT}}", () => skript);
const ziel = join(root, "vorlage", "Rezeptkarte-Vorlage.html");
writeFileSync(ziel, html);
rmSync(build, { recursive: true, force: true });
console.log("Geschrieben:", ziel);
