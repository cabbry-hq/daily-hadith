import { useEffect, useState } from "react";
import { dayNumber, type Hadith } from "@/lib/hadith";
import { loadSettings } from "@/lib/storage";

const KEY = "reading";
/** `seen` holds hadith ids, the one read last at the end. */
const DEFAULTS = { day: -1, id: 0, seen: [] as number[] };

const save = (state: typeof DEFAULTS) => localStorage.setItem(KEY, JSON.stringify(state));
const see = (seen: number[], id: number) => [...seen.filter((s) => s !== id), id];

/** A random hadith not read yet. Once all are read, one of the half read longest ago. */
function pick(hadiths: Hadith[], seen: number[]): number {
  const ids = hadiths.map((h) => h.id);
  const unread = ids.filter((id) => !seen.includes(id));
  const oldest = seen.filter((id) => ids.includes(id)).slice(0, Math.ceil(ids.length / 2));
  const from = unread.length > 0 ? unread : oldest;
  return from[Math.floor(Math.random() * from.length)]!;
}

/** Drawn on the day itself, so nobody can know it before. Every tab shows the same one that day. */
function hadithOf(day: number, hadiths: Hadith[]) {
  const state = loadSettings(KEY, DEFAULTS);
  if (state.day === day && hadiths.some((h) => h.id === state.id)) return state;
  const id = pick(hadiths, state.seen);
  const next = { day, id, seen: see(state.seen, id) };
  save(next);
  return next;
}

/** Starts at today's hadith, with the ones read before behind it. */
function startOf(day: number, hadiths: Hadith[]) {
  const { id, seen } = hadithOf(day, hadiths);
  const before = seen.filter((s) => s !== id && hadiths.some((h) => h.id === s));
  return { day, trail: [...before, id], at: before.length, start: before.length };
}

/** Today's day number, kept current if the page stays open past midnight. */
function useToday() {
  const [today, setToday] = useState(() => dayNumber(new Date()));
  useEffect(() => {
    const id = setInterval(() => setToday(dayNumber(new Date())), 30_000);
    return () => clearInterval(id);
  }, []);
  return today;
}

/** Today's hadith, and moving back through the ones read and on to new ones. */
export function useReading(hadiths: Hadith[]) {
  const today = useToday();
  const [place, setPlace] = useState(() => startOf(today, hadiths));
  if (place.day !== today) setPlace(startOf(today, hadiths));

  const { trail, at, start } = place;
  return {
    hadith: hadiths.find((h) => h.id === trail[at]) ?? hadiths[0]!,
    /** How far from today's hadith, for the background. */
    offset: at - start,
    back: at > 0 ? () => setPlace({ ...place, at: at - 1 }) : undefined,
    next: () => {
      if (at < trail.length - 1) return setPlace({ ...place, at: at + 1 });
      const state = loadSettings(KEY, DEFAULTS);
      const id = pick(hadiths, state.seen);
      save({ ...state, seen: see(state.seen, id) });
      setPlace({ ...place, trail: [...trail, id], at: at + 1 });
    },
    today,
  };
}
