import { NoteWithTags } from "../types";

export const MOCK_NOTES: NoteWithTags[] = [
  {
    id: "1",
    ayahText: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
    surahName: "الرعد",
    ayahNumber: 28,
    text: "الذكر يوقظ القلب من غفلته، والشكر يثبّت الطمأنينة ويزيد النعم بركة؛ كلما استشعرت معية الله هدأ قلقك.",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    tags: [
      { id: "t1", name: "الشكر" },
      { id: "t2", name: "الذكر" },
    ],
  },
  {
    id: "2",
    ayahText: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
    surahName: "الرعد",
    ayahNumber: 28,
    text: "الخشوع يبدأ حين تتوقف عن استعجال يومك وتستمع لمعنى الكلمات؛ سكينة دقائق قليلة بصدق تغيّر مزاج اليوم كاملاً.",
    createdAt: Date.now() - 1000,
    updatedAt: Date.now() - 1000,
    tags: [{ id: "t3", name: "الخشوع" }],
  },
  {
    id: "3",
    ayahText: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
    surahName: "الرعد",
    ayahNumber: 28,
    text: "الابتلاء أحياناً ليس عقوبة بقدر ما هو تربية تصفّي ما علق بالقلب وتفتح باب الرضا والصبر الجميل.",
    createdAt: Date.now() - 2000,
    updatedAt: Date.now() - 2000,
    tags: [{ id: "t4", name: "الابتلاء" }],
  },
  {
    id: "4",
    ayahText: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
    surahName: "الرعد",
    ayahNumber: 28,
    text: "الابتلاء أحياناً ليس عقوبة بقدر ما هو تربية تصفّي ما علق بالقلب وتفتح باب الرضا والصبر الجميل.",
    createdAt: Date.now() - 2000,
    updatedAt: Date.now() - 2000,
    tags: [{ id: "t4", name: "الابتلاء" }],
  },

];
