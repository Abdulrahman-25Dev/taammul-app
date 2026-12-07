/** @type {import('tailwindcss').Config} */
module.exports = {
  // تأكد من تضمين كل المجلدات التي تحتوي على كلاسات NativeWind
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // الهوية الأساسية المشتركة
        brand: {
          DEFAULT: "#3A0353",
          light: "#804A8A",
          dark: "#240134",
          gold: "#F8D299",
          amber: "#F59E51",
          "amber-deep": "#C88A2E",
        },

        // ألوان الوضع الفاتح (Light Mode)
        light: {
          bg: "#FAF7FC",
          surface: "#FFFFFF",
          "surface-alt": "#F2ECF6",
          text: "#3A0353",
          muted: "#5A4A63",
          border: "#E6DCEB",
          accent: "#C88A2E",
          "accent-soft": "#F8D299",
        },

        // ألوان الوضع الليلي (Dark Mode)
        dark: {
          bg: "#3A0353",
          surface: "#4C096B",
          "surface-alt": "#804A8A",
          text: "#FAF7FC",
          muted: "#D8C7E2",
          border: "#621885",
          accent: "#F8D299",
          "accent-soft": "#F59E51",
        },
      },
    },
  },
  plugins: [],
};