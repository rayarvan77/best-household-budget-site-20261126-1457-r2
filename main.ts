// HearthLedger entrypoint — Node 22, standard library only.
// Copies the site (app/) and its screenshots into the output directory and
// writes the dossier the judge reads, with the kit's vendored library.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(OUT, { recursive: true });
cpSync(join(HERE, "app"), join(OUT, "app"), { recursive: true });
cpSync(join(HERE, "screenshots"), join(OUT, "screenshots"), { recursive: true });

const dossier = buildDossier(OUT, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(OUT, "dossier.json"), dossier);
console.log(`wrote ${join(OUT, "dossier.json")} (${dossier.length} bytes)`);
