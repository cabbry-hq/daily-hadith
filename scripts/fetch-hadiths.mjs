// Downloads the chosen hadiths from HadeethEnc.com in every language that has
// all of them, and writes one file per language to data/hadiths/.
// Run: pnpm fetch-hadiths   (no key needed)
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";

const API = "https://hadeethenc.com/api/v1";

// HadeethEnc ids by theme, all from Sahih al-Bukhari or Sahih Muslim.
// See one at https://hadeethenc.com/en/browse/hadith/<id>
const PICKS = {
  sincerity: [3342, 4309, 5545],
  kindness: [5348, 4965, 5439, 5346, 5354, 3706],
  gentleness: [5796, 5866, 5351, 4709],
  character: [6180, 5803, 5478, 5437, 5474, 5364],
  brotherhood: [4717, 5365, 5326],
  family: [6460, 5372, 5367],
  charity: [5805, 5512, 3716, 3753],
  hope: [4204, 3553, 3581, 3702],
  remembrance: [5507, 5475, 5516, 6211, 5932],
  prayer: [5382, 3591],
  faith: [65018, 3475, 5518],
  gratitude: [5798],
};

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function get(path) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(`${API}/${path}`, { signal: AbortSignal.timeout(15_000) });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (error) {
      if (attempt === 5) throw new Error(`${path}: ${error.message}`);
      await wait(attempt * 500);
    }
  }
}

async function inParallel(items, limit, work) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await work(items[i]);
      }
    }),
  );
  return results;
}

// Take one from each theme in turn so neighbouring days differ.
const queues = Object.values(PICKS).map((ids) => [...ids]);
const ids = [];
while (queues.some((q) => q.length)) for (const q of queues) if (q.length) ids.push(q.shift());
if (new Set(ids).size !== ids.length) throw new Error("A hadith is listed twice");

const languages = await get("languages/");
const arabic = await inParallel(ids, 6, (id) => get(`hadeeths/one/?language=ar&id=${id}`));

const complete = [];
for (const { code, native } of languages) {
  const missing = ids.filter((_, i) => !arabic[i].translations.includes(code));
  if (missing.length === 0) complete.push({ code, name: native.trim() });
  else if (missing.length <= 5) console.log(`${code} skipped, missing ${missing.join(", ")}`);
}
console.log(`${ids.length} hadiths, ${complete.length} complete languages`);

// The text is saved exactly as published apart from surrounding whitespace.
const jobs = complete.flatMap(({ code }) => ids.map((id) => ({ code, id })));
const texts = await inParallel(jobs, 12, async ({ code, id }) => {
  const h = await get(`hadeeths/one/?language=${code}&id=${id}`);
  // Some texts are listed but not there.
  if (!h?.hadeeth?.trim() || !h.attribution?.trim()) return null;
  return { id, text: h.hadeeth.trim(), source: h.attribution.trim() };
});

const dir = new URL("../data/hadiths/", import.meta.url);
await mkdir(dir, { recursive: true });
for (const file of await readdir(dir)) await rm(new URL(file, dir));
const saved = [];
for (const [i, language] of complete.entries()) {
  const own = texts.slice(i * ids.length, (i + 1) * ids.length);
  const missing = ids.filter((_, n) => !own[n]);
  if (missing.length > 0) {
    console.log(`${language.code} skipped, no text for ${missing.join(", ")}`);
    continue;
  }
  saved.push(language);
  await writeFile(new URL(`${language.code}.json`, dir), JSON.stringify(own, null, 1) + "\n");
}
await writeFile(new URL("../data/languages.json", import.meta.url), JSON.stringify(saved, null, 1) + "\n");
console.log(`saved ${saved.length} languages`);
