/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        plex: ["IBMPlexSansArabic-Regular"],
        "plex-medium": ["IBMPlexSansArabic-Medium"],
        "plex-semibold": ["IBMPlexSansArabic-SemiBold"],
        "plex-bold": ["IBMPlexSansArabic-Bold"],
        quran: ["AmiriQuran-Regular"],
      },
      colors: {
        brand: {
          DEFAULT: "#1B2E10",
          dark: "#0F1B09",
          mid: "#274318",
          soft: "#3E6B1E",
          gold: "#F8D299",
          "gold-warm": "#E7B973",
          "gold-deep": "#9C6D24",
        },
        light: {
          bg: "#D7E1D1",
          surface: "#EBF1E7",
          "surface-alt": "#DDE6D7",
          text: "#12230B",
          muted: "#3A4F31",
          border: "#98B08B",
          accent: "#7C5618",
          "accent-soft": "#DFD0B1",
        },
        dark: {
          // التعديلات هنا 👇
          bg: "#0F1B09", // خليتها أغمق (نفس لون brand-dark) عشان تعطي عمق أكبر
          surface: "#1B2E10", // لون البطاقة بقى نفس لون الـ brand الأساسي عشان يبان
          "surface-alt": "#274318", // لون أفتح شوية للعناصر التفاعلية
          text: "#F5F8F4",
          muted: "#B8C6B3",
          border: "#3E6B1E", // خليت الحدود لون أخضر حيوي عشان تفصل بين البطاقات بشكل جميل
          accent: "#F8D299",
          "accent-soft": "#E7B973",
        },
      },
    },
  },
  plugins: [],
};
