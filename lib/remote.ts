import type { Hadith } from "@/lib/hadith";

/** The files in data/hadiths on GitHub, so a push to main reaches everyone without a release. */
const SOURCE = "https://raw.githubusercontent.com/cabbry-hq/daily-hadith/main/data/hadiths";
const MAX_AGE = 6 * 60 * 60 * 1000;

const key = (code: string) => `hadiths:${code}`;
const filled = (value: unknown) => typeof value === "string" && value.trim() !== "";

/** A broken file must never replace a good one. */
function isHadiths(value: unknown): value is Hadith[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((h) => Number.isInteger(h?.id) && filled(h.text) && filled(h.source))
  );
}

function read(code: string): { checked: number; hadiths: Hadith[] } | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(key(code)) ?? "null");
    return isHadiths(saved?.hadiths) ? saved : undefined;
  } catch {
    return undefined;
  }
}

/** The list downloaded last time, if there is one. */
export const downloaded = (code: string) => read(code)?.hadiths;

/** Downloads the list for the next new tab. The open page keeps its own, so the text never changes mid-read. */
export async function refresh(code: string) {
  const age = Date.now() - (read(code)?.checked ?? 0);
  if (age >= 0 && age < MAX_AGE) return;
  try {
    const response = await fetch(`${SOURCE}/${code}.json`, { credentials: "omit", referrerPolicy: "no-referrer" });
    const hadiths: unknown = response.ok && (await response.json());
    if (isHadiths(hadiths)) localStorage.setItem(key(code), JSON.stringify({ checked: Date.now(), hadiths }));
  } catch {
    // Offline, or storage is full: the list we have stays, and the next new tab tries again.
  }
}
