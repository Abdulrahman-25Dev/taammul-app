// عدّل المسار حسب مكان حفظ ملف quran.json
import quranData from "../data/quran.json";

export interface AyahItem {
  ayahNumber: number;
  text: string;
}

export interface SurahItem {
  surahNumber: number;
  surahName: string;
  ayahCount: number;
  ayahs: AyahItem[];
}

const surahs: SurahItem[] = quranData as SurahItem[];

export function getAllSurahs(): Pick<SurahItem, "surahNumber" | "surahName" | "ayahCount">[] {
  return surahs.map(({ surahNumber, surahName, ayahCount }) => ({
    surahNumber,
    surahName,
    ayahCount,
  }));
}

export function getSurahByNumber(surahNumber: number): SurahItem | undefined {
  return surahs.find((s) => s.surahNumber === surahNumber);
}

export function getAyahText(surahNumber: number, ayahNumber: number): string | null {
  const surah = getSurahByNumber(surahNumber);
  if (!surah) return null;

  if (!Number.isInteger(ayahNumber) || ayahNumber < 1 || ayahNumber > surah.ayahCount) {
    return null;
  }

  const ayah = surah.ayahs.find((a) => a.ayahNumber === ayahNumber);
  return ayah ? ayah.text : null;
}