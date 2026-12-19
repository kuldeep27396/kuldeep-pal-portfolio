import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    // Breakpoints in rem: the same widths as Tailwind's pixel steps at a 16px text size (640, 768, 1024,
    // 1280, 1536), and they grow with the text when someone sets a larger default in their browser. A
    // layout sized in rem then opens only in a window that has room for it: in pixels, the Projects
    // table's wide grid still switched on at 1280px with 24px text and cut off its Links column.
    screens: {
      sm: "40rem",
      md: "48rem",
      lg: "64rem",
      xl: "80rem",
      "2xl": "96rem",
    },
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "Noto Sans",
          "sans-serif",
        ],
        // Editorial display voice — h1–h3 only (see docs/DESIGN.md)
        display: ["Newsreader Variable", "ui-serif", "Georgia", "Cambria", "Times New Roman", "serif"],
        // Handwritten accents — conversational lines only, never labels or body copy
        hand: ["Caveat", "Segoe Script", "Bradley Hand", "cursive"],
        mono: [
          "Space Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "Liberation Mono",
          "Courier New",
          "monospace",
        ],
        serif: ["Newsreader Variable", "ui-serif", "Georgia", "Cambria", "Times New Roman", "Times", "serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Semantic skill-category tones (replaces raw emerald/sky/amber/rose usage)
        tone: {
          data: { bg: "hsl(var(--tone-data-bg))", fg: "hsl(var(--tone-data-fg))" },
          ai: { bg: "hsl(var(--tone-ai-bg))", fg: "hsl(var(--tone-ai-fg))" },
          backend: { bg: "hsl(var(--tone-backend-bg))", fg: "hsl(var(--tone-backend-fg))" },
          frontend: { bg: "hsl(var(--tone-frontend-bg))", fg: "hsl(var(--tone-frontend-fg))" },
          cloud: { bg: "hsl(var(--tone-cloud-bg))", fg: "hsl(var(--tone-cloud-fg))" },
          craft: { bg: "hsl(var(--tone-craft-bg))", fg: "hsl(var(--tone-craft-fg))" },
          platform: { bg: "hsl(var(--tone-platform-bg))", fg: "hsl(var(--tone-platform-fg))" },
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 0.25rem)",
        "2xl": "calc(var(--radius) + 0.5rem)",
      },
      boxShadow: {
        soft: "var(--shadow-soft)",
        card: "var(--shadow-card)",
        lift: "var(--shadow-lift)",
        portrait: "var(--shadow-portrait)",
      },
      keyframes: {
        "typing-dot": {
          "0%, 60%, 100%": { transform: "translateY(0)", opacity: "0.35" },
          "30%": { transform: "translateY(-3px)", opacity: "1" },
        },
      },
      animation: {
        "typing-dot": "typing-dot 1.2s cubic-bezier(0.33, 1, 0.68, 1) infinite",
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;
