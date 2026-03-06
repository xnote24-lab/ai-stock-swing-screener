/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        body: ["'DM Sans'", "sans-serif"],
      },
      colors: {
        surface: "#0d1117",
        panel: "#161b22",
        border: "#21262d",
        accent: "#00d4aa",
        "accent-muted": "#00d4aa33",
        bull: "#22c55e",
        bear: "#ef4444",
        warn: "#f59e0b",
      },
    },
  },
  plugins: [],
};
