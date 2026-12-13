/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#050a18",
        panel: "#0d1526",
        panel2: "#111c30",
        line: "rgba(130,160,200,.12)",
        line2: "rgba(130,160,200,.18)",
        ink: "#e9eff7",
        muted: "#8aa0b8",
        muted2: "#6b7f99",
        accent: "#38bdf8",
        accent2: "#2f74ff",
        good: "#34d399",
        warn: "#fbbf24",
        bad: "#f87171",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};
