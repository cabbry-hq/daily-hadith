/** Every whole-number seed gives one gradient, always the same one. */

export type Rgb = [number, number, number];
export type Gradient = { colors: Rgb[]; shape: [number, number, number, number] };

/** mulberry32: a small seeded random generator. */
function random(seed: number) {
  let a = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function oklchToLinear(l: number, c: number, hue: number): Rgb {
  const h = (hue * Math.PI) / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

/** A rich colour at this lightness and hue, capped before it turns neon. */
function vivid(l: number, hue: number, cap = 0.2): Rgb {
  let c = cap;
  while (c > 0 && oklchToLinear(l, c, hue).some((v) => v < 0 || v > 1)) c -= 0.004;
  return oklchToLinear(l, c, hue).map((v) =>
    v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055,
  ) as Rgb;
}

/**
 * Hues run from teal (175) through blue, violet and pink to orange (405 = 45).
 * Yellow to green is left out: dark enough for white text, it turns muddy.
 */
const HUE_MIN = 175;
const HUE_MAX = 405;

export function gradientFor(seed: number): Gradient {
  const rand = random(seed);
  const between = (min: number, max: number) => min + rand() * (max - min);

  // Walk across the range in one direction so neighbouring bands always blend well.
  const span = between(110, HUE_MAX - HUE_MIN);
  const start = between(HUE_MIN, HUE_MAX - span);
  const hues = [0, 0.3, 0.62, 1].map((t) => start + span * t);
  if (rand() < 0.35) hues.reverse();

  // Lightness stays at 0.66 or less, which keeps white text readable on every colour.
  const colors = [
    vivid(between(0.3, 0.37), hues[0]!, 0.12),
    vivid(between(0.46, 0.52), hues[1]!, 0.18),
    vivid(between(0.54, 0.57), hues[2]!, 0.19),
    vivid(between(0.62, 0.66), hues[3]!, 0.2),
  ];

  // phase, arch width, tilt, swirl
  return { colors, shape: [between(0, 100), between(0.75, 1.5), between(-0.45, 0.45), between(0.12, 0.34)] };
}

export const css = ([r, g, b]: Rgb) =>
  `rgb(${[r, g, b].map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255)).join(" ")})`;
