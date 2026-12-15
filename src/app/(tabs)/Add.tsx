import React, { type ComponentRef, useRef, useState } from "react";
import {
  View,
  TouchableOpacity,
  Pressable,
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
import { AmbientBackground } from "../../components/AmbientBackground";
import {
  X,
  Check,
  ChevronDown,
  Plus,
  BookOpen,
  Search,
} from "lucide-react-native";
import { useNotesStore } from "../../store/useNotesStore";
import { getAllSurahs, getAyahText } from "../../services/quranService";
import {
  ResponsiveText as Text,
  ResponsiveTextInput as TextInput,
} from "../../components/ResponsiveText";
import { useResponsive } from "../../constants/responsive";

const SURAHS = getAllSurahs();

type NoteType = "ayah" | "hadith" | "reflection";

const normalizeSurahSearch = (value: string) =>
  value
    .replace(/[أإآٱ]/g, "ا")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[٠-٩]/g, (digit) =>
      String.fromCharCode(digit.charCodeAt(0) - 0x0660 + 0x30),
    )
    .trim()
    .toLowerCase();

export default function AddScreen() {
  const responsive = useResponsive();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const addNote = useNotesStore((state) => state.addNote);

  // الحالة العامة
  const [type, setType] = useState<NoteType>("ayah");
  const [text, setText] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState("");
  const [tagModalVisible, setTagModalVisible] = useState(false);

  // حقول خاصة بالآية
  const [surahName, setSurahName] = useState("");
  const [selectedSurahNumber, setSelectedSurahNumber] = useState<number | null>(
    null,
  );
  const [ayahNumber, setAyahNumber] = useState("");
  const [surahModalVisible, setSurahModalVisible] = useState(false);
  const [surahSearch, setSurahSearch] = useState("");

  // حقول خاصة بالحديث
  const [hadithText, setHadithText] = useState("");
  const [hadithSource, setHadithSource] = useState("");

  const selectedSurah = SURAHS.find(
    (surah) => surah.surahNumber === selectedSurahNumber,
  );
  const normalizedSurahSearch = normalizeSurahSearch(surahSearch);
  const filteredSurahs = normalizedSurahSearch
    ? SURAHS.filter(
        (surah) =>
          normalizeSurahSearch(surah.surahName).includes(
            normalizedSurahSearch,
          ) || String(surah.surahNumber).includes(normalizedSurahSearch),
      )
    : SURAHS;
  const parsedAyahNumber = ayahNumber.trim() ? Number(ayahNumber.trim()) : NaN;
  const isAyahNumberInRange =
    Number.isInteger(parsedAyahNumber) &&
    !!selectedSurah &&
    parsedAyahNumber >= 1 &&
    parsedAyahNumber <= selectedSurah.ayahCount;
  const resolvedAyahText =
    type === "ayah" && selectedSurahNumber !== null && isAyahNumberInRange
      ? getAyahText(selectedSurahNumber, parsedAyahNumber)
      : null;

  const handleSelectSurah = (selected: (typeof SURAHS)[number]) => {
    if (selected.surahNumber !== selectedSurahNumber) {
      setAyahNumber("");
    }
    setSelectedSurahNumber(selected.surahNumber);
    setSurahName(selected.surahName);
    setSurahModalVisible(false);
  };

  const handleChangeAyahNumber = (value: string) => {
    setAyahNumber(value);
  };

  const handleAddTag = () => {
    const trimmed = newTagInput.trim().replace(/^#/, "").trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags((prev) => [...prev, trimmed]);
      setNewTagInput("");
    }
  };

  const handleAddSuggestedTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  };

  const handleRemoveTag = (indexToRemove: number) => {
    setTags((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSave = async () => {
    if (!text.trim()) {
      Alert.alert("تنبيه", "فضلاً اكتب نص التأمل أو الفائدة أولاً.");
      return;
    }

    if (type === "ayah" && (!surahName || !ayahNumber.trim())) {
      Alert.alert("تنبيه", "فضلاً حدد السورة ورقم الآية.");
      return;
    }

    try {
      await addNote({
        text: text.trim(),
        type,
        surahName: type === "ayah" ? surahName : undefined,
        ayahNumber: type === "ayah" ? Number(ayahNumber) : undefined,
        ayahText: type === "ayah" ? (resolvedAyahText ?? "") : undefined,
        hadithText: type === "hadith" ? hadithText.trim() : undefined,
        hadithSource: type === "hadith" ? hadithSource.trim() : undefined,
        tags: tags.map((t, idx) => ({ id: `t-${idx}-${Date.now()}`, name: t })),
      });

      setText("");
      setSurahName("");
      setSelectedSurahNumber(null);
      setAyahNumber("");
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
    <SafeAreaView
      className="flex-1 bg-light-bg dark:bg-dark-bg"
      edges={["top"]}
    >
      <AmbientBackground />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        {/* شريط علوي (الهيدر) */}
        <View
          style={{
            width: Math.max(
              0,
              Math.min(
                responsive.width - 32,
                responsive.maxContentWidth ?? responsive.width - 32,
              ),
            ),
            alignSelf: "center",
          }}
          className="mt-2 flex-row items-center justify-between overflow-hidden rounded-2xl border border-brand-gold-deep/25 bg-light-surface/65 px-5 py-3 dark:border-brand-gold/25 dark:bg-dark-surface/60"
        >
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.7}
            className="flex-row items-center gap-1 py-1"
          >
            <X size={18} color={isDark ? "#A3B39C" : "#556B4E"} />
            <Text size="small" className="text-light-muted dark:text-dark-muted font-plex text-sm">
              إلغاء
            </Text>
          </TouchableOpacity>

          <Text size="large" className="text-light-text dark:text-dark-text font-plex-bold text-lg">
            تأمل جديد
          </Text>

          <TouchableOpacity
            onPress={handleSave}
            activeOpacity={0.8}
            className="bg-brand-gold-deep dark:bg-brand-gold px-4 py-2 rounded-xl flex-row items-center gap-1.5"
          >
            <Check
              size={16}
              color={isDark ? "#12220D" : "#F5F8F4"}
              strokeWidth={2.5}
            />
            <Text size="small" className="text-[#F5F8F4] dark:text-[#12220D] font-plex-bold text-sm">
              حفظ
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          ref={scrollViewRef}
          className="flex-1 pt-4"
          style={{
            maxWidth: responsive.maxContentWidth,
            alignSelf: "center",
            width: "100%",
          }}
          contentContainerStyle={{
            paddingHorizontal: responsive.scaled(20),
            paddingBottom: responsive.scaled(220),
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* مبدّل نوع الفائدة (Pills) */}
          <View className="mb-6 flex-row overflow-hidden rounded-2xl border border-brand-gold-deep/25 bg-light-surface/65 p-1.5 dark:border-brand-gold/25 dark:bg-dark-surface/60">
            <TouchableOpacity
              onPress={() => setType("ayah")}
              activeOpacity={0.8}
              className={`flex-1 py-2.5 rounded-xl items-center ${
                type === "ayah" ? "bg-brand-gold-deep dark:bg-brand-gold" : ""
              }`}
            >
              <Text
                size="small"
                className={`font-plex-semibold text-sm ${
                  type === "ayah"
                    ? "text-[#F5F8F4] dark:text-[#12220D]"
                    : "text-light-muted dark:text-dark-muted"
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
                size="small"
                className={`font-plex-semibold text-sm ${
                  type === "hadith"
                    ? "text-[#F5F8F4] dark:text-[#12220D]"
                    : "text-light-muted dark:text-dark-muted"
                }`}
              >
                حديث
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setType("reflection")}
              activeOpacity={0.8}
              className={`flex-1 py-2.5 rounded-xl items-center ${
                type === "reflection"
                  ? "bg-brand-gold-deep dark:bg-brand-gold"
                  : ""
              }`}
            >
              <Text
                size="small"
                className={`font-plex-semibold text-sm ${
                  type === "reflection"
                    ? "text-[#F5F8F4] dark:text-[#12220D]"
                    : "text-light-muted dark:text-dark-muted"
                }`}
              >
                خاطرة
              </Text>
            </TouchableOpacity>
          </View>

          {/* حقول الآية */}
          {type === "ayah" && (
            <View className="mb-5 overflow-hidden rounded-2xl border border-brand-gold-deep/25 bg-light-surface/65 p-3.5 dark:border-brand-gold/25 dark:bg-dark-surface/55">
              <Text size="small" className="text-light-text dark:text-dark-text text-sm font-plex-semibold mb-2.5">
                مرجع الآية
              </Text>
              <View className="flex-row gap-3 mb-3.5">
                <View className="flex-1">
                  <Text size="caption" className="text-light-muted dark:text-dark-muted text-xs font-plex mb-1.5">
                    السورة
                  </Text>
                  <TouchableOpacity
                    onPress={() => setSurahModalVisible(true)}
                    activeOpacity={0.8}
                    className="flex-row items-center justify-between overflow-hidden rounded-xl border border-brand-gold-deep/20 bg-light-surface/75 px-3.5 py-3 dark:border-brand-gold/20 dark:bg-[#1B2E10]/40"
                  >
                    <Text size="small" className="text-light-text dark:text-dark-text font-plex-medium text-sm">
                      {selectedSurah
                        ? `${selectedSurah.surahNumber}. ${selectedSurah.surahName}`
                        : "اختر السورة"}
                    </Text>
                    <ChevronDown
                      size={16}
                      color={isDark ? "#A3B39C" : "#556B4E"}
                    />
                  </TouchableOpacity>
                </View>

                <View className="w-28">
                  <Text size="caption" className="text-light-muted dark:text-dark-muted text-xs font-plex mb-1.5">
                    رقم الآية
                  </Text>
                  <TextInput
                    size="small"
                    lineHeight={24}
                    value={ayahNumber}
                    onChangeText={handleChangeAyahNumber}
                    keyboardType="number-pad"
                    placeholder="152"
                    placeholderTextColor="#6B7863"
                    className="rounded-xl border border-brand-gold-deep/20 bg-light-surface/75 px-3.5 py-3 text-center font-plex-medium text-sm text-light-text dark:border-brand-gold/20 dark:bg-[#1B2E10]/40 dark:text-dark-text"
                  />
                </View>
              </View>

              {resolvedAyahText ? (
                <View className="mb-2 overflow-hidden rounded-2xl border border-brand-gold-deep/25 bg-light-surface/75 p-4 dark:border-brand-gold/25 dark:bg-[#1B2E10]/45">
                  <Text size="overline" className="text-brand-gold-deep dark:text-brand-gold text-[11px] font-plex-medium mb-1.5">
                    نص الآية الكريمة:
                  </Text>
                  <Text
                    size="large"
                    lineHeight={32}
                    className="text-brand-gold-deep dark:text-brand-gold text-lg leading-8 text-center"
                    style={{
                      fontFamily: "AmiriQuran-Regular",
                      writingDirection: "rtl",
                    }}
                  >
                    {resolvedAyahText}
                  </Text>
                  <Text
                    size="micro"
                    className="text-light-muted/60 dark:text-dark-muted/60 text-[10px] font-plex text-center mt-2"
                    style={{ writingDirection: "rtl" }}
                  >
                    {surahName} : {ayahNumber.trim()}
                  </Text>
                </View>
              ) : ayahNumber.trim() && selectedSurah ? (
                <Text size="caption" className="mb-2 text-right text-xs font-plex text-light-muted dark:text-dark-muted">
                  عدد آيات السورة: {selectedSurah.ayahCount}
                </Text>
              ) : null}
            </View>
          )}

          {/* حقول الحديث */}
          {type === "hadith" && (
            <View className="mb-5 overflow-hidden rounded-2xl border border-brand-gold-deep/25 bg-light-surface/65 p-3.5 dark:border-brand-gold/25 dark:bg-dark-surface/55">
              <Text size="small" className="text-light-text dark:text-dark-text text-sm font-plex-semibold mb-2.5">
                نص الحديث
              </Text>
              <View className="mb-3 min-h-[80px] overflow-hidden rounded-xl border border-brand-gold-deep/20 bg-light-surface/75 p-3.5 dark:border-brand-gold/20 dark:bg-[#1B2E10]/40">
                <TextInput
                  size="small"
                  lineHeight={24}
                  value={hadithText}
                  onChangeText={setHadithText}
                  multiline
                  numberOfLines={3}
                  placeholder="قال رسول الله ﷺ ..."
                  placeholderTextColor="#6B7863"
                  className="min-h-[80px] font-plex text-sm leading-6 text-light-text dark:text-dark-text"
                />
              </View>

              <Text size="small" className="text-light-muted dark:text-dark-muted text-sm font-plex mb-1.5">
                المصدر / التخريج (اختياري)
              </Text>
              <View className="overflow-hidden rounded-xl border border-brand-gold-deep/20 bg-light-surface/75 dark:border-brand-gold/20 dark:bg-[#1B2E10]/40">
                <TextInput
                  size="small"
                  value={hadithSource}
                  onChangeText={setHadithSource}
                  placeholder="مثال: صحيح البخاري، رواه مسلم"
                  placeholderTextColor="#6B7863"
                  className="px-3.5 py-3 font-plex text-sm text-right text-light-text dark:text-dark-text"
                />
              </View>
            </View>
          )}

          {/* الحقل الأساسي: نص التأمل / الفائدة */}
          <View className="mb-5">
            <Text size="small" className="text-light-text dark:text-dark-text text-sm font-plex-semibold mb-2.5">
              نص التأمل / الفائدة
            </Text>
            <View className="min-h-[160px] justify-between overflow-hidden rounded-2xl border border-brand-gold-deep/25 bg-light-surface/65 p-4 dark:border-brand-gold/25 dark:bg-dark-surface/55">
              <TextInput
                size="small"
                lineHeight={24}
                value={text}
                onChangeText={setText}
                onFocus={() => {
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 180);
                }}
                multiline
                placeholder="دوّن هنا ما استقر في قلبك من معنى أو فائدة..."
                placeholderTextColor="#6B7863"
                maxLength={500}
                className="text-light-text dark:text-dark-text font-plex text-sm text-right leading-6 min-h-[110px]"
                textAlignVertical="top"
              />
              <Text size="small" className="text-light-muted/70 dark:text-dark-muted/70 text-sm font-plex mt-2">
                500 / {text.length}
              </Text>
            </View>
          </View>

          {/* قسم الوسوم (التاغات) */}
          <View className="mb-6">
            <Text size="small" className="text-light-text dark:text-dark-text text-sm font-plex-semibold mb-2.5">
              الوسوم (التاغات)
            </Text>
            <View className="flex-row flex-wrap items-center gap-2">
              {tags.map((tag, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => handleRemoveTag(idx)}
                  activeOpacity={0.7}
                  className="flex-row items-center gap-1 rounded-full border border-brand-gold-deep/30 bg-brand-gold-deep/15 px-3 py-1.5 dark:border-brand-gold/30 dark:bg-brand-gold/15"
                >
                  <Text size="small" className="text-brand-gold-deep dark:text-brand-gold text-sm font-plex-medium">
                    #{tag}
                  </Text>
                  <X size={12} color={isDark ? "#D6AF5E" : "#8A6D3B"} />
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                onPress={() => setTagModalVisible(true)}
                activeOpacity={0.8}
                className="flex-row items-center gap-1 rounded-full border border-dashed border-light-muted/60 px-3.5 py-1.5 dark:border-dark-muted/50"
              >
                <Plus size={13} color={isDark ? "#A3B39C" : "#556B4E"} />
                <Text size="small" className="text-light-muted dark:text-dark-muted text-sm font-plex-medium">
                  إضافة وسم
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* مودال إضافة وسم */}
      <Modal
        visible={tagModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setTagModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1 justify-center bg-black/60 px-6"
        >
          <Pressable
            onPress={() => setTagModalVisible(false)}
            className="absolute inset-0"
            accessibilityRole="button"
            accessibilityLabel="إغلاق إضافة وسم"
          />
          <View className="rounded-3xl border border-brand-gold-deep/30 bg-light-bg p-5 dark:border-brand-gold/30 dark:bg-dark-bg">
            <View className="mb-5 flex-row items-center justify-between">
              <Text size="body" className="text-light-text dark:text-dark-text text-right font-plex-bold text-base">
                إضافة وسم
              </Text>
              <TouchableOpacity
                onPress={() => setTagModalVisible(false)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="إغلاق"
                className="rounded-full p-1"
              >
                <X size={20} color={isDark ? "#A3B39C" : "#556B4E"} />
              </TouchableOpacity>
            </View>

            <View className="flex-row-reverse items-center gap-2">
              <TouchableOpacity
                onPress={handleAddTag}
                activeOpacity={0.8}
                className="rounded-xl bg-brand-gold-deep px-4 py-3 dark:bg-brand-gold"
              >
                <Text size="small" className="font-plex-bold text-sm text-[#12220D]">
                  إضافة
                </Text>
              </TouchableOpacity>
              <View className="flex-1 overflow-hidden rounded-xl border border-brand-gold-deep/25 bg-light-surface/65 dark:border-brand-gold/25 dark:bg-dark-surface/60">
                <TextInput
                  size="small"
                  value={newTagInput}
                  onChangeText={setNewTagInput}
                  autoFocus
                  placeholder="اكتب اسم الوسم..."
                  placeholderTextColor="#6B7863"
                  returnKeyType="done"
                  onSubmitEditing={handleAddTag}
                  className="px-3.5 py-3 text-right font-plex text-sm text-light-text dark:text-dark-text"
                />
              </View>
            </View>

            <Text size="small" className="mb-2 mt-5 font-plex-semibold text-sm text-light-text dark:text-dark-text">
              اقتراحات سريعة:
            </Text>
            <View className="flex-row flex-wrap justify-start gap-2">
              {["السكينة", "الذكر", "الصبر", "الدعاء", "الشكر"].map((tag) => {
                const isSelected = tags.includes(tag);
                return (
                  <TouchableOpacity
                    key={tag}
                    onPress={() => handleAddSuggestedTag(tag)}
                    activeOpacity={0.8}
                    className={`flex-row items-center rounded-full border px-3 py-1.5 ${
                      isSelected
                        ? "border-brand-gold-deep bg-brand-gold-deep dark:border-brand-gold dark:bg-brand-gold"
                        : "border-brand-gold-deep/30 bg-brand-gold-deep/15 dark:border-brand-gold/30 dark:bg-brand-gold/15"
                    }`}
                  >
                    <Text
                      size="caption"
                      className={`font-plex-medium text-xs ${
                        isSelected
                          ? "text-[#12220D]"
                          : "text-brand-gold-deep dark:text-brand-gold"
                      }`}
                    >
                      {tag}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* مودال اختيار السورة */}
      <Modal
        visible={surahModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setSurahModalVisible(false)}
      >
        <View className="flex-1 justify-end">
          <Pressable
            onPress={() => setSurahModalVisible(false)}
            className="absolute inset-0 bg-black/70"
            accessibilityRole="button"
            accessibilityLabel="إغلاق اختيار السورة"
          />
          <View className="h-[68%] overflow-hidden rounded-t-3xl border-t border-[#E6C27A]/25 bg-[#162611] px-5 pb-6 pt-3">
            <View className="mb-4 h-1 w-10 self-center rounded-full bg-[#E6C27A]/45" />

            <View className="mb-4 flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <BookOpen color="#E6C27A" size={19} strokeWidth={1.8} />
                <Text size="body" className="font-plex-bold text-base text-[#F5F0E3]">
                  اختر السورة
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setSurahModalVisible(false)}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel="إغلاق"
                className="h-9 w-9 items-center justify-center rounded-full border border-[#E6C27A]/20 bg-[#1F3619]"
              >
                <X color="#E6C27A" size={18} strokeWidth={2} />
              </TouchableOpacity>
            </View>

            <View className="mb-3 flex-row-reverse items-center rounded-xl border border-[#E6C27A]/30 bg-[#1F3619] px-3">
              <Search color="#E6C27A" size={18} strokeWidth={1.8} />
              <TextInput
                size="small"
                value={surahSearch}
                onChangeText={setSurahSearch}
                placeholder="ابحث باسم السورة أو رقمها..."
                placeholderTextColor="#A3B39C"
                className="flex-1 px-2.5 py-3 text-right font-plex text-sm text-[#F5F0E3]"
                returnKeyType="search"
                accessibilityLabel="ابحث باسم السورة أو رقمها"
              />
            </View>

            <FlatList
              data={filteredSurahs}
              keyExtractor={(item) => String(item.surahNumber)}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => handleSelectSurah(item)}
                  activeOpacity={0.75}
                  className={`flex-row items-center justify-between border-b border-[#E6C27A]/10 px-2 py-3 ${
                    item.surahNumber === selectedSurahNumber
                      ? "bg-[#E6C27A]/[0.08]"
                      : ""
                  }`}
                >
                  <View className="flex-row items-center gap-3">
                    <View className="h-8 w-8 items-center justify-center rounded-full border border-[#E6C27A]/35 bg-[#1F3619]">
                      <Text size="caption" className="font-plex-semibold text-xs text-[#E6C27A]">
                        {item.surahNumber}
                      </Text>
                    </View>
                    <Text size="small" className="font-plex-medium text-sm text-[#F5F0E3]">
                      سورة {item.surahName}
                    </Text>
                  </View>

                  <View className="flex-row items-center gap-3">
                    {item.surahNumber === selectedSurahNumber && (
                      <Check color="#E6C27A" size={17} strokeWidth={2.2} />
                    )}
                    <Text size="caption" className="font-plex text-xs text-[#A3B39C]">
                      {item.ayahCount} آية
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
