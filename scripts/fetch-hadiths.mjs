// Downloads the hadiths listed in data/picks.json from HadeethEnc.com, in every language that
// has all of them, and writes one file per language to data/hadiths/.
// It changes nothing if a hadith isn't from Bukhari or Muslim, or if a language would be lost.
// Run: pnpm fetch-hadiths         downloads only hadiths we don't have yet
//      pnpm fetch-hadiths --all   downloads everything again, for corrections and new languages
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";

const API = "https://hadeethenc.com/api/v1";

const file = (path) => new URL(`../data/${path}`, import.meta.url);

/** Stops before anything is written. On GitHub the message is shown on the run's page. */
function stop(problems) {
  for (const problem of problems) console.log(`${process.env.GITHUB_ACTIONS ? "::error::" : "Error: "}${problem}`);
  console.log("Nothing was changed.");
  process.exit(1);
}

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function get(path) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(`${API}/${path}`, { signal: AbortSignal.timeout(30_000) });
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

// HadeethEnc ids. The order doesn't matter: the extension draws them at random.
let ids;
try {
  ids = JSON.parse(await readFile(file("picks.json"), "utf8"));
} catch (error) {
  stop([`data/picks.json can't be read, check the commas: ${error.message}`]);
}
if (!Array.isArray(ids) || ids.length === 0 || !ids.every((id) => Number.isInteger(id) && id > 0)) {
  stop(["data/picks.json must be a list of hadith numbers"]);
}
const twice = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
if (twice.length > 0) stop([`Listed twice: ${twice.join(", ")}`]);

const all = process.argv.includes("--all");
const current = JSON.parse(await readFile(file("languages.json"), "utf8"));
const kept = new Set(current.map(({ code }) => code));

/** What we have already, as "code:id". */
const have = new Map();
if (!all) {
  for (const code of kept) {
    for (const h of JSON.parse(await readFile(file(`hadiths/${code}.json`), "utf8"))) have.set(`${code}:${h.id}`, h);
  }
}
const added = ids.filter((id) => !have.has(`ar:${id}`));
const arabic = new Map(
  await inParallel(added, 4, async (id) => [id, await get(`hadeeths/one/?language=ar&id=${id}`)]),
);

const problems = added.flatMap((id) => {
  const h = arabic.get(id);
  if (!h) return [`${id} is not on HadeethEnc`];
  // "Agreed upon" means both Bukhari and Muslim.
  if (!/متفق عليه|البخاري|مسلم/.test(h.attribution)) return [`${id} is not from Bukhari or Muslim: ${h.attribution}`];
  if (!h.grade.includes("صحيح")) return [`${id} is not graded authentic: ${h.grade}`];
  return [];
});
if (problems.length > 0) stop(problems);

const languages = all
  ? (await get("languages/")).map(({ code, native }) => ({ code, name: native.trim() }))
  : current;
const lost = [];
for (const { code } of current) {
  if (!languages.some((l) => l.code === code)) lost.push(`${code} is no longer on HadeethEnc`);
}
const complete = languages.filter(({ code, name }) => {
  const missing = added.filter((id) => !arabic.get(id).translations.includes(code));
  if (missing.length > 0 && kept.has(code)) lost.push(`${name} (${code}) has no translation of ${missing.join(", ")}`);
  return missing.length === 0;
});
if (lost.length > 0) stop(lost);
console.log(`${ids.length} hadiths, ${added.length} to download, ${complete.length} languages`);

// The text is saved exactly as published apart from surrounding whitespace.
const jobs = complete.flatMap(({ code }) => ids.map((id) => ({ code, id })));
const texts = await inParallel(jobs, 6, async ({ code, id }) => {
  const own = have.get(`${code}:${id}`);
  if (own) return own;
  const h = await get(`hadeeths/one/?language=${code}&id=${id}`);
  // Some texts are listed but not there.
  if (!h?.hadeeth?.trim() || !h.attribution?.trim()) return null;
  return { id, text: h.hadeeth.trim(), source: h.attribution.trim() };
});

const saved = [];
for (const [i, language] of complete.entries()) {
  const hadiths = texts.slice(i * ids.length, (i + 1) * ids.length);
  const missing = ids.filter((_, n) => !hadiths[n]);
  if (missing.length === 0) saved.push({ language, hadiths });
  else if (kept.has(language.code)) lost.push(`${language.name} (${language.code}) has no text for ${missing.join(", ")}`);
}
if (lost.length > 0) stop(lost);

const dir = file("hadiths/");
await mkdir(dir, { recursive: true });
for (const name of await readdir(dir)) await rm(new URL(name, dir));
for (const { language, hadiths } of saved) {
  await writeFile(new URL(`${language.code}.json`, dir), JSON.stringify(hadiths, null, 1) + "\n");
}
await writeFile(file("languages.json"), JSON.stringify(saved.map((s) => s.language), null, 1) + "\n");
console.log(`saved ${saved.length} languages`);
