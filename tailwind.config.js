/** @type {import('tailwindcss').Config} */
// Design tokens follow livekit.com's dark theme (see docs/DESIGN_SYSTEM.md).
// `lk-*` is the palette every component uses. `ln-*` is kept as an alias of the
// same values so older code (and blog MDX) keeps rendering correctly.
const lk = {
  bg0: "#000000", // page
  bg1: "#070707", // cards, panels
  bg2: "#131313", // hover, active tab
  bg3: "#1F1F1F", // dots, pills inside cards
  fg0: "#FFFFFF", // headings
  fg1: "#CCCCCC", // body
  fg2: "#B2B2B2", // secondary body
  fg3: "#999999", // eyebrows, inactive
  fg4: "#707070", // captions, stat labels
  sep1: "#202020", // default border
  sep2: "#303030", // hover border
  accent: "#1FD5F9", // LiveKit cyan (fgAccentPrimary1)
  "accent-2": "#17889F", // hover/pressed cyan (fgAccentPrimary2)
  "accent-bg": "#051518", // bgAccentPrimary1
  "accent-bg-2": "#012A32", // bgAccentPrimary2, unlit meter bars
  "accent-glow": "#035C6D", // drop-shadow behind highlighted words
  "cyan-200": "#BCEDFD",
  // Voice pipeline colours (LiveKit's STT / LLM / TTS / tool chips)
  stt: "#2DD4BF",
  "stt-bg": "#02322A",
  llm: "#E879F9",
  "llm-bg": "#320132",
  tts: "#A3E635",
  "tts-bg": "#1A3201",
  tool: "#FB7185",
  "tool-bg": "#32011A",
  success: "#4ADE80",
};

module.exports = {
  darkMode: "selector",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./content/**/*.{md,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // Body: Public Sans (LiveKit's UI face).
        sans: ['"Public Sans"', "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Arial", "sans-serif"],
        // Headlines: LiveKit uses Everett Light (licensed); Geist Light is the closest free match.
        display: ["Geist", '"Public Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        // Code and labels: Commit Mono, as on livekit.com.
        mono: ['"Commit Mono"', '"Geist Mono"', "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      fontSize: {
        xxs: ["0.63rem", { lineHeight: "1rem" }],
      },
      colors: {
        icons: "rgb(148 163 184 / var(--tw-text-opacity))",
        lk,
        ln: {
          bg: lk.bg0,
          surface: lk.bg1,
          "surface-2": lk.bg2,
          hover: lk.bg3,
          border: lk.sep2,
          "border-subtle": lk.sep1,
          text: lk.fg0,
          muted: lk.fg1,
          dim: lk.fg3,
          blue: lk.accent,
          "blue-hover": "#6DE3F7",
          "blue-soft": "rgba(31,213,249,0.12)",
        },
      },
      maxWidth: {
        "8xl": "80rem",
      },
      transitionTimingFunction: {
        "out-quint": "cubic-bezier(.23, 1, .32, 1)",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
        "dash-flow": {
          to: { strokeDashoffset: "-24" },
        },
        shimmer: {
          to: { transform: "translateX(100%)" },
        },
      },
      animation: {
        marquee: "marquee 60s linear infinite",
        "spin-slow": "spin-slow 24s linear infinite",
        "dash-flow": "dash-flow 0.9s linear infinite",
        shimmer: "shimmer 1.6s ease-in-out infinite",
      },
      screens: {
        xs: "530px",
      },
    },
  },
  plugins: [],
};
