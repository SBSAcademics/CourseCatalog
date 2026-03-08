import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        surface: "hsl(220 23% 12%)",
        card: "hsl(220 23% 15%)",
        muted: "hsl(215 15% 66%)",
        brand: "hsl(213 93% 67%)",
        accent: "hsl(174 74% 46%)",
        danger: "hsl(0 84% 64%)"
      },
      boxShadow: {
        soft: "0 10px 30px rgba(0,0,0,0.25)"
      }
    }
  },
  plugins: []
};

export default config;
