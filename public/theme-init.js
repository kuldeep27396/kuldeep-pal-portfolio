/* Apply the stored theme choice before the app bundle and its CSS arrive, so a returning
   reader never sees a light frame flash and native controls match the page. Light remains
   the default when nothing is stored or storage is unavailable.

   This is a separate, classic <script src> file rather than inline in index.html because the
   production Content-Security-Policy (vercel.json) allows scripts from 'self' only, which
   blocked the inline version. It must stay synchronous and early in <head>; src/lib/theme.ts
   takes over once the app boots and keeps the color-scheme in sync from then on. */
(() => {
  let theme = "light";
  try {
    if (window.localStorage.getItem("theme") === "dark") theme = "dark";
  } catch {
    // Storage can be unavailable in private browsing; the app still starts in light mode.
  }
  document.documentElement.style.colorScheme = theme;
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#1c1a18");
  }
})();
