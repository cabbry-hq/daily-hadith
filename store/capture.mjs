// Makes the Chrome Web Store images from the real extension:
//   pnpm build && node store/capture.mjs
// Needs Playwright's Chromium once: pnpm exec playwright-core install chromium
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright-core";

const root = path.resolve(import.meta.dirname, "..");
const extension = path.join(root, ".output/chrome-mv3");
const font = path.join(root, "node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2");
const base64 = (file) => fs.readFileSync(file).toString("base64");
const png = (buffer) => `data:image/png;base64,${buffer.toString("base64")}`;

// Example sites, so the shortcuts show icons without using anyone's logo.
const icon = (color, shape) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`;
const sites = {
  Quran: icon("#0e6b4f", '<path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'),
  Mail: icon("#c2410c", '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
  Calendar: icon("#1d4ed8", '<path d="M8 2v4M16 2v4M3 10h18"/><rect x="3" y="4" width="18" height="18" rx="2"/>'),
  Music: icon("#7e22ce", '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
};
const server = http.createServer((request, response) => {
  const name = Object.keys(sites).find((n) => request.headers.host.startsWith(n.toLowerCase()));
  if (request.url === "/icon.svg") response.setHeader("content-type", "image/svg+xml").end(sites[name]);
  else response.setHeader("content-type", "text/html").end(`<title>${name}</title><link rel="icon" href="/icon.svg">`);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const shortcuts = Object.keys(sites).map((name) => ({ name, url: `http://${name.toLowerCase()}.example:${port}/` }));

// An empty path is a temporary profile that Playwright looks after.
const context = await chromium.launchPersistentContext("", {
  channel: "chromium",
  viewport: { width: 1120, height: 640 },
  deviceScaleFactor: 2,
  args: [
    `--disable-extensions-except=${extension}`,
    `--load-extension=${extension}`,
    "--host-resolver-rules=MAP *.example 127.0.0.1",
  ],
});
const page = await context.newPage();
// Visiting them once is what saves their icons.
for (const { url } of shortcuts) {
  await page.goto(url);
  await page.waitForTimeout(500);
}
await page.goto("chrome://extensions");
const id = await page.evaluate(() => chrome.developerPrivate.getExtensionsInfo().then(([extension]) => extension.id));

const picks = JSON.parse(fs.readFileSync(new URL("../data/picks.json", import.meta.url), "utf8"));

/** The page as it looks with these settings, showing hadith number `hadith` of the list. */
async function capture({ width = 1120, height = 640, hadith, language = "en", background, act }) {
  await page.setViewportSize({ width, height });
  const start = Date.UTC(2026, 0, 1, 12);
  const day = Math.floor(start / 86_400_000);
  await page.clock.setFixedTime(start);
  const reading = { day, id: picks[hadith], seen: [picks[0], picks[hadith]] };
  await page.goto(`chrome-extension://${id}/newtab.html`);
  await page.evaluate((settings) => {
    for (const [key, value] of Object.entries(settings)) localStorage.setItem(key, JSON.stringify(value));
  }, { language: { code: language }, background, shortcuts: { items: shortcuts }, reading });
  await page.reload();
  await page.locator("section [lang]").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await act?.();
  await page.waitForTimeout(700);
  return png(await page.screenshot());
}

const gradient = (seed) => ({ kind: "gradient", seed });
const nature = (scene) => ({ kind: "nature", scene });
const narrow = { width: 520, height: 800, hadith: 4 };

const shots = {
  day: await capture({ hadith: 4, background: gradient(32) }),
  nature: await capture({ hadith: 24, background: nature("lake") }),
  picker: await capture({
    hadith: 3,
    background: { kind: "solid", color: "oklch(0.38 0.09 240)" },
    act: () => page.getByLabel("Change background").click(),
  }),
  dialog: await capture({
    hadith: 14,
    background: gradient(28),
    act: async () => {
      await page.getByRole("button", { name: "Add shortcut", exact: true }).click();
      await page.getByLabel("Website").fill(`http://quran.example:${port}`);
      await page.getByLabel("Name (optional)").fill("Quran");
      // Shown without the address the local example server needs.
      await page.getByLabel("Website").evaluate((input) => (input.value = "quran.example"));
    },
  }),
  languages: [
    await capture({ ...narrow, language: "ar", background: { kind: "solid", color: "oklch(0.36 0.075 165)" } }),
    await capture({ ...narrow, language: "bn", background: gradient(19) }),
    await capture({ ...narrow, language: "tr", background: nature("violet-dunes") }),
  ],
};

const logo = `<img class="logo" src="data:image/svg+xml;base64,${base64(path.join(root, "design/logo.svg"))}">`;
const css = `
@font-face { font-family: Newsreader; src: url(data:font/woff2;base64,${base64(font)}); font-weight: 200 800; }
* { box-sizing: border-box; margin: 0; }
body { height: 100vh; overflow: hidden; position: relative; background: #0a3429; color: #fff; font-family: Newsreader, serif; }
h1 { padding-top: 42px; text-align: center; font-size: 46px; line-height: 1.1; font-weight: 500; letter-spacing: -0.015em; }
.window { position: absolute; left: 80px; top: 128px; width: 1120px; border-radius: 14px 14px 0 0; overflow: hidden; background: #202124; box-shadow: 0 24px 70px rgb(0 0 0 / .45); }
.tabs { height: 40px; padding: 7px 12px 0; }
.tab { width: 210px; height: 33px; padding: 0 14px; display: flex; align-items: center; gap: 10px; border-radius: 10px 10px 0 0; background: #3c4043; font: 13px system-ui, sans-serif; }
.tab img { width: 16px; }
.window > img { display: block; width: 1120px; }
.narrow { position: absolute; inset: 132px 60px auto; display: grid; grid-template-columns: repeat(3, 1fr); gap: 32px; }
.narrow img { width: 100%; border-radius: 14px; box-shadow: 0 18px 50px rgb(0 0 0 / .4); }
.promo { display: flex; align-items: center; justify-content: center; height: 100%; }
.promo .logo { border-radius: 22%; }
.promo b { font-weight: 500; letter-spacing: -0.02em; line-height: 1; display: block; }`;

const tab = `<div class="tabs"><div class="tab"><img src="data:image/png;base64,${base64(path.join(root, "public/tab/32.png"))}">New Tab</div></div>`;
const framed = (title, shot) => `<h1>${title}</h1><div class="window">${tab}<img src="${shot}"></div>`;

const images = {
  "screenshot-1": [1280, 800, framed("A hadith on every new tab", shots.day)],
  "screenshot-2": [
    1280,
    800,
    `<h1>Read it in 60 languages</h1><div class="narrow">${shots.languages.map((s) => `<img src="${s}">`).join("")}</div>`,
  ],
  "screenshot-3": [1280, 800, framed("Photos that change every day", shots.nature)],
  "screenshot-4": [1280, 800, framed("Gradients, colours or nature", shots.picker)],
  "screenshot-5": [1280, 800, framed("Your websites, one click away", shots.dialog)],
  "promo-small-440x280": [
    440,
    280,
    `<style>.logo { width: 116px } b { font-size: 45px }</style><div class="promo" style="gap:24px">${logo}<b>Daily<br>Hadith</b></div>`,
  ],
  "promo-marquee-1400x560": [
    1400,
    560,
    `<style>.logo { width: 250px } b { font-size: 104px } p { font-size: 36px; margin-top: 22px }</style>
     <div class="promo" style="gap:64px">${logo}<div><b>Daily Hadith</b><p>A hadith on every new tab, in 60 languages</p></div></div>`,
  ],
};
const browser = await chromium.launch({ channel: "chromium" });
await Promise.all(
  Object.entries(images).map(async ([name, [width, height, body]]) => {
    const sheet = await browser.newPage({ viewport: { width, height } });
    await sheet.setContent(`<style>${css}</style>${body}`, { waitUntil: "load" });
    await sheet.evaluate(() => document.fonts.ready);
    await sheet.screenshot({ path: path.join(import.meta.dirname, `${name}.png`) });
  }),
);
await browser.close();
await context.close();
server.close();
