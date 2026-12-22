/** Clicking the toolbar button opens a new tab, which is where the hadith is. */
export default defineBackground(() => {
  // Firefox's build is Manifest V2, where the button has its older name.
  (browser.action ?? browser.browserAction).onClicked.addListener(() => {
    void browser.tabs.create({});
  });
});
