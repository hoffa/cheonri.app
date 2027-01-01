// Optional offline render. Run node music/render.mjs with ffmpeg installed.
// "After the Rain" — an original slow, six-beat courtyard melody.
import { spawnSync } from "node:child_process";
const rate = 32000;
const beat = 1.32;
// Beat, MIDI pitch, touch, delayed pitch bend in semitones.
/** @type {[beat: number, pitch: number, touch: number, bend?: number][][]} */
const phrases = [
  [
    [0, 50, 0.66],
    [0.58, 57, 0.42],
    [1, 62, 0.76],
    [2.38, 64, 0.5, 1],
    [3, 67, 0.62],
    [4.35, 64, 0.36],
  ],
  [
    [0, 45, 0.48],
    [0.12, 57, 0.68],
    [1.78, 55, 0.41],
    [2, 57, 0.65, 1.6],
    [3.67, 62, 0.54],
  ],
  [
    [0, 43, 0.6],
    [0.55, 55, 0.46],
    [1.49, 62, 0.61],
    [2.8, 67, 0.58],
    [3, 69, 0.57],
    [4.12, 67, 0.44, -0.6],
  ],
  [
    [0, 50, 0.64],
    [0.24, 62, 0.72],
    [1.22, 64, 0.42],
    [2.4, 57, 0.48],
    [3, 55, 0.38],
    [3.87, 50, 0.41],
  ],
  [
    [0, 50, 0.53],
    [1.04, 57, 0.45],
    [1.54, 62, 0.62],
    [2.66, 64, 0.39, 0.9],
    [3.04, 67, 0.6],
    [4.32, 69, 0.37],
  ],
  [
    [0, 48, 0.53],
    [0.19, 60, 0.59],
    [1.15, 67, 0.49],
    [2.1, 64, 0.56, 1],
    [3.25, 62, 0.51],
    [4.04, 60, 0.36],
  ],
  [
    [0, 43, 0.55],
    [0.85, 55, 0.39],
    [1.37, 57, 0.52, 1.7],
    [2.85, 62, 0.68],
    [3, 67, 0.44],
    [4.2, 64, 0.38],
  ],
  [
    [0, 45, 0.47],
    [0.21, 57, 0.58],
    [1.36, 55, 0.45],
    [2.02, 50, 0.69],
    [2.16, 62, 0.43],
  ],
];
const samples = new Float32Array(Math.round(rate * beat * 6 * phrases.length));
let seed = 407;

function noise() {
  seed = (seed * 16807) % 2147483647;

  return seed / 1073741824 - 1;
}

/**
 * @param {number} start
 * @param {number} note
 * @param {number} touch
 */
function pluck(start, note, touch, bend = 0) {
  const hz = 440 * 2 ** ((note - 69) / 12);
  const at = Math.round((start * beat + 0.12 + 0.018 * noise()) * rate);
  let phase = 0;
  const life = note < 54 ? 1.14 : 0.81;
  const pick = 0.15 + noise() * 0.024;
  for (let i = 0; i < rate * 4.6; i++) {
    const t = i / rate;
    const press = Math.max(0, t - 0.22);
    const shift = bend * (1 - Math.exp(-press * 7)) * Math.exp(-press * 1.55);
    const vibrato =
      Math.sin(2 * Math.PI * 4.6 * t) * Math.min(0.11, press * 0.32);
    phase +=
      ((2 * Math.PI * hz) / rate) *
      2 ** ((shift + vibrato + 0.19 * Math.exp(-t * 38)) / 12);
    let tone = noise() * 0.08 * Math.exp(-110 * t);
    for (let h = 1; h <= 10; h++) {
      const partial = Math.sin(pick * Math.PI * h) / h ** 1.22;
      tone +=
        partial *
        Math.sin(phase * h * (1 + 0.000076 * h * h)) *
        Math.exp((-t * (1 + 0.32 * (h - 1))) / life);
    }

    const attack = 1 - Math.exp(-t * 390);
    const index = (at + i) % samples.length;
    samples[index] =
      (samples[index] ?? 0) +
      tone * touch * attack * Math.min(1, (4.6 - t) * 6);
  }
}

phrases.forEach((notes, i) => {
  for (const [when, ...note] of notes) {
    pluck(i * 6 + when, ...note);
  }
});
// Quiet early reflections and diffuse decay, wrapped over the loop seam.
const mix = samples.slice();
for (let i = 0; i < 52; i++) {
  const delay = Math.floor(rate * (0.042 + i * 0.019 + 0.007 * noise()));
  const level = 0.068 * Math.exp(-i * 0.082) * Math.sign(noise());
  for (let j = 0; j < samples.length; j++) {
    const index = (j + delay) % mix.length;
    mix[index] = (mix[index] ?? 0) + level * (samples[j] ?? 0);
  }
}

const result = spawnSync(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-y",
    "-f",
    "f32le",
    "-ar",
    String(rate),
    "-ac",
    "1",
    "-i",
    "pipe:0",
    "-af",
    "volume=-8dB",
    "-map_metadata",
    "-1",
    "-b:a",
    "64k",
    "public/after-rain.mp3",
  ],
  { input: mix },
);
if (result.status !== 0) {
  throw result.error ?? new Error(result.stderr.toString());
}
