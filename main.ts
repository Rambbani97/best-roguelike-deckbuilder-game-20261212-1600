// Orchard of Iron — build entry point.
// Copies game/ and screenshots/ into the output directory and writes dossier.json
// using buildDossier from the vendored makefun game library.
import { cpSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";
const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const gameSource = join(repoRoot, "game");
const screenshotsSource = join(repoRoot, "screenshots");
mkdirSync(outputDir, { recursive: true });
cpSync(gameSource, join(outputDir, "game"), { recursive: true });
if (existsSync(screenshotsSource)) {
  cpSync(screenshotsSource, join(outputDir, "screenshots"), { recursive: true });
}
const dossierBytes = buildDossier(repoRoot, {
  text_max_bytes: 1572864,
  screenshots: { max: 4, max_bytes: 262144 },
});
writeFileSync(join(outputDir, "dossier.json"), dossierBytes);
console.log("Orchard of Iron build complete: game and screenshots copied, dossier.json written (" + dossierBytes.length + " bytes).");
