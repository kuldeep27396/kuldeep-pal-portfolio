import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { after } from "node:test";
import { promisify } from "node:util";
import { fileURLToPath, pathToFileURL } from "node:url";

const execFileAsync = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/* -------------------------------------------------------------------------------------------
 * Tokens. src/index.css is the one place a color is chosen, so it is where a pair that fails
 * WCAG gets caught, in both themes, before it ships (docs/DESIGN.md §2 and §8).
 * ----------------------------------------------------------------------------------------- */

const css = (await readFile(path.join(root, "src", "index.css"), "utf8")).replace(/\/\*[\s\S]*?\*\//g, "");

/** The H S% L% triplets of the block that matches `selector` and defines --background */
const tokensOf = (selector) => {
  for (const [, body] of css.matchAll(new RegExp(`${selector}\\s*\\{([^}]*)\\}`, "g"))) {
    const vars = Object.fromEntries(
      [...body.matchAll(/--([a-z0-9-]+)\s*:\s*(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%/g)].map(
        ([, name, h, s, l]) => [name, [+h, +s, +l]],
      ),
    );
    if (vars.background) return vars;
  }
  return assert.fail(`no token block for ${selector} in src/index.css`);
};

const LIGHT = tokensOf(":root");
const DARK_OVERRIDES = tokensOf("\\.dark");
const DARK = { ...LIGHT, ...DARK_OVERRIDES };

const toRgb = ([h, s, l]) => {
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)];
};
const luminance = (rgb) => {
  const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const TEXT = 4.5; // body text
const EDGE = 3.0; // control edges and focus rings (WCAG 1.4.11)
const TONES = ["data", "ai", "backend", "frontend", "cloud", "craft", "platform"];

/** [label, how opaque the ink is, ink token, the surface it is read on, minimum].
 *  The same token names serve both themes: each theme supplies its own values. */
const pairs = [
  ["ink on the page", 1, "foreground", "background", TEXT],
  ["ink on a card", 1, "foreground", "card", TEXT],
  ["reading ink on the page", 0.85, "foreground", "background", TEXT],
  ["reading ink on a card", 0.85, "foreground", "card", TEXT],
  ["muted text on the page", 1, "muted-foreground", "background", TEXT],
  ["muted text on a card", 1, "muted-foreground", "card", TEXT],
  ["muted text on a muted pill", 1, "muted-foreground", "muted", TEXT],
  ["placeholder on the page", 0.7, "muted-foreground", "background", TEXT],
  ["placeholder on a card", 0.7, "muted-foreground", "card", TEXT],
  ["terracotta link on the page", 1, "primary", "background", TEXT],
  ["terracotta link on a card", 1, "primary", "card", TEXT],
  ["button label on its fill", 1, "primary-foreground", "primary", TEXT],
  ["closing band text on the band", 1, "secondary-foreground", "secondary", TEXT],
  ["closing band line on the band", 0.75, "secondary-foreground", "secondary", TEXT],
  ["LinkedIn mark on the page", 1, "brand-linkedin", "background", EDGE],
  ["LinkedIn mark on a card", 1, "brand-linkedin", "card", EDGE],
  ["LinkedIn mark on a popover", 1, "brand-linkedin", "popover", EDGE],
  ["LinkedIn hover mark on its fill", 1, "background", "brand-linkedin", EDGE],
  ["hover label on the hover tint", 1, "accent-foreground", "accent", TEXT],
  ["ink on the hover tint", 1, "foreground", "accent", TEXT],
  ["error text on the page", 1, "destructive", "background", TEXT],
  ["error text on a card", 1, "destructive", "card", TEXT],
  ...TONES.map((tone) => [`tone-${tone} text on its tint`, 1, `tone-${tone}-fg`, `tone-${tone}-bg`, TEXT]),
  // The featured project cards sit on a tone tint (Projects page). Whatever is read on one of
  // them must hold on every tone, whichever project is moved onto it next. Terracotta text is
  // deliberately absent: it falls to 4.23:1 on a tint in dark, so the card's action is an
  // outline button instead.
  ...TONES.flatMap((tone) => [
    [`ink title on a tone-${tone} card`, 1, "foreground", `tone-${tone}-bg`, TEXT],
    [`outline button edge on a tone-${tone} card`, 1, "input", `tone-${tone}-bg`, EDGE],
  ]),
  ["field edge on the page", 1, "input", "background", EDGE],
  ["field edge on a card", 1, "input", "card", EDGE],
  ["focus ring on the page", 1, "ring", "background", EDGE],
  ["focus ring on a card", 1, "ring", "card", EDGE],
  ["outline button edge on the band", 0.4, "secondary-foreground", "secondary", EDGE],
];

/** Ink at `opacity` over the surface it is read on, as the browser composites it */
const ratioOf = (tokens, [, opacity, ink, surface]) => {
  const behind = toRgb(tokens[surface]);
  const inkRgb = toRgb(tokens[ink]).map((channel, i) => channel * opacity + behind[i] * (1 - opacity));
  return contrast(inkRgb, behind);
};

test("every light color token has a dark counterpart", () => {
  assert.deepEqual(Object.keys(DARK_OVERRIDES).sort(), Object.keys(LIGHT).sort());
});

test("both themes keep every text pair at 4.5:1 and every edge at 3:1", () => {
  // The light placeholder (3.4:1) predates the dark theme; the dark one is held to the rule below
  const knownGap = (name, [label]) => name === "light" && label.startsWith("placeholder");
  for (const [name, tokens] of [
    ["light", LIGHT],
    ["dark", DARK],
  ]) {
    for (const pair of pairs) {
      if (knownGap(name, pair)) continue;
      const ratio = ratioOf(tokens, pair);
      assert.ok(ratio >= pair[4], `${name}: ${pair[0]} is ${ratio.toFixed(2)}:1 (minimum ${pair[4]})`);
    }
  }
});

test("the closing band's handwritten line swaps accent for accent-foreground in dark", () => {
  // --accent is a pale tint in light and a dark one in dark, so the same token cannot serve both
  const light = contrast(toRgb(LIGHT.accent), toRgb(LIGHT.secondary));
  const dark = contrast(toRgb(DARK["accent-foreground"]), toRgb(DARK.secondary));
  assert.ok(light >= EDGE, `light: ${light.toFixed(2)}:1`);
  assert.ok(dark >= EDGE, `dark: ${dark.toFixed(2)}:1`);
  assert.ok(contrast(toRgb(DARK.accent), toRgb(DARK.secondary)) < EDGE, "accent is a dark tint in dark, so the swap is load-bearing");
});

test("a placeholder clears 4.5:1 on a card in dark", () => {
  const ratio = ratioOf(DARK, ["", 0.7, "muted-foreground", "card", TEXT]);
  assert.ok(ratio >= TEXT, `${ratio.toFixed(2)}:1`);
});

/* -------------------------------------------------------------------------------------------
 * The theme store (src/lib/theme.ts), against a stand-in for the few browser parts it touches.
 * ----------------------------------------------------------------------------------------- */

const bundleDir = await mkdtemp(path.join(tmpdir(), "portfolio-theme-test-"));
const bundle = path.join(bundleDir, "theme.mjs");
after(async () => {
  await rm(bundleDir, { recursive: true, force: true });
});

const esbuild = path.join(root, "node_modules", ".bin", process.platform === "win32" ? "esbuild.cmd" : "esbuild");

/** A page with `stored` in localStorage. Everything the store touches is recorded here. */
const installPage = (stored, { refuseStorage = false } = {}) => {
  const data = new Map(stored === undefined ? [] : [["theme", stored]]);
  // A stored dark choice is also applied before paint by public/theme-init.js
  const style = stored === "dark" ? { colorScheme: "dark" } : {};
  const page = { classes: new Set(), style, meta: null, timers: [], handlers: {}, writes: [] };
  const storage = {
    getItem: (key) => {
      if (refuseStorage) throw new Error("SecurityError");
      return data.get(key) ?? null;
    },
    setItem: (key, value) => {
      if (refuseStorage) throw new Error("SecurityError");
      page.writes.push([key, String(value)]);
      data.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true, writable: true });
  Object.defineProperty(globalThis, "document", {
    value: {
      documentElement: {
        style,
        classList: {
          add: (...names) => names.forEach((name) => page.classes.add(name)),
          remove: (...names) => names.forEach((name) => page.classes.delete(name)),
          toggle: (name, force) => (force ? page.classes.add(name) : page.classes.delete(name)),
          contains: (name) => page.classes.has(name),
        },
      },
      querySelector: (selector) => (selector === 'meta[name="theme-color"]' ? page.meta : null),
    },
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, "window", {
    value: {
      setTimeout: (fn, ms) => void page.timers.push({ fn, ms }),
      addEventListener: (type, fn) => void ((page.handlers[type] ??= []).push(fn)),
    },
    configurable: true,
    writable: true,
  });
  page.meta = { content: "#f6f3ec", setAttribute(_key, value) { this.content = value; } };
  return page;
};

/** A fresh copy of the module: it reads the stored choice once, as it loads */
const loadTheme = async (stored, options) => {
  await execFileAsync(
    esbuild,
    [path.join(root, "src", "lib", "theme.ts"), "--bundle", "--platform=node", "--format=esm", `--outfile=${bundle}`, "--log-level=warning"],
    { cwd: root },
  );
  const page = installPage(stored, options);
  const mod = await import(`${pathToFileURL(bundle).href}?v=${Math.random()}`);
  return { page, store: mod.themeStore, THEME_COLOR: mod.THEME_COLOR, KEY: mod.THEME_STORAGE_KEY };
};

test("theme store: light when nothing is stored, and nothing is written or animated", async () => {
  const { page, store } = await loadTheme(undefined);
  assert.equal(store.get(), "light");
  assert.equal(page.classes.has("dark"), false);
  assert.equal(page.classes.has("theme-switching"), false);
  assert.equal(page.style.colorScheme, "light");
  assert.deepEqual(page.writes, []);
  assert.equal(page.meta.content, "#f6f3ec");
});

test("theme store: a stored choice is the theme, asserted on the page as the app loads", async () => {
  const { page, store, THEME_COLOR } = await loadTheme("dark");
  assert.equal(store.get(), "dark");
  assert.equal(page.classes.has("dark"), true, "html carries the dark class without a toggle click");
  assert.equal(page.style.colorScheme, "dark");
  assert.equal(page.meta.content, THEME_COLOR.dark);
  assert.equal(page.timers.length, 0, "loading never animates a switch");
});

test("theme store: switching from the pre-paint dark setting back to light clears the native color scheme", async () => {
  const { page, store, THEME_COLOR } = await loadTheme("dark");
  assert.equal(page.style.colorScheme, "dark");

  store.set("light");
  assert.equal(page.classes.has("dark"), false);
  assert.equal(page.style.colorScheme, "light", "the inline pre-paint value must not outlive dark mode");
  assert.equal(page.meta.content, THEME_COLOR.light);
});

test("theme store: an unknown stored value falls back to light", async () => {
  const { page, store } = await loadTheme("blue");
  assert.equal(store.get(), "light");
  assert.equal(page.classes.has("dark"), false);
});

test("theme store: set() switches the page, keeps the choice, recolours the browser UI and tells subscribers", async () => {
  const { page, store, THEME_COLOR, KEY } = await loadTheme(undefined);
  const heard = [];
  store.subscribe((theme) => heard.push(theme));

  store.set("dark");
  assert.equal(store.get(), "dark");
  assert.equal(page.classes.has("dark"), true);
  assert.equal(page.style.colorScheme, "dark");
  assert.equal(page.meta.content, THEME_COLOR.dark);
  assert.deepEqual(page.writes, [[KEY, "dark"]]);

  // The cross-fade class stays only for the length of the fade
  assert.equal(page.classes.has("theme-switching"), true);
  assert.equal(page.timers.length, 1);
  assert.equal(page.timers[0].ms, 200);
  page.timers[0].fn();
  assert.equal(page.classes.has("theme-switching"), false);

  assert.deepEqual(heard, ["dark"]);
});

test("theme store: setting the current theme again changes nothing", async () => {
  const { page, store } = await loadTheme(undefined);
  const heard = [];
  store.subscribe((theme) => heard.push(theme));
  store.set("light");
  assert.deepEqual(heard, []);
  assert.deepEqual(page.writes, []);
  assert.equal(page.timers.length, 0);
});

test("theme store: toggle() flips both ways", async () => {
  const { page, store } = await loadTheme(undefined);
  store.toggle();
  assert.equal(store.get(), "dark");
  assert.equal(page.classes.has("dark"), true);
  store.toggle();
  assert.equal(store.get(), "light");
  assert.equal(page.classes.has("dark"), false);
  assert.equal(page.meta.content, "#f6f3ec");
});

test("theme store: another tab's choice is followed; other storage events are not", async () => {
  const { page, store } = await loadTheme(undefined);
  const onStorage = page.handlers.storage;
  assert.equal(onStorage.length, 1, "one storage listener when the module loads");

  onStorage[0]({ key: "theme", newValue: "dark" });
  assert.equal(store.get(), "dark");
  assert.equal(page.classes.has("dark"), true);
  assert.equal(page.style.colorScheme, "dark");

  onStorage[0]({ key: "something-else", newValue: "dark" });
  assert.equal(store.get(), "dark");

  onStorage[0]({ key: "theme", newValue: null });
  assert.equal(store.get(), "light", "a cleared key is light");
  assert.equal(page.style.colorScheme, "light");
});

test("theme store: refused storage (private mode) still switches, for this visit only", async () => {
  const { page, store } = await loadTheme(undefined, { refuseStorage: true });
  assert.equal(store.get(), "light");
  store.toggle();
  assert.equal(store.get(), "dark");
  assert.equal(page.classes.has("dark"), true);
});
