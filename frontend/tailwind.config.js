/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        lazada: {
          orange: "#F57224",
          orangeDark: "#D85B12",
          navy: "#0F146D",
          navyLight: "#1A237E",
          cyan: "#2ABBE8",
          pink: "#E91E63",
          bg: "#EFF0F5",
        },
      },
      fontFamily: {
        sans: ["Poppins", "Inter", "system-ui", "sans-serif"],
      },
    },
  },
  corePlugins: {
    // Keep Ant Design base styles clean without Tailwind preflight breaking AntD buttons/inputs
    preflight: false,
  },
  plugins: [],
};
