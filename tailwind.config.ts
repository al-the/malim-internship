import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "malim-bg": "#F7F7F5",
        "malim-black": "#111110",
        "malim-dark": "#0D0D0C",
        "malim-border": "#E4E4E0",
        "malim-hover": "#F0F0ED",
        "malim-active": "#E8E8E4",
        "malim-secondary": "#6B6B67",
        "malim-subtle": "#9B9B96",
        "malim-danger": "#CC3333",
        "malim-surface": "#FFFFFF",
      },
      fontFamily: {
        display: ["Playfair Display", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "12px",
      },
      boxShadow: {
        card: "0 1px 4px rgba(0,0,0,0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
