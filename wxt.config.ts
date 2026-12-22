import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "wxt";

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  // The prefix tells the development copy apart from the real one in Chrome.
  manifest: ({ mode, browser }) => ({
    name: mode === "development" ? "Dev: Daily Hadith" : "Daily Hadith: New Tab",
    // Chrome, Edge and Brave show the small manifest icons on the new tab, so those are
    // a plain tab. The toolbar button keeps the logo. Firefox takes the tab icon from the page.
    action: { default_title: "Daily Hadith", default_icon: { 16: "icon/16.png", 32: "icon/32.png" } },
    ...(browser !== "firefox" && {
      icons: { 16: "tab/16.png", 32: "tab/32.png", 48: "icon/48.png", 96: "icon/96.png", 128: "icon/128.png" },
    }),
    // Site icons for the shortcuts. Firefox has no such permission.
    permissions: browser === "firefox" ? [] : ["favicon"],
    ...(browser === "firefox" && {
      browser_specific_settings: {
        gecko: {
          id: "daily-hadith@cabbry.com",
          // Firefox shows this when the add-on is installed. Only the hadith list is downloaded.
          data_collection_permissions: { required: ["none"] },
        },
      },
    }),
  }),
  // Mozilla's reviewers rebuild the Firefox zip from the sources zip, which needs none of these.
  zip: { excludeSources: ["store/**", "design/**"] },
  // Load .output/chrome-mv3-dev in your own Chrome instead of a separate test window.
  webExt: { disabled: true },
  vite: () => ({ plugins: [tailwindcss()] }),
});
