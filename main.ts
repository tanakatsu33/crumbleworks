// The hand-in is a deterministic copy of the offline workshop and its browser photographs.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';
const repository = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps: DossierCaps = {
 text_max_bytes: 163840,
 screenshots: { max: 4, max_bytes: 262144 },
 game_max_files: 993,
 game_max_bytes: 50331648,
 game_path_max_bytes: 1000,
};
mkdirSync(output, { recursive: true });
for (const directory of ['game', 'screenshots']) {
 cpSync(join(repository, directory), join(output, directory), { recursive: true });
}
try {
 const dossier = buildDossier(output, caps);
 writeFileSync(join(output, 'dossier.json'), dossier);
} catch (error) {
 console.error('CrumbleWorks hand-in refused:', error instanceof Error ? error.message : error);
 process.exitCode = 1;
}
