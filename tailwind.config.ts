import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#23201C",
        indigo: {
          DEFAULT: "#2B3A55",
          deep: "#1D2839",
        },
        clay: {
          DEFAULT: "#A6693D",
          light: "#C68A5F",
        },
        sage: {
          DEFAULT: "#7C9885",
          light: "#A3BBA9",
        },
        sand: {
          DEFAULT: "#F3EEE4",
          deep: "#E8E0D0",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-public-sans)", "sans-serif"],
      },
      borderRadius: {
        card: "0.75rem",
      },
    },
  },
  plugins: [],
};
export default config;
