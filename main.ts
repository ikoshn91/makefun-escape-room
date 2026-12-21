// Kuil Nusantara — build step for the make.fun entry.
// Copies game/ and screenshots/ from this repo into the output directory
// (MAKEFUN_OUTPUT_DIR, default /output) and writes dossier.json there
// using the vendored make.fun dossier builder. Fully deterministic:
// two runs produce byte-identical output trees.

import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy a directory tree in sorted order so the result never depends on
// filesystem enumeration order.
function copyTree(fromDir: string, toDir: string): number {
  mkdirSync(toDir, { recursive: true });
  let copied = 0;
  const entries = readdirSync(fromDir, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const from = join(fromDir, entry.name);
    const to = join(toDir, entry.name);
    if (entry.isDirectory()) copied += copyTree(from, to);
    else if (entry.isFile()) {
      copyFileSync(from, to);
      copied += 1;
    }
  }
  return copied;
}

const gameFiles = copyTree(join(repoDir, 'game'), join(outputDir, 'game'));
const shotFiles = copyTree(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'));

const dossier = buildDossier(repoDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

console.log(
  `kuil-nusantara: copied ${gameFiles} game files and ${shotFiles} screenshots, ` +
  `wrote dossier.json (${dossier.length} bytes) to ${outputDir}`,
);
