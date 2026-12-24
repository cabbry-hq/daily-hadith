# Daily Hadith

A browser extension that shows one authentic hadith a day, on every new tab, in
60 languages. It works offline and collects nothing. The new tab page also holds your own website shortcuts.

Built with WXT, React, Tailwind and shadcn/ui.

```sh
pnpm install
pnpm dev        # then load .output/chrome-mv3-dev at chrome://extensions
pnpm build      # output in .output/chrome-mv3
pnpm build:firefox
pnpm compile    # type-check
```

The Chrome build is also the one for Edge, Brave and other Chromium browsers.

## Hadith text

The Arabic text and every translation come from [HadeethEnc.com](https://hadeethenc.com),
unmodified, and each card links to its source page. All of them are from Sahih
al-Bukhari or Sahih Muslim. The text is in `data/hadiths`, one file per
language.

To change the selection, edit `data/picks.json` on `main`, on GitHub's website if you like. It
lists HadeethEnc ids, in any order; the id is the number at the end of a hadith's
link, `https://hadeethenc.com/en/browse/hadith/<id>`. `.github/workflows/hadiths.yml` then runs
`pnpm fetch-hadiths` and commits the new `data/hadiths`. It changes nothing and fails, saying
why, if a hadith isn't from Bukhari or Muslim or isn't translated into every language we have.
On the 1st of each month it downloads every text again, to pick up corrections made by HadeethEnc.
Run it by hand with "all" ticked to do that sooner.

**A change to `data/hadiths` on `main` reaches everyone without a release (from 1.1.0).**
The extension comes with a copy, and downloads the current file for the chosen language from
GitHub at most every 6 hours (`lib/remote.ts`); the next new tab shows it. So the repository
must stay public, and the files must keep their place and format for versions already installed.
A new language still needs a release, because the language list is built in.

## Which hadith is shown

Each day's hadith is drawn at random on that day, from the ones this person hasn't read yet
(`lib/reading.ts`), so it can't be known before. The next arrow draws another unread one and the
previous arrow goes back through those already read. Once all are read, it draws from the half
read longest ago. What was read is kept only on the device.

## Backgrounds

- **Gradient:** `lib/gradient.ts` turns any whole number into colours and a shape, and `components/GradientBackground.tsx` draws it once on a tiny canvas that the browser stretches, with grain from `public/grain.png` on top. The day number is the default seed. The ready-made ones in the picker are seeds listed in `lib/background.ts`, with pictures in `public/gradients`; redo the pictures if the drawing code changes.
- **Solid:** a list of colours in `lib/background.ts`, plus a hue slider that keeps the lightness fixed so white text stays readable.
- **Nature:** photos in `public/scenes`, listed with photographer, link and darkening amount in `data/scenes.json`. They come from Unsplash under the [Unsplash License](https://unsplash.com/license).

The logo is the word حديث ("hadith") in an illuminated medallion: `design/logo.svg`, and `design/logo-small.svg` for the 16 and 32 px icons. The lettering comes from the Amiri font (SIL Open Font License).

The new tab is titled "New Tab" and has a plain icon (`design/tab-icon.svg`, `public/tab`). Chromium browsers show the small manifest icon while the page loads, so it is set there too: a different icon in the page would flicker.

## Development copy

`pnpm build:dev` writes `.output/chrome-mv3-dev`, named "Dev: Daily Hadith". `pnpm dev` uses the same folder with live reload.

The page is `entrypoints/newtab`. The toolbar button only opens a new tab (`entrypoints/background.ts`).

## Releases

Raising `version` in `package.json` on `main` ships it: `.github/workflows/release.yml` type-checks, zips and sends it to the Chrome Web Store, then tags `v<version>`. Firefox Add-ons is built in and turned on with the repository variable `FIREFOX_RELEASE`. The listing text is in `store/listing.md`, and `store/capture.mjs` makes its images from the real extension.

## Permissions

Only `favicon`, in Chromium browsers: it lets the shortcuts show the site icons the browser has already saved. Firefox has no such permission, so shortcuts show a letter there.

## Licence

The code is under the [MIT licence](LICENSE). These parts are not, and keep their own terms:

- Hadith text in `data/hadiths`: [HadeethEnc.com terms](https://hadeethenc.com/en/api-docs). Credit them, don't alter the text, and keep it free to read.
- Photos in `public/scenes`: [Unsplash License](https://unsplash.com/license).
- Fonts, installed from npm: SIL Open Font License.
