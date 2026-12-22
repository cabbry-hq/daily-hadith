import { languageFor, LANGUAGES } from "@/lib/hadith";
import { loadSettings, useSettings } from "@/lib/storage";

/** The first browser language we have, so a Bangla browser starts in Bangla. */
function preferred(): string {
  for (const tag of navigator.languages) {
    const base = tag.toLowerCase().split("-")[0];
    const match = LANGUAGES.find((l) => l.tag.toLowerCase() === tag.toLowerCase()) ??
      LANGUAGES.find((l) => l.tag === base);
    if (match) return match.code;
  }
  return "en";
}

const DEFAULTS = { code: preferred() };

const known = (code: string) => (languageFor(code) ? code : "en");

/** The language chosen before, for loading its text ahead of the first render. */
export const savedLanguage = () => known(loadSettings("language", DEFAULTS).code);

export function useLanguage() {
  const [{ code }, update] = useSettings("language", DEFAULTS);
  const setLanguage = (next: string) => update({ code: next });
  return [known(code), setLanguage] as const;
}
