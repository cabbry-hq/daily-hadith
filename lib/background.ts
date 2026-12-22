import scenes from "@/data/scenes.json";
import { useSettings } from "@/lib/storage";

export type Scene = (typeof scenes)[number];

export type BackgroundSettings = {
  kind: "gradient" | "nature";
  /** A fixed gradient, or null for a new one each day. */
  seed: number | null;
  /** A fixed photo id, or null to rotate daily. */
  scene: string | null;
};

/** Ready-made gradients to pick from: seeds, each with a picture in public/gradients. */
export const gradientSeeds = [28, 1, 19, 32, 16, 36, 21, 29, 38, 25, 15, 20];

const DEFAULTS: BackgroundSettings = { kind: "gradient", seed: null, scene: null };

export const useBackgroundSettings = () => useSettings("background", DEFAULTS);

export function sceneFor(settings: BackgroundSettings, day: number): Scene {
  const n = scenes.length;
  return scenes.find((s) => s.id === settings.scene) ?? scenes[((day % n) + n) % n]!;
}

export const seedFor = (settings: BackgroundSettings, day: number) => settings.seed ?? day;

export { scenes };
