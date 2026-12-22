import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "wxt";

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  // The prefix tells the development copy apart from the real one in Chrome.
  manifest: ({ mode, browser }) => ({
    name: mode === "development" ? "Dev: Daily Hadith" : "Daily Hadith",
    // Site icons for the shortcuts. Only Chrome has this permission.
    permissions: browser === "firefox" ? [] : ["favicon"],
  }),
  // Load .output/chrome-mv3-dev in your own Chrome instead of a separate test window.
  webExt: { disabled: true },
  vite: () => ({ plugins: [tailwindcss()] }),
});
