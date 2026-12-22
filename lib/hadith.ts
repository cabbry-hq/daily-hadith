import { useEffect, useState } from "react";
import languages from "@/data/languages.json";

export type Hadith = { id: number; text: string; source: string };
export type Language = { code: string; name: string; tag: string; dir: "ltr" | "rtl" };

/** Where HadeethEnc's code differs from the standard one browsers know. */
const TAGS: Record<string, string> = { ku: "ckb", kmr: "ku", prs: "fa-AF", tl: "fil" };

export const LANGUAGES: Language[] = languages.map(({ code, name }) => ({
  code,
  name,
  tag: TAGS[code] ?? code,
  dir: /\p{Script=Arabic}/u.test(name) ? "rtl" : "ltr",
}));

export const languageFor = (code: string) => LANGUAGES.find((l) => l.code === code);

export const fontFor = ({ dir, tag }: Language) =>
  dir === "rtl" ? "font-arabic" : tag === "bn" ? "font-bangla" : "font-serif";

/** Days since 1970-01-01 on the user's own calendar, so it changes at local midnight. */
export function dayNumber(date: Date): number {
  return Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
}

/** Every language file lists the same hadiths in the same order. */
export function hadithForDay(hadiths: Hadith[], day: number): Hadith {
  const n = hadiths.length;
  return hadiths[((day % n) + n) % n]!;
}

const files = import.meta.glob<Hadith[]>("../data/hadiths/*.json", { import: "default" });
type Loaded = { language: Language; hadiths: Hadith[] };
const cache = new Map<string, Loaded>();

export async function loadHadiths(code: string): Promise<Loaded> {
  const loaded = cache.get(code) ?? {
    language: languageFor(code)!,
    hadiths: await files[`../data/hadiths/${code}.json`]!(),
  };
  cache.set(code, loaded);
  return loaded;
}

/** Only the chosen language is loaded. The previous one stays until the new one is ready. */
export function useHadiths(code: string) {
  const [loaded, setLoaded] = useState(() => cache.get(code));
  useEffect(() => {
    let current = true;
    void loadHadiths(code).then((next) => {
      if (current) setLoaded(next);
    });
    return () => {
      current = false;
    };
  }, [code]);
  return loaded;
}

export const sourceUrl = (h: Hadith, language: Language) =>
  `https://hadeethenc.com/${language.code}/browse/hadith/${h.id}`;

/** "Today" and the card's date, in the reader's language where the browser knows it. */
export function dayLabels(day: number, language: Language) {
  const locales = [language.tag, "en"];
  return {
    today: new Intl.RelativeTimeFormat(locales, { numeric: "auto" }).format(0, "day"),
    date: new Intl.DateTimeFormat(locales, {
      weekday: "long",
      day: "numeric",
      month: "long",
      calendar: "gregory",
      timeZone: "UTC",
    }).format(day * 86_400_000),
  };
}

const Q = `"“”„«»「」『』`;
const NARRATION = new RegExp(`^([^${Q}]+)([${Q}][^${Q}]+[${Q}][.。۔।]?)$`);

/**
 * Splits "X reported: The Prophet said: “...”" into narration and quote so the
 * quote can be set larger. Dialogues and anything ambiguous stay in one piece.
 */
export function splitQuote(text: string): { narration?: string; quote: string } {
  const match = text.match(NARRATION);
  return match ? { narration: match[1]!.trim(), quote: match[2]! } : { quote: text };
}
