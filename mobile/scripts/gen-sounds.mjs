// Generates the app's small sound effects as 16-bit mono WAV files.
// Run with: node scripts/gen-sounds.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 44100;
const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sounds');
mkdirSync(outDir, { recursive: true });

function toWav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), i * 2));
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

function buffer(seconds) {
  return new Float32Array(Math.ceil(seconds * RATE));
}

// Soft bell: sine + a little octave shimmer with an exponential decay.
function addBell(buf, start, freq, dur, gain = 0.5) {
  const s0 = Math.floor(start * RATE);
  const n = Math.floor(dur * RATE);
  for (let i = 0; i < n && s0 + i < buf.length; i++) {
    const t = i / RATE;
    const attack = Math.min(1, t / 0.006);
    const env = attack * Math.exp(-t * (5 / dur));
    const v =
      Math.sin(2 * Math.PI * freq * t) * 0.7 +
      Math.sin(2 * Math.PI * freq * 2 * t) * 0.2 +
      Math.sin(2 * Math.PI * freq * 3.01 * t) * 0.1;
    buf[s0 + i] += v * env * gain;
  }
}

// Bubbly "pop": fast upward pitch sweep.
function pop() {
  const buf = buffer(0.16);
  let phase = 0;
  for (let i = 0; i < buf.length; i++) {
    const t = i / RATE;
    const f = 380 + 1400 * (t / 0.16) ** 0.6;
    phase += (2 * Math.PI * f) / RATE;
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 28);
    buf[i] = Math.sin(phase) * env * 0.7;
  }
  return buf;
}

// Happy arpeggio C6 E6 G6 C7 with sparkle on top.
function success() {
  const buf = buffer(1.1);
  [1046.5, 1318.5, 1568.0, 2093.0].forEach((f, i) => addBell(buf, i * 0.085, f, 0.7, 0.38));
  addBell(buf, 0.36, 3136, 0.5, 0.12);
  return buf;
}

// Gentle two-note "your turn" chime.
function prompt() {
  const buf = buffer(0.7);
  addBell(buf, 0, 783.99, 0.5, 0.42);
  addBell(buf, 0.13, 1174.66, 0.55, 0.38);
  return buf;
}

// Light UI tap.
function tap() {
  const buf = buffer(0.08);
  addBell(buf, 0, 1760, 0.08, 0.35);
  return buf;
}

// Big finale fanfare for the end of a challenge.
function fanfare() {
  const buf = buffer(1.8);
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
  const times = [0, 0.11, 0.22, 0.33, 0.5, 0.6, 0.72];
  notes.forEach((f, i) => addBell(buf, times[i], f, i === notes.length - 1 ? 1.0 : 0.45, 0.33));
  addBell(buf, 0.72, 1046.5, 1.0, 0.2);
  addBell(buf, 0.72, 1568.0, 1.0, 0.16);
  return buf;
}

const sounds = { pop, success, prompt, tap, fanfare };
for (const [name, fn] of Object.entries(sounds)) {
  writeFileSync(join(outDir, `${name}.wav`), toWav(fn()));
  console.log(`wrote assets/sounds/${name}.wav`);
}
