// PERIAPSIS — submission driver. Copies game/ and screenshots/ from beside this
// file to the output directory and writes /output/dossier.json with the vendored
// make.fun library (vendor/makefun-game.ts, unchanged). Run it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUT_DIR ?? '/output';

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of
// game files in all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = ['1-cover', '2-depart', '3-chart', '4-debrief'];
  console.log(`PERIAPSIS: dossier.json written, ${dossier.length.toLocaleString('en-US')} bytes.`);
  console.log(`PERIAPSIS: game/ + ${shots.length} screenshots copied to ${out}.`);
} catch (err) {
  if (err instanceof DossierError) {
    // buildDossier stops at its first refusal; name it plainly and exit 1 so a
    // local run (above) is where it is read before anyone submits.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    try {
      const shotDir = join(out, 'screenshots');
      if (existsSync(shotDir)) {
        for (const name of readdirSync(shotDir).sort()) {
          const bytes = statSync(join(shotDir, name)).size;
          console.error(`  screenshots/${name}: ${bytes.toLocaleString('en-US')} bytes (max 262,144)`);
        }
      }
    } catch {
      // The refusal above is the report; a missing screenshots dir adds nothing.
    }
    process.exitCode = 1;
  } else {
    throw err;
  }
}
