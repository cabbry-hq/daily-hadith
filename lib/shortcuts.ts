import { useSettings } from "@/lib/storage";

export type Shortcut = { name: string; url: string };

const DEFAULTS: { items: Shortcut[] } = { items: [] };

export const MAX_SHORTCUTS = 10;

export function useShortcuts() {
  const [{ items }, update] = useSettings("shortcuts", DEFAULTS);
  return [items, (next: Shortcut[]) => update({ items: next })] as const;
}

/** Accepts what people type, such as "github.com". Null when it isn't a web address. */
export function parseAddress(input: string): URL | null {
  const text = input.trim();
  const local = /^(localhost|127\.0\.0\.1)(:|\/|$)/.test(text);
  try {
    const url = new URL(/^[a-z]+:\/\//i.test(text) ? text : `${local ? "http" : "https"}://${text}`);
    const web = url.protocol === "http:" || url.protocol === "https:";
    return web && (url.hostname.includes(".") || url.hostname === "localhost") ? url : null;
  } catch {
    return null;
  }
}

export const siteName = (url: URL) => url.hostname.replace(/^www\./, "");

/** Chrome's own saved copy of the site's icon, so nothing is requested from the site. */
export const iconFor = (url: string) => `/_favicon/?pageUrl=${encodeURIComponent(url)}&size=32`;
