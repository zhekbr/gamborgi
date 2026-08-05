import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        gold: {
          50: '#fefdf8',
          100: '#fdf9ea',
          200: '#f9f0ca',
          300: '#f4e29f',
          400: '#edd170',
          500: '#e5c158',
          600: '#d4af37',
          700: '#aa8425',
          800: '#896723',
          900: '#715321',
          950: '#422d10',
        },
        steel: {
          800: '#1b1f28',
          900: '#12151c',
          950: '#0b0d12',
        }
      },
      fontFamily: {
        serif: ['Cinzel', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
};
export default config;
