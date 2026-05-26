import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: "#f2f5fd",
          light: "#b6dcef",
          decor: "#cbe0eb",
          point: "#e94d71",
        },
      },
    },
  },
  plugins: [],
};

export default config;
