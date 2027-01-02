// Optional offline render. Run node music/render.mjs with ffmpeg installed.
// "The Persimmon Thief" — an original courtyard tune in a lilting 6/8.
import { spawnSync } from "node:child_process";
const rate = 32000;
const beat = 0.32;
const bar = 6;

// A short plucked question, answered a little higher by the flute.
// Times and lengths are in eighth notes. Pitches are MIDI notes.
/** @typedef {[at: number, pitch: number, touch: number, bend?: number]} Pluck */
/** @typedef {[at: number, pitch: number, length: number, scoop?: number]} Breath */
/** @typedef {{bass: number, strings: Pluck[], flute?: Breath[]}} Measure */
/** @type {Measure} */
const skip = {
  bass: 48,
  strings: [
    [0, 64, 0.74],
    [1, 67, 0.57],
    [1.82, 69, 0.31],
    [2.15, 67, 0.56],
    [3, 72, 0.72, 0.38],
    [5, 69, 0.4],
  ],
};
/** @type {Measure[]} */
const paws = [
  skip,
  {
    bass: 43,
    strings: [
      [0, 67, 0.65],
      [1, 64, 0.46],
      [3, 62, 0.57, 1.5],
    ],
    flute: [
      [4, 76, 0.54],
      [5, 74, 0.56],
    ],
  },
  {
    bass: 45,
    strings: [
      [0, 60, 0.49],
      [3.1, 64, 0.44],
      [5, 60, 0.38],
    ],
    flute: [
      [0, 72, 1.7, -0.7],
      [2, 69, 0.65],
      [3, 67, 1.35],
    ],
  },
  {
    bass: 43,
    strings: [
      [0, 62, 0.63],
      [0.95, 64, 0.48],
      [2, 62, 0.32],
      [3, 55, 0.58],
      [5.45, 60, 0.32],
    ],
  },
];
/** @type {Measure[]} */
const hop = [
  skip,
  {
    bass: 45,
    strings: [
      [0, 67, 0.6],
      [1, 69, 0.42],
      [1.6, 72, 0.46],
      [3, 76, 0.55],
      [4, 72, 0.4],
    ],
  },
  {
    bass: 50,
    strings: [
      [0, 57, 0.49],
      [3, 62, 0.44],
    ],
    flute: [
      [0, 74, 1.65, -1.2],
      [2, 72, 0.56],
      [3, 69, 1.1],
      [4.6, 67, 0.8],
    ],
  },
  {
    bass: 48,
    strings: [
      [0, 60, 0.68],
      [0.14, 64, 0.47],
      [1.88, 55, 0.35],
      [3, 60, 0.52, 0.25],
    ],
  },
];
/** @type {Measure[]} */
const hide = [
  {
    bass: 41,
    strings: [
      [0, 60, 0.46],
      [3, 57, 0.54],
    ],
    flute: [
      [0.5, 69, 1.4],
      [2, 72, 0.79],
      [3, 76, 1.8, -0.65],
    ],
  },
  {
    bass: 48,
    strings: [
      [0, 55, 0.4],
      [2, 60, 0.37],
      [3, 64, 0.55, 1.65],
      [5, 67, 0.37],
    ],
    flute: [
      [0, 74, 0.61],
      [1, 72, 1.3],
    ],
  },
  {
    bass: 45,
    strings: [
      [0, 57, 0.41],
      [3, 60, 0.5],
    ],
    flute: [
      [0, 69, 0.54],
      [1, 69, 0.49],
      [2, 67, 0.57],
      [3, 64, 1.62, -0.4],
    ],
  },
  {
    bass: 43,
    strings: [
      [0, 55, 0.62],
      [1.4, 62, 0.38],
      [2, 64, 0.45],
      [3, 67, 0.55],
      [4, 62, 0.35],
    ],
  },
];
/** @type {Measure[]} */
const tiptoe = [
  {
    bass: 45,
    strings: [
      [1, 57, 0.58],
      [2, 60, 0.4],
      [3, 64, 0.55],
      [4.6, 62, 0.31],
    ],
  },
  {
    bass: 41,
    strings: [
      [0, 60, 0.52, 0.6],
      [3, 57, 0.41],
    ],
    flute: [
      [3.55, 69, 0.51],
      [4.55, 72, 0.61],
    ],
  },
  {
    bass: 43,
    strings: [
      [0, 55, 0.53],
      [2, 62, 0.45],
    ],
    flute: [
      [0, 74, 1.39, -1.4],
      [2, 72, 0.55],
      [3, 67, 0.74],
    ],
  },
  {
    bass: 48,
    strings: [
      [0, 60, 0.57],
      [0.16, 67, 0.42],
      [3.65, 55, 0.27],
      [4.6, 60, 0.35],
      [5.45, 62, 0.38],
    ],
  },
];
// The flute steals the opening lick, then lands a beat early.
/** @type {Measure[]} */
const chase = [
  {
    bass: 48,
    strings: [
      [0, 60, 0.37],
      [3, 64, 0.36],
    ],
    flute: [
      [0, 76, 0.74],
      [1, 79, 0.59],
      [1.78, 81, 0.41],
      [2.23, 79, 0.55],
      [3, 76, 1.34, -1.25],
    ],
  },
  {
    bass: 43,
    strings: [
      [0, 62, 0.48, 1.8],
      [2, 67, 0.5],
      [3, 69, 0.51],
      [3.65, 67, 0.32],
      [4, 64, 0.53],
    ],
    flute: [[5, 74, 0.48]],
  },
  {
    bass: 45,
    strings: [
      [0, 60, 0.45],
      [2, 64, 0.38],
      [3, 69, 0.5, 1.3],
    ],
    flute: [
      [0, 72, 0.64],
      [1.02, 72, 0.49],
      [1.83, 72, 0.43],
      [2.42, 69, 0.66],
    ],
  },
  {
    bass: 43,
    strings: [
      [0, 55, 0.52],
      [0.19, 62, 0.42],
      [3.56, 57, 0.4],
      [4, 60, 0.48],
      [5.32, 62, 0.46],
    ],
  },
];
const phrases = [
  ...paws,
  ...hop,
  ...hide,
  ...paws,
  ...tiptoe,
  ...chase,
  ...hop,
  ...tiptoe,
];
const samples = new Float32Array(
  Math.round(rate * beat * bar * phrases.length),
);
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
  const at = Math.round((start * beat + 0.012 + 0.009 * noise()) * rate);
  let phase = 0;
  const life = note < 54 ? 0.43 : 0.235;
  const pick = 0.15 + noise() * 0.024;
  for (let i = 0; i < rate * 2.6; i++) {
    const t = i / rate;
    const press = Math.max(0, t - 0.068);
    const shift = bend * (1 - Math.exp(-press * 23)) * Math.exp(-press * 5);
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
      tone * touch * attack * Math.min(1, (2.6 - t) * 6);
  }
}

// A breathy danso-like reply. Let the pitch settle before the vibrato enters.
/** @param {number} start @param {number} note @param {number} length */
function flute(start, note, length, scoop = -0.35) {
  const duration = length * beat;
  const hz = 440 * 2 ** ((note - 69) / 12);
  const at = Math.round((start * beat + 0.024) * rate);
  let phase = 0;
  let air = 0;
  for (let i = 0; i < duration * rate; i++) {
    const t = i / rate;
    const wobble = 0.12 * Math.sin(2 * Math.PI * 5.3 * t) * Math.min(1, t * 3);
    phase +=
      ((2 * Math.PI * hz) / rate) *
      2 ** ((scoop * Math.exp(-t * 25) + wobble) / 12);
    air = air * 0.77 + noise() * 0.23;
    const tone =
      Math.sin(phase) +
      0.14 * Math.sin(2 * phase) +
      0.075 * Math.sin(3 * phase);
    const envelope = Math.min(1, t / 0.042, (duration - t) / 0.075);
    const index = (at + i) % samples.length;
    samples[index] =
      (samples[index] ?? 0) +
      0.121 * envelope * (tone + air * (0.12 + 0.4 * Math.exp(-t * 30)));
  }
}

// Muted skin and stick accents suggest the two sides of a janggu.
/** @param {number} start @param {boolean} stick @param {number} strength */
function tap(start, stick, strength) {
  const at = Math.round((start * beat + 0.012) * rate);
  for (let i = 0; i < 0.24 * rate; i++) {
    const t = i / rate;
    const phase =
      2 * Math.PI * ((stick ? 436 : 104) * t + 0.56 * (1 - Math.exp(-85 * t)));
    const hit =
      Math.sin(phase) +
      0.43 * Math.sin(phase * 1.53) +
      noise() * 0.56 * Math.exp(-80 * t);
    const index = (at + i) % samples.length;
    samples[index] =
      (samples[index] ?? 0) +
      strength *
        hit *
        (1 - Math.exp(-950 * t)) *
        Math.exp(-(stick ? 52 : 24) * t);
  }
}

phrases.forEach(({ bass, strings, flute: replies }, i) => {
  const start = i * bar;
  pluck(start, bass, 0.57);
  if (i % 4 !== 3) {
    pluck(start + 3, bass + 7, 0.28);
  }

  for (const [when, ...note] of strings) {
    pluck(start + when, ...note);
  }

  for (const [when, ...note] of replies ?? []) {
    flute(start + when, ...note);
  }

  if (i >= 4 && (i < 16 || i >= 20) && i < 31) {
    tap(start, false, 0.114);
    tap(start + 3, true, 0.057);
    if (i % 4 === 2) {
      tap(start + 5, true, 0.036);
    }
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
    "public/persimmon-thief.mp3",
  ],
  { input: mix },
);
if (result.status !== 0) {
  throw result.error ?? new Error(result.stderr.toString());
}
