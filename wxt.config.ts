import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "wxt";

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  // The prefix tells the development copy apart from the real one in Chrome.
  manifest: ({ mode, browser }) => ({
    name: mode === "development" ? "Dev: Daily Hadith" : "Daily Hadith",
    // Chrome shows the small manifest icons on the new tab, so there they look like
    // its own. The toolbar button keeps the logo.
    ...(browser !== "firefox" && {
      icons: { 16: "tab/16.png", 32: "tab/32.png", 48: "icon/48.png", 96: "icon/96.png", 128: "icon/128.png" },
      action: { default_icon: { 16: "icon/16.png", 32: "icon/32.png" } },
    }),
    // Site icons for the shortcuts. Only Chrome has this permission.
    permissions: browser === "firefox" ? [] : ["favicon"],
  }),
  // Load .output/chrome-mv3-dev in your own Chrome instead of a separate test window.
  webExt: { disabled: true },
  vite: () => ({ plugins: [tailwindcss()] }),
});
