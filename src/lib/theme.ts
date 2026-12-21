export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";
export const THEME_COLOR = {
  light: "#f6f3ec",
  dark: "#1c1a18",
} as const;

type ThemeListener = (theme: Theme) => void;

const isTheme = (value: string | null): value is Theme => value === "light" || value === "dark";

const readStoredTheme = (): Theme => {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : "light";
  } catch {
    return "light";
  }
};

const applyTheme = (theme: Theme, animate: boolean) => {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  if (!root) return;

  if (animate) {
    root.classList.add("theme-switching");
    window.setTimeout(() => root.classList.remove("theme-switching"), 200);
  }

  root.classList.toggle("dark", theme === "dark");
  // The inline pre-paint script sets this before the CSS loads; keep it in step on every switch.
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
};

let currentTheme = readStoredTheme();
const listeners = new Set<ThemeListener>();

if (typeof window !== "undefined" && typeof document !== "undefined") {
  // The inline script in index.html prevents the first paint from flashing the wrong theme.
  // This repeats the assertion once the app bundle loads, and updates the browser chrome.
  applyTheme(currentTheme, false);

  window.addEventListener("storage", (event) => {
    if (event.key !== THEME_STORAGE_KEY) return;

    const nextTheme = isTheme(event.newValue) ? event.newValue : "light";
    if (nextTheme === currentTheme) return;

    currentTheme = nextTheme;
    applyTheme(currentTheme, false);
    listeners.forEach((listener) => listener(currentTheme));
  });
}

export const themeStore = {
  get: () => currentTheme,

  set: (theme: Theme) => {
    if (theme === currentTheme) return;

    currentTheme = theme;
    applyTheme(currentTheme, true);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, currentTheme);
    } catch {
      // Private browsing can deny storage. The theme still works for this visit.
    }

    listeners.forEach((listener) => listener(currentTheme));
  },

  toggle: () => {
    themeStore.set(currentTheme === "dark" ? "light" : "dark");
  },

  subscribe: (listener: ThemeListener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
