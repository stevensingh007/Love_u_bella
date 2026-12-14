import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        serif: ["var(--font-playfair)", "serif"],
        handwriting: ["var(--font-caveat)", "cursive"],
        cormorant: ["var(--font-cormorant)", "serif"],
        elegant: ["'Atelier Femme'", "var(--font-cormorant)", "var(--font-playfair)", "serif"],
        atelier: ["'Atelier Femme'", "serif"],
        atelierScript: ["'Atelier Femme Script'", "cursive"],
      },
      colors: {
        midnight: "#090B1A",
        primary: "#6A5CFF",
        secondary: "#8A2EFF",
        accent: "#FF5CA8",
        gold: "#FFD166",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};
export default config;
