// Regression test for the finger-counting rules.
// Runs the exact COUNTING_JS shipped in the app against MediaPipe world
// landmarks captured from real hand photos (orig / mirrored / rotated).
// Run with: npm run test:counting
// Fixtures were produced by scripts/fixtures/dump_landmarks.py (MediaPipe Python,
// same hand_landmarker.task model) from MediaPipe's public sample photos.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'src/detector/detectorHtml.ts'), 'utf8');
const match = src.match(/export const COUNTING_JS = `([\s\S]*?)`;/);
if (!match) throw new Error('COUNTING_JS not found');
const extendedFingers = new Function(`${match[1]}; return extendedFingers;`)();

const cases = JSON.parse(readFileSync(join(root, 'scripts/fixtures/hand-landmarks.json'), 'utf8'));
let pass = 0;
for (const c of cases) {
  const flags = c.world.map(extendedFingers);
  const got = flags.reduce((s, f) => s + f.filter(Boolean).length, 0);
  const ok = got === c.exp;
  if (ok) pass++;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(28)} expected ${String(c.exp).padStart(2)}  got ${String(got).padStart(2)}`);
}
console.log(`\n${pass}/${cases.length} passed`);
process.exit(pass === cases.length ? 0 : 1);
