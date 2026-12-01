// Sunpatch Garden — make.fun hand-in program (Node 22, standard library only).
//
// What this does: the playable game lives in the game/ folder beside this file
// (plain HTML plus ES modules, loaded offline by a desktop browser). Running
// this program stages that folder and the screenshots/ folder into /output,
// then asks the kit's vendored buildDossier to summarise them into
// /output/dossier.json — the document the judge reads, screenshots first,
// then an outline of the source. vendor/makefun-game.ts is the kit's copy,
// byte for byte unchanged, so the grader rebuilds the identical dossier.
//
// Local runs: `node serve.ts` serves the game at http://localhost:8080.
// Outside the grader, point MAKEFUN_OUTPUT_DIR at a scratch folder instead
// of /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirrored from the scorer so a local run refuses exactly what the
// grader would: at most 993 entries and 48 MiB under game/, paths at most
// 1000 bytes, at most 4 screenshots of at most 256 KiB each, and the
// dossier text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`main.ts: wrote dossier.json (${dossier.byteLength} bytes) for Sunpatch Garden`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; a local run is where you read why.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
