/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Orbitron", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      colors: {
        space: {
          950: "#02030a",
          900: "#060818",
          800: "#0b1030",
        },
        neon: {
          cyan: "#22d3ee",
          purple: "#a855f7",
          gold: "#fbbf24",
        },
      },
    },
  },
  plugins: [],
};
