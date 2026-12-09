import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  useColorScheme,
  Modal,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { X, Check, ChevronDown, Plus } from "lucide-react-native";
import { useNotesStore } from "../../store/useNotesStore";

// قائمة سور القرآن الأساسية للاختيار السريع
const QURAN_SURAHS = [
  "الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس",
  "هود", "يوسف", "الرعد", "إبراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه",
  "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم",
  "لقمان", "السجدة", "الأحزاب", "سبأ", "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر",
  "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف", "محمد", "الفتح", "الحجرات", "ق",
  "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة", "الحشر", "الممتحنة",
  "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة", "المعارج",
  "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الإنسان", "المرسلات", "النبأ", "النازعات", "عبس",
  "التكوير", "الانفطار", "المطففين", "الانشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد",
  "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات",
  "القارعة", "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر",
  "المسد", "الإخلاص", "الفلق", "الناس"
];

type NoteType = "ayah" | "hadith" | "reflection";

function getAutoAyahText(surahName: string, ayahNumber: string): string {
  if (!surahName || !ayahNumber.trim()) return "";

  if (surahName === "البقرة" && ayahNumber.trim() === "152") {
    return "فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ";
  }
  if (surahName === "الرعد" && ayahNumber.trim() === "28") {
    return "الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ";
  }

  return `[نص الآية الكريمة ${ayahNumber.trim()} من سورة ${surahName}]`;
}

export default function AddScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const addNote = useNotesStore((state) => state.addNote);

  // الحالة العامة
  const [type, setType] = useState<NoteType>("ayah");
  const [text, setText] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState("");
  const [isAddingTag, setIsAddingTag] = useState(false);

  // حقول خاصة بالآية
  const [surahName, setSurahName] = useState("");
  const [ayahNumber, setAyahNumber] = useState("");
  const [customAyahText, setCustomAyahText] = useState<string | null>(null);
  const [surahModalVisible, setSurahModalVisible] = useState(false);

  // حقول خاصة بالحديث
  const [hadithText, setHadithText] = useState("");
  const [hadithSource, setHadithSource] = useState("");

  const autoAyahText = useMemo(
    () => (type === "ayah" ? getAutoAyahText(surahName, ayahNumber) : ""),
    [type, surahName, ayahNumber]
  );

  const ayahText = customAyahText ?? autoAyahText;

  const handleSelectSurah = (selected: string) => {
    setSurahName(selected);
    setCustomAyahText(null);
    setSurahModalVisible(false);
  };

  const handleChangeAyahNumber = (value: string) => {
    setAyahNumber(value);
    setCustomAyahText(null);
  };

  const handleAddTag = () => {
    const trimmed = newTagInput.trim().replace(/^#/, "");
    if (trimmed && !tags.includes(trimmed)) {
      setTags((prev) => [...prev, trimmed]);
      setNewTagInput("");
      setIsAddingTag(false);
    }
  };

  const handleRemoveTag = (indexToRemove: number) => {
    setTags((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSave = () => {
    if (!text.trim()) {
      Alert.alert("تنبيه", "فضلاً اكتب نص التأمل أو الفائدة أولاً.");
      return;
    }

    if (type === "ayah" && (!surahName || !ayahNumber.trim())) {
      Alert.alert("تنبيه", "فضلاً حدد السورة ورقم الآية.");
      return;
    }

    try {
      addNote({
        text: text.trim(),
        surahName: type === "ayah" ? surahName : undefined,
        ayahNumber: type === "ayah" ? Number(ayahNumber) : undefined,
        ayahText: type === "ayah" ? ayahText : undefined,
        hadithText: type === "hadith" ? hadithText.trim() : undefined,
        hadithSource: type === "hadith" ? hadithSource.trim() : undefined,
        tags: tags.map((t, idx) => ({ id: `t-${idx}-${Date.now()}`, name: t })),
        id: "",
        createdAt: 0,
        updatedAt: 0
      });

      setText("");
      setSurahName("");
      setAyahNumber("");
      setCustomAyahText(null);
      setHadithText("");
      setHadithSource("");
      setTags([]);

      router.replace("/(tabs)");
    } catch (error) {
      console.error("Error saving note:", error);
      Alert.alert("خطأ", "حدث خطأ أثناء حفظ التأمل.");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-light-bg dark:bg-dark-bg" edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        {/* شريط علوي (الهيدر) */}
        <View className="flex-row items-center justify-between px-5 py-3 border-b border-light-border/70 dark:border-dark-border/60">
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.7}
            className="flex-row items-center gap-1 py-1"
          >
            <X size={18} color={isDark ? "#A3B39C" : "#556B4E"} />
            <Text className="text-light-muted dark:text-dark-muted font-plex text-sm">إلغاء</Text>
          </TouchableOpacity>

          <Text className="text-light-text dark:text-dark-text font-plex-bold text-lg">تأمل جديد</Text>

          <TouchableOpacity
            onPress={handleSave}
            activeOpacity={0.8}
            className="bg-brand-gold-deep dark:bg-brand-gold px-4 py-2 rounded-xl flex-row items-center gap-1.5"
          >
            <Check size={16} color="#12220D" strokeWidth={2.5} />
            <Text className="text-[#12220D] font-plex-bold text-sm">حفظ</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          className="flex-1 px-5 pt-4"
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* مبدّل نوع الفائدة (Pills) */}
          <View className="flex-row bg-light-surface/60 dark:bg-dark-surface/50 p-1.5 rounded-2xl mb-6 border border-light-border/40 dark:border-dark-border/40">
            <TouchableOpacity
              onPress={() => setType("ayah")}
              activeOpacity={0.8}
              className={`flex-1 py-2.5 rounded-xl items-center ${
                type === "ayah" ? "bg-brand-gold-deep dark:bg-brand-gold" : ""
              }`}
            >
              <Text
                className={`font-plex-semibold text-sm ${
                  type === "ayah" ? "text-[#12220D]" : "text-light-muted dark:text-dark-muted"
                }`}
              >
                آية
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setType("hadith")}
              activeOpacity={0.8}
              className={`flex-1 py-2.5 rounded-xl items-center ${
                type === "hadith" ? "bg-brand-gold-deep dark:bg-brand-gold" : ""
              }`}
            >
              <Text
                className={`font-plex-semibold text-sm ${
                  type === "hadith" ? "text-[#12220D]" : "text-light-muted dark:text-dark-muted"
                }`}
              >
                حديث
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setType("reflection")}
              activeOpacity={0.8}
              className={`flex-1 py-2.5 rounded-xl items-center ${
                type === "reflection" ? "bg-brand-gold-deep dark:bg-brand-gold" : ""
              }`}
            >
              <Text
                className={`font-plex-semibold text-sm ${
                  type === "reflection" ? "text-[#12220D]" : "text-light-muted dark:text-dark-muted"
                }`}
              >
                خاطرة
              </Text>
            </TouchableOpacity>
          </View>

          {/* حقول الآية */}
          {type === "ayah" && (
            <View className="mb-5">
              <Text className="text-light-text dark:text-dark-text text-sm font-plex-semibold mb-2.5">
                مرجع الآية
              </Text>
              <View className="flex-row gap-3 mb-3.5">
                <View className="flex-1">
                  <Text className="text-light-muted dark:text-dark-muted text-xs font-plex mb-1.5">السورة</Text>
                  <TouchableOpacity
                    onPress={() => setSurahModalVisible(true)}
                    activeOpacity={0.8}
                    className="bg-light-surface dark:bg-dark-surface border border-light-border/60 dark:border-dark-border/60 rounded-xl px-3.5 py-3 flex-row items-center justify-between"
                  >
                    <Text className="text-light-text dark:text-dark-text font-plex-medium text-sm">
                      {surahName || "اختر السورة"}
                    </Text>
                    <ChevronDown size={16} color={isDark ? "#A3B39C" : "#556B4E"} />
                  </TouchableOpacity>
                </View>

                <View className="w-28">
                  <Text className="text-light-muted dark:text-dark-muted text-xs font-plex mb-1.5">رقم الآية</Text>
                  <TextInput
                    value={ayahNumber}
                    onChangeText={handleChangeAyahNumber}
                    keyboardType="number-pad"
                    placeholder="152"
                    placeholderTextColor="#6B7863"
                    className="bg-light-surface dark:bg-dark-surface border border-light-border/60 dark:border-dark-border/60 rounded-xl px-3.5 py-3 text-light-text dark:text-dark-text font-plex-medium text-sm text-center"
                  />
                </View>
              </View>

              {/* حقل نص الآية المعروض تلقائياً */}
              {surahName && ayahNumber.trim() ? (
                <View className="bg-light-surface/40 dark:bg-dark-surface/30 border border-brand-gold/25 rounded-2xl p-4 mb-2">
                  <Text className="text-brand-gold-deep dark:text-brand-gold text-[11px] font-plex-medium mb-1.5 text-right">
                    نص الآية الكريمة (تلقائي):
                  </Text>
                  <TextInput
                    value={ayahText}
                    onChangeText={(val) => setCustomAyahText(val)}
                    multiline
                    className="text-brand-gold-deep dark:text-brand-gold font-amiri text-lg leading-8 text-center py-1"
                  />
                  <Text className="text-light-muted/60 dark:text-dark-muted/60 text-[10px] font-plex text-center mt-2">
                    {surahName} : {ayahNumber.trim()}
                  </Text>
                </View>
              ) : null}
            </View>
          )}

          {/* حقول الحديث */}
          {type === "hadith" && (
            <View className="mb-5">
              <Text className="text-light-text dark:text-dark-text text-sm font-plex-semibold mb-2.5">نص الحديث</Text>
              <TextInput
                value={hadithText}
                onChangeText={setHadithText}
                multiline
                numberOfLines={3}
                placeholder="اكتب نص الحديث الشريف هنا..."
                placeholderTextColor="#6B7863"
                className="bg-light-surface dark:bg-dark-surface border border-light-border/60 dark:border-dark-border/60 rounded-xl p-3.5 text-light-text dark:text-dark-text font-plex text-sm text-right leading-6 mb-3 min-h-[80px]"
              />

              <Text className="text-light-muted dark:text-dark-muted text-xs font-plex mb-1.5">المصدر / التخريج (اختياري)</Text>
              <TextInput
                value={hadithSource}
                onChangeText={setHadithSource}
                placeholder="مثال: صحيح البخاري، رواه مسلم"
                placeholderTextColor="#6B7863"
                className="bg-light-surface dark:bg-dark-surface border border-light-border/60 dark:border-dark-border/60 rounded-xl px-3.5 py-3 text-light-text dark:text-dark-text font-plex text-sm text-right"
              />
            </View>
          )}

          {/* الحقل الأساسي: نص التأمل / الفائدة */}
          <View className="mb-5">
            <Text className="text-light-text dark:text-dark-text text-sm font-plex-semibold mb-2.5">
              نص التأمل / الفائدة
            </Text>
            <View className="bg-light-surface dark:bg-dark-surface border border-light-border/60 dark:border-dark-border/60 rounded-2xl p-4 min-h-[160px] justify-between">
              <TextInput
                value={text}
                onChangeText={setText}
                multiline
                placeholder="اكتب هنا ما تدبرته من معاني الفائدة وأثرها على القلب والسكينة..."
                placeholderTextColor="#6B7863"
                maxLength={500}
                className="text-light-text dark:text-dark-text font-plex text-sm text-right leading-6 min-h-[110px]"
                textAlignVertical="top"
              />
              <Text className="text-light-muted/70 dark:text-dark-muted/70 text-xs font-plex text-left mt-2">
                {text.length} / 500
              </Text>
            </View>
          </View>

          {/* قسم الوسوم (التاغات) */}
          <View className="mb-6">
            <Text className="text-light-text dark:text-dark-text text-sm font-plex-semibold mb-2.5">
              الوسوم (التاغات)
            </Text>
            <View className="flex-row flex-wrap items-center gap-2">
              {tags.map((tag, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => handleRemoveTag(idx)}
                  activeOpacity={0.7}
                  className="bg-brand-gold-deep/15 dark:bg-brand-gold/10 border border-brand-gold-deep/30 dark:border-brand-gold/30 rounded-full px-3 py-1.5 flex-row items-center gap-1"
                >
                  <Text className="text-brand-gold-deep dark:text-brand-gold text-xs font-plex-medium">#{tag}</Text>
                  <X size={12} color={isDark ? "#D6AF5E" : "#8A6D3B"} />
                </TouchableOpacity>
              ))}

              {isAddingTag ? (
                <View className="flex-row items-center bg-light-surface dark:bg-dark-surface border border-brand-gold/30 rounded-full pl-2 pr-3 py-1 gap-1.5">
                  <TextInput
                    value={newTagInput}
                    onChangeText={setNewTagInput}
                    autoFocus
                    placeholder="وسم جديد"
                    placeholderTextColor="#6B7863"
                    onSubmitEditing={handleAddTag}
                    className="text-light-text dark:text-dark-text font-plex text-xs min-w-[70px] text-right py-0.5"
                  />
                  <TouchableOpacity onPress={handleAddTag}>
                    <Check size={14} color={isDark ? "#D6AF5E" : "#8A6D3B"} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setIsAddingTag(false)}>
                    <X size={14} color="#6B7863" />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={() => setIsAddingTag(true)}
                  activeOpacity={0.8}
                  className="border border-dashed border-light-muted/60 dark:border-dark-muted/50 rounded-full px-3.5 py-1.5 flex-row items-center gap-1"
                >
                  <Plus size={13} color={isDark ? "#A3B39C" : "#556B4E"} />
                  <Text className="text-light-muted dark:text-dark-muted text-xs font-plex-medium">إضافة وسم</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* مودال اختيار السورة */}
      <Modal
        visible={surahModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSurahModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-light-bg dark:bg-dark-bg rounded-t-3xl h-[65%] px-5 pt-4 pb-6">
            <View className="flex-row items-center justify-between pb-3 mb-3 border-b border-light-border dark:border-dark-border">
              <Text className="text-light-text dark:text-dark-text font-plex-bold text-base">اختر السورة</Text>
              <TouchableOpacity onPress={() => setSurahModalVisible(false)}>
                <Text className="text-brand-gold-deep dark:text-brand-gold font-plex-semibold text-sm">إغلاق</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={QURAN_SURAHS}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => handleSelectSurah(item)}
                  className="py-3.5 border-b border-light-border/40 dark:border-dark-border/30"
                >
                  <Text className="text-light-text dark:text-dark-text font-plex text-sm"> سورة {item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}