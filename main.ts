// Brinewick Cove's hand-in program (Node 22, standard library only). The grader runs it with this
// repository read-only and an empty output directory: it copies the playable game (game/) and its
// screenshots (screenshots/) there and writes dossier.json, the summary the judge reads, with the
// kit's vendored library. Nothing here reads the network, the clock or anything outside the repository,
// so two runs write the same bytes.
//
// Locally: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repo = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The scorer's caps for this bounty: only text_max_bytes changes the dossier's bytes; the rest refuse early. */
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Checks what the gate checks before anything is written, so a mistake reads plainly here. */
function preflight(): string[] {
  const problems: string[] = [];
  if (!existsSync(join(repo, 'game', 'index.html'))) problems.push('game/index.html is missing');
  const shotsDir = join(repo, 'screenshots');
  const shots = existsSync(shotsDir) ? readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort() : [];
  if (shots.length < 3 || shots.length > 4) problems.push(`screenshots/ must hold 3 or 4 images, it holds ${shots.length}`);
  for (const name of shots) {
    if (!/\.(png|jpe?g)$/i.test(name)) problems.push(`screenshots/${name} is not a PNG or JPEG`);
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > CAPS.screenshots!.max_bytes!) problems.push(`screenshots/${name} is ${bytes} bytes, over 256 KiB`);
  }
  return problems;
}

const problems = preflight();
if (problems.length > 0) {
  console.error(`main.ts: not handing in:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(repo, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(repo, 'screenshots'), join(out, 'screenshots'), { recursive: true });

try {
  const dossier = buildDossier(out, CAPS);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = readdirSync(join(out, 'screenshots')).filter((name) => !name.startsWith('.')).length;
  console.log(`main.ts: handed in game/ with ${shots} screenshots and a dossier of ${dossier.byteLength} bytes`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: buildDossier refused the entry: ${err.message}`);
  process.exitCode = 1;
}
