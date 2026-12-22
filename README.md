# Daily Hadith

A browser extension that shows one authentic hadith a day, on every new tab and in
the toolbar popup. 60 languages. It
works offline and collects nothing. The new tab page also holds your own website shortcuts.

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
al-Bukhari or Sahih Muslim. The text is bundled in `data/hadiths`, one file per
language.

To change the selection, edit the ids in `scripts/fetch-hadiths.mjs` and run
`pnpm fetch-hadiths`. It keeps only languages that have every chosen hadith. Run it
now and then to pick up corrections made by HadeethEnc.

## Backgrounds

- **Gradient:** `lib/gradient.ts` turns any whole number into colours and a shape, and `components/GradientBackground.tsx` draws it once on a tiny canvas that the browser stretches, with grain from `public/grain.png` on top. The day number is the default seed. The ready-made ones in the picker are seeds listed in `lib/background.ts`, with pictures in `public/gradients`; redo the pictures if the drawing code changes.
- **Solid:** a list of colours in `lib/background.ts`, plus a hue slider that keeps the lightness fixed so white text stays readable.
- **Nature:** photos in `public/scenes`, listed with photographer, link and darkening amount in `data/scenes.json`. They come from Unsplash under the [Unsplash License](https://unsplash.com/license).

The logo is the word حديث ("hadith") in an illuminated medallion: `design/logo.svg`, and `design/logo-small.svg` for the 16 and 32 px icons. The lettering comes from the Amiri font (SIL Open Font License).

The new tab is titled "New Tab" and has a plain icon (`design/tab-icon.svg`, `public/tab`). Chromium browsers show the small manifest icon while the page loads, so it is set there too: a different icon in the page would flicker.

## Development copy

`pnpm build:dev` writes `.output/chrome-mv3-dev`, named "Dev: Daily Hadith". `pnpm dev` uses the same folder with live reload.

The card shows in the toolbar popup (`entrypoints/popup`) and on every new tab (`entrypoints/newtab`).

## Releases

Raising `version` in `package.json` on `main` ships it: `.github/workflows/release.yml` type-checks, zips and sends it to the Chrome Web Store, then tags `v<version>`. Firefox Add-ons is built in and turned on with the repository variable `FIREFOX_RELEASE`. The listing text is in `store/listing.md`, and `store/capture.mjs` makes its images from the real extension.

## Permissions

Only `favicon`, in Chromium browsers: it lets the shortcuts show the site icons the browser has already saved. Firefox has no such permission, so shortcuts show a letter there.

## Licence

The code is under the [MIT licence](LICENSE). These parts are not, and keep their own terms:

- Hadith text in `data/hadiths`: [HadeethEnc.com terms](https://hadeethenc.com/en/api-docs). Credit them, don't alter the text, and keep it free to read.
- Photos in `public/scenes`: [Unsplash License](https://unsplash.com/license).
- Fonts, installed from npm: SIL Open Font License.
