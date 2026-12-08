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
        // الهوية الأساسية الثابتة (أخضر زيتوني أرضي مع ذهبي دافئ)
        brand: {
          DEFAULT: "#1B2E10", // الأخضر الزيتوني العميق الأساسي (من الباليت)
          dark: "#0F1B09", // درجة غامقة جداً للظلال والتباين
          mid: "#274318", // درجة متوسطة متزنة
          soft: "#3E6B1E", // أخضر طبيعي حيوي للتفاصيل والحدود النشطة
          gold: "#F8D299", // الذهبي الكريمي (يتناسق جداً مع الزيتوني)
          "gold-warm": "#E7B973",
          "gold-deep": "#9C6D24", // ذهبي نحاسي غامق للوضع الفاتح
        },

        // ألوان الوضع الفاتح (Light Mode) - طبيعي وهادئ جداً
        light: {
          bg: "#F7F9F5", // أبيض مائل للخضرة الخفيفة جداً (طبيعي ومريح)
          surface: "#FFFFFF", // أسطح بيضاء نقية للكروت
          "surface-alt": "#EDF2EA", // سطح ثانوي ناعم للوسوم
          text: "#12200B", // أخضر غامق جداً (قريب من الأسود) للنصوص الطويلة
          muted: "#4E5C48", // أخضر رمادي هادئ للتواريخ والتفاصيل
          border: "#DCE5D8", // حدود ناعمة بلون الأرض
          accent: "#9C6D24", // لمسة ذهبية دافئة وواضحة
          "accent-soft": "#F4EADB", // خلفية ذهبية خفيفة جداً للوسوم
        },

        // ألوان الوضع الليلي (Dark Mode) - عميق وروحاني
        dark: {
          bg: "#1B2E10", // الخلفية الزيتونية العميقة (الأساس)
          surface: "#243D16", // أسطح البطاقات (تدرج طبيعي متناسق)
          "surface-alt": "#2D4C1B", // أسطح أعلى أو الشريط السفلي
          text: "#F5F8F4", // نص أبيض عاجي دافئ ومريح للعين
          muted: "#B8C6B3", // نص ثانوي بلون أخضر رمادي فاتح
          border: "#335522", // حدود هادئة منسجمة مع البطاقات
          accent: "#F8D299", // الذهبي الأساسي للأزرار والوسوم
          "accent-soft": "#E7B973",
        },
      },
    },
  },
  plugins: [],
};
