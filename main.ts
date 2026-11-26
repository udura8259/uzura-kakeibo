// Entry point for the household budget site (Node 22, standard library only).
//
// What it does: copies the static site in app/ and the screenshots in
// screenshots/ next to this file into the output directory, then writes
// dossier.json there with the vendored make.fun library. The grader runs
// `node main.ts` with MAKEFUN_OUTPUT_DIR set (or /output by default) and
// judges the site from that output: the screenshots, the first load's
// files and bytes, and the source outline in the dossier.
//
// The site itself is plain static files — index.html plus ES modules and
// CSS, no build step, no network requests — so it runs offline in a
// desktop or phone browser from its own files. Leave
// vendor/makefun-frontend.ts untouched: the scorer requires dossier.json
// to be byte for byte what its own copy of that library writes.
//
// Local check:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The static site.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });

// The screenshots the judge sees (at most 4, each at most 256 KiB;
// the first by name is the cover).
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The dossier: same caps the scorer enforces (reference/gate.json), so a
// site that passes here is not refused there for size.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
