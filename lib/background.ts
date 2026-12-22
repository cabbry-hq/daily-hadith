import scenes from "@/data/scenes.json";
import { useSettings } from "@/lib/storage";

export type Scene = (typeof scenes)[number];

export type BackgroundSettings = {
  kind: "gradient" | "solid" | "nature";
  /** A fixed gradient, or null for a new one each day. */
  seed: number | null;
  /** A fixed colour, or null to rotate daily. */
  color: string | null;
  /** A fixed photo id, or null to rotate daily. */
  scene: string | null;
};

/** Ready-made gradients to pick from: seeds, each with a picture in public/gradients. */
export const gradientSeeds = [28, 1, 19, 32, 16, 36, 21, 29, 38, 25, 15, 20];

/** Solid colours to pick from, all dark enough for white text. */
export const colors = [
  { name: "Emerald", value: "oklch(0.36 0.075 165)" },
  { name: "Teal", value: "oklch(0.38 0.07 200)" },
  { name: "Ocean", value: "oklch(0.38 0.09 240)" },
  { name: "Midnight", value: "oklch(0.27 0.08 270)" },
  { name: "Violet", value: "oklch(0.36 0.13 295)" },
  { name: "Plum", value: "oklch(0.35 0.11 330)" },
  { name: "Burgundy", value: "oklch(0.34 0.11 15)" },
  { name: "Clay", value: "oklch(0.42 0.1 40)" },
  { name: "Umber", value: "oklch(0.36 0.06 70)" },
  { name: "Olive", value: "oklch(0.38 0.07 120)" },
  { name: "Slate", value: "oklch(0.36 0.025 250)" },
  { name: "Black", value: "oklch(0.15 0 0)" },
];

/** Any hue, at a lightness that keeps white text readable. */
export const colorOfHue = (hue: number) => `oklch(0.38 0.09 ${hue})`;
export const hueOf = (color: string) => parseFloat(color.split(" ").at(-1)!) || 0;

const DEFAULTS: BackgroundSettings = { kind: "gradient", seed: null, color: null, scene: null };

export const useBackgroundSettings = () => useSettings("background", DEFAULTS);

export function sceneFor(settings: BackgroundSettings, day: number): Scene {
  const n = scenes.length;
  return scenes.find((s) => s.id === settings.scene) ?? scenes[((day % n) + n) % n]!;
}

export const seedFor = (settings: BackgroundSettings, day: number) => settings.seed ?? day;

export const colorFor = (settings: BackgroundSettings, day: number) =>
  settings.color ?? colors[((day % colors.length) + colors.length) % colors.length]!.value;

export { scenes };
