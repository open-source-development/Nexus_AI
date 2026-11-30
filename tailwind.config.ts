import type { Config } from "tailwindcss";

/**
 * Colour slots resolve to CSS custom properties defined in `app/globals.css`.
 *
 * Every slot is a *semantic role* (body text, hairline border, inset surface),
 * not a raw palette entry. The light and dark themes map the same role to
 * different hex values, so a component never has to know which theme is
 * active. This is why there are no `!important` overrides in the stylesheet:
 * the role is resolved once, at the token level.
 */
const token = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`;

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./features/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        /* Text roles — slate shades are re-pointed at semantic slots so the
           same class reads correctly in both themes. */
        slate: {
          50: token("text-strongest"),
          100: token("text-strong"),
          200: token("text-strong"),
          300: token("text-body"),
          400: token("text-muted"),
          500: token("text-faint"),
          600: token("text-subtle"),
          700: token("text-ghost"),
        },

        /* `white` flips to an ink colour in the light theme, so hairlines,
           hover fills and reversed text all stay legible without overrides. */
        white: token("on-surface"),

        ink: {
          950: token("page"),
          900: token("overlay"),
          850: token("inset"),
          800: token("inset-strong"),
          700: token("line"),
          600: token("line-strong"),
        },

        accent: {
          DEFAULT: token("accent"),
          soft: token("accent-soft"),
          deep: token("accent-deep"),
        },
        violet: {
          DEFAULT: token("violet"),
          soft: token("violet-soft"),
        },

        /* Status roles: the light theme needs much darker values because the
           palette's 100–300 shades are unreadable on a white page. */
        amber: {
          DEFAULT: token("amber"),
          100: token("amber-100"),
          200: token("amber-200"),
        },
        emerald: {
          100: token("emerald-100"),
          200: token("emerald-200"),
          300: token("emerald-300"),
          400: token("emerald-400"),
        },
        rose: {
          100: token("rose-100"),
          300: token("rose-300"),
          400: token("rose-400"),
        },

        /* Surfaces */
        surface: {
          DEFAULT: token("surface"),
          hover: token("surface-hover"),
          active: token("surface-active"),
        },
        inset: {
          DEFAULT: token("inset"),
          strong: token("inset-strong"),
        },
        overlay: token("overlay"),
        code: token("code"),

        /* Borders */
        line: {
          DEFAULT: token("line"),
          strong: token("line-strong"),
          soft: token("line-soft"),
        },

        /* Text placed on a saturated accent fill */
        onaccent: token("on-accent"),
      },
      boxShadow: {
        panel: "var(--shadow-panel)",
        glow: "var(--shadow-glow)",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "Liberation Mono",
          "monospace",
        ],
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(to bottom, var(--c-grid-line) 1px, transparent 1px), linear-gradient(to right, var(--c-grid-line) 1px, transparent 1px)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.35s ease-out both",
        "pulse-soft": "pulseSoft 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
