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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { AmbientBackground } from "../../components/AmbientBackground";
import { GlassCard } from "../../components/GlassCard";
import { X, Check, ChevronDown, Plus } from "lucide-react-native";
import { useNotesStore } from "../../store/useNotesStore";
import {
  getAllSurahs,
  getAyahText,
  type AyahItem,
} from "../../services/quranService";
import {
  ResponsiveText as Text,
  ResponsiveTextInput as TextInput,
} from "../../components/ResponsiveText";
import { useResponsive } from "../../constants/responsive";
import SurahPickerSheet, {
  type SurahPickerSheetRef,
} from "../../components/bottom-sheets/SurahPickerSheet";
import AyahPickerSheet, {
  type AyahPickerSheetRef,
} from "../../components/bottom-sheets/AyahPickerSheet";

/** Subtle glass styling for inner input/field surfaces (no nested BlurView). */
const innerFieldGlass = (isDark: boolean) => ({
  backgroundColor: isDark
    ? "rgba(255, 255, 255, 0.06)"
    : "rgba(255, 255, 255, 0.45)",
  borderColor: isDark
    ? "rgba(255, 255, 255, 0.14)"
    : "rgba(255, 255, 255, 0.70)",
});

const SURAHS = getAllSurahs();
const HADITH_PREFIX = "قال رسول الله ﷺ: ";

type NoteType = "ayah" | "hadith" | "reflection";
type HadithKind = "saying" | "narration";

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

  const surahPickerRef = useRef<SurahPickerSheetRef>(null);
  const ayahPickerRef = useRef<AyahPickerSheetRef>(null);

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
  const [hadithKind, setHadithKind] = useState<HadithKind>("saying");
  const [hadithBody, setHadithBody] = useState("");
  const [hadithNarrator, setHadithNarrator] = useState("");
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

  const parsedAyahNumber = ayahNumber.trim()
    ? Number(ayahNumber.trim())
    : NaN;

  const isAyahNumberInRange =
    Number.isInteger(parsedAyahNumber) &&
    !!selectedSurah &&
    parsedAyahNumber >= 1 &&
    parsedAyahNumber <= selectedSurah.ayahCount;

  const resolvedAyahText =
    type === "ayah" && selectedSurahNumber !== null && isAyahNumberInRange
      ? getAyahText(selectedSurahNumber, parsedAyahNumber)
      : null;

  const selectHadithType = () => {
    setType("hadith");
  };

  const handleSelectSurah = (selected: (typeof SURAHS)[number]) => {
    if (selected.surahNumber !== selectedSurahNumber) {
      setAyahNumber("");
    }

    setSelectedSurahNumber(selected.surahNumber);
    setSurahName(selected.surahName);
    setSurahModalVisible(false);
  };

  const handleSelectAyah = (ayah: AyahItem) => {
    setAyahNumber(String(ayah.ayahNumber));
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
      prev.includes(tag)
        ? prev.filter((item) => item !== tag)
        : [...prev, tag],
    );
  };

  const handleRemoveTag = (indexToRemove: number) => {
    setTags((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const buildHadithText = () => {
    const body = hadithBody.trim();
    if (!body) return undefined;

    if (hadithKind === "saying") {
      return body.startsWith(HADITH_PREFIX.trim())
        ? body
        : `${HADITH_PREFIX}${body}`;
    }

    const narrator = hadithNarrator.trim();
    const startsWithNarration = /^(عن|سمعت|رأيت|كان|أوصاني|صليت)/u.test(
      body,
    );

    if (narrator && !startsWithNarration) {
      return `عن ${narrator}: ${body}`;
    }

    return body;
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

    if (type === "hadith" && !hadithBody.trim()) {
      Alert.alert("تنبيه", "فضلاً اكتب متن الحديث أو المروي أولاً.");
      return;
    }

    try {
      await addNote({
        text: text.trim(),
        type,
        surahName: type === "ayah" ? surahName : undefined,
        ayahNumber: type === "ayah" ? Number(ayahNumber) : undefined,
        ayahText: type === "ayah" ? (resolvedAyahText ?? "") : undefined,

        hadithText: type === "hadith" ? buildHadithText() : undefined,

        hadithNarrator:
          type === "hadith" ? hadithNarrator.trim() : undefined,

        hadithSource:
          type === "hadith" ? hadithSource.trim() : undefined,

        tags: tags.map((t, idx) => ({
          id: `t-${idx}-${Date.now()}`,
          name: t,
        })),
      });

      // إعادة ضبط الحقول بعد الحفظ
      setText("");
      setSurahName("");
      setSelectedSurahNumber(null);
      setAyahNumber("");
      setHadithKind("saying");
      setHadithBody("");
      setHadithNarrator("");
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
        <GlassCard
          radius={16}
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
          className="mt-2 flex-row items-center justify-between px-5 py-3"
        >
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.7}
            className="flex-row items-center gap-1 py-1"
          >
            <X size={18} color={isDark ? "#A3B39C" : "#556B4E"} />
            <Text
              size="small"
              className="text-light-muted dark:text-dark-muted font-plex text-sm"
            >
              إلغاء
            </Text>
          </TouchableOpacity>

          <Text
            size="large"
            className="text-light-text dark:text-dark-text font-plex-bold text-lg"
          >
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
            <Text
              size="small"
              className="text-[#F5F8F4] dark:text-[#12220D] font-plex-bold text-sm"
            >
              حفظ
            </Text>
          </TouchableOpacity>
        </GlassCard>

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
          {/* مبدّل نوع الفائدة */}
          <GlassCard radius={16} className="mb-6 flex-row p-1.5">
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
              onPress={selectHadithType}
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
          </GlassCard>

          {/* حقول الآية */}
          {type === "ayah" && (
            <GlassCard radius={16} className="mb-5 p-3.5">
              <Text
                size="small"
                className="text-light-text dark:text-dark-text text-sm font-plex-semibold mb-2.5"
              >
                مرجع الآية
              </Text>

              <View className="flex-row gap-3 mb-3.5">
                <View className="flex-1">
                  <Text
                    size="caption"
                    className="text-light-muted dark:text-dark-muted text-xs font-plex mb-1.5"
                  >
                    السورة
                  </Text>

                  <TouchableOpacity
                    onPress={() => surahPickerRef.current?.present()}
                    activeOpacity={0.8}
                    style={innerFieldGlass(isDark)}
                    className="flex-row items-center justify-between overflow-hidden rounded-xl border px-3.5 py-3"
                  >
                    <Text
                      size="small"
                      className="text-light-text dark:text-dark-text font-plex-medium text-sm"
                    >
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
                  <Text
                    size="caption"
                    className="text-light-muted dark:text-dark-muted text-xs font-plex mb-1.5"
                  >
                    رقم الآية
                  </Text>

                  <TouchableOpacity
                    onPress={() => ayahPickerRef.current?.present()}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel="اختيار رقم الآية"
                    style={innerFieldGlass(isDark)}
                    className="items-center justify-center rounded-xl border px-3.5 py-3"
                  >
                    <Text
                      size="small"
                      lineHeight={24}
                      className={`font-plex-medium text-sm ${
                        ayahNumber
                          ? "text-light-text dark:text-dark-text"
                          : "text-light-muted dark:text-dark-muted"
                      }`}
                    >
                      {ayahNumber || "152"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {resolvedAyahText ? (
                <View
                  style={innerFieldGlass(isDark)}
                  className="mb-2 overflow-hidden rounded-2xl border p-4"
                >
                  <Text
                    size="overline"
                    className="text-brand-gold-deep dark:text-brand-gold text-[11px] font-plex-medium mb-1.5"
                  >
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
                <Text
                  size="caption"
                  className="mb-2 text-xs font-plex text-light-muted dark:text-dark-muted"
                >
                  عدد آيات السورة: {selectedSurah.ayahCount}
                </Text>
              ) : null}
            </GlassCard>
          )}

          {/* حقول الحديث */}
          {type === "hadith" && (
            <GlassCard radius={16} className="mb-5 p-3.5">
              <Text
                size="small"
                className="text-light-text dark:text-dark-text text-sm font-plex-semibold mb-2.5"
              >
                نوع الحديث
              </Text>

              <View
                style={innerFieldGlass(isDark)}
                className="mb-3 flex-row rounded-xl border p-1"
              >
                <TouchableOpacity
                  onPress={() => setHadithKind("saying")}
                  activeOpacity={0.8}
                  className={`flex-1 py-2 rounded-lg items-center ${
                    hadithKind === "saying"
                      ? "bg-brand-gold-deep dark:bg-brand-gold"
                      : ""
                  }`}
                >
                  <Text
                    size="caption"
                    className={`font-plex-semibold text-xs ${
                      hadithKind === "saying"
                        ? "text-[#F5F8F4] dark:text-[#12220D]"
                        : "text-light-muted dark:text-dark-muted"
                    }`}
                  >
                    قولي
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setHadithKind("narration")}
                  activeOpacity={0.8}
                  className={`flex-1 py-2 rounded-lg items-center ${
                    hadithKind === "narration"
                      ? "bg-brand-gold-deep dark:bg-brand-gold"
                      : ""
                  }`}
                >
                  <Text
                    size="caption"
                    className={`font-plex-semibold text-xs ${
                      hadithKind === "narration"
                        ? "text-[#F5F8F4] dark:text-[#12220D]"
                        : "text-light-muted dark:text-dark-muted"
                    }`}
                  >
                    فعلي / مروي
                  </Text>
                </TouchableOpacity>
              </View>

              <Text
                size="small"
                className="text-light-text dark:text-dark-text text-sm font-plex-semibold mb-2.5"
              >
                نص الحديث
              </Text>

              <View
                style={innerFieldGlass(isDark)}
                className="mb-3 min-h-[110px] overflow-hidden rounded-xl border p-3.5"
              >
                {hadithKind === "saying" && (
                  <Text
                    size="body"
                    lineHeight={24}
                    className="mb-1 font-plex-semibold text-sm text-light-muted dark:text-dark-muted"
                  >
                    {HADITH_PREFIX.trim()}
                  </Text>
                )}

                <TextInput
                  size="small"
                  lineHeight={24}
                  value={hadithBody}
                  onChangeText={setHadithBody}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  placeholder={
                    hadithKind === "saying"
                      ? "اكتب متن الحديث هنا..."
                      : "مثال: أوصاني خليلي ﷺ بثلاث... أو عن عائشة رضي الله عنها..."
                  }
                  placeholderTextColor="#6B7863"
                  className="min-h-[70px] font-plex text-sm leading-6 text-brand-gold-deep dark:text-brand-gold"
                  style={{
                    writingDirection: "rtl",
                    textAlignVertical: "top",
                  }}
                />
              </View>

              <Text
                size="small"
                className="text-light-muted dark:text-dark-muted text-sm font-plex mb-1.5"
              >
                الراوي
              </Text>

              <View
                style={innerFieldGlass(isDark)}
                className="mb-3 overflow-hidden rounded-xl border"
              >
                <TextInput
                  size="small"
                  value={hadithNarrator}
                  onChangeText={setHadithNarrator}
                  placeholder="مثال: أبو هريرة رضي الله عنه"
                  placeholderTextColor="#6B7863"
                  className="px-3.5 py-3 font-plex text-sm text-light-text dark:text-dark-text"
                />
              </View>

              <Text
                size="small"
                className="text-light-muted dark:text-dark-muted text-sm font-plex mb-1.5"
              >
                المصدر / التخريج (اختياري)
              </Text>

              <View
                style={innerFieldGlass(isDark)}
                className="overflow-hidden rounded-xl border"
              >
                <TextInput
                  size="small"
                  value={hadithSource}
                  onChangeText={setHadithSource}
                  placeholder="مثال: صحيح البخاري، رواه مسلم"
                  placeholderTextColor="#6B7863"
                  className="px-3.5 py-3 font-plex text-sm text-light-text dark:text-dark-text"
                />
              </View>
            </GlassCard>
          )}

          {/* الحقل الأساسي: نص التأمل / الفائدة */}
          <View className="mb-5">
            <Text
              size="small"
              className="text-light-text dark:text-dark-text text-sm font-plex-semibold mb-2.5"
            >
              نص التأمل / الفائدة
            </Text>

            <GlassCard radius={16} className="min-h-[160px] justify-between p-4">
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
                className="text-light-text dark:text-dark-text font-plex text-sm leading-6 min-h-[110px]"
                textAlignVertical="top"
              />

              <Text
                size="small"
                className="text-light-muted/70 dark:text-dark-muted/70 text-sm font-plex mt-2"
              >
                500 / {text.length}
              </Text>
            </GlassCard>
          </View>

          {/* قسم الوسوم */}
          <View className="mb-6">
            <Text
              size="small"
              className="text-light-text dark:text-dark-text text-sm font-plex-semibold mb-2.5"
            >
              الوسوم (التاغات)
            </Text>

            <View className="flex-row flex-wrap items-center gap-2">
              {tags.map((tag, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => handleRemoveTag(idx)}
                  activeOpacity={0.7}
                  style={innerFieldGlass(isDark)}
                  className="flex-row items-center gap-1 rounded-full border px-3 py-1.5"
                >
                  <Text
                    size="small"
                    className="text-brand-gold-deep dark:text-brand-gold text-sm font-plex-medium"
                  >
                    #{tag}
                  </Text>

                  <X size={12} color={isDark ? "#D6AF5E" : "#8A6D3B"} />
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                onPress={() => setTagModalVisible(true)}
                activeOpacity={0.8}
                style={innerFieldGlass(isDark)}
                className="flex-row items-center gap-1 rounded-full border border-dashed px-3.5 py-1.5"
              >
                <Plus size={13} color={isDark ? "#A3B39C" : "#556B4E"} />

                <Text
                  size="small"
                  className="text-light-muted dark:text-dark-muted text-sm font-plex-medium"
                >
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

          <GlassCard radius={24} className="p-5">
            <View className="mb-5 flex-row items-center justify-between">
              <Text
                size="body"
                className="text-light-text dark:text-dark-text font-plex-bold text-base"
              >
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
                <Text
                  size="small"
                  className="font-plex-bold text-sm text-[#12220D]"
                >
                  إضافة
                </Text>
              </TouchableOpacity>

              <View
                style={innerFieldGlass(isDark)}
                className="flex-1 overflow-hidden rounded-xl border"
              >
                <TextInput
                  size="small"
                  value={newTagInput}
                  onChangeText={setNewTagInput}
                  autoFocus
                  placeholder="اكتب اسم الوسم..."
                  placeholderTextColor="#6B7863"
                  returnKeyType="done"
                  onSubmitEditing={handleAddTag}
                  className="px-3.5 py-3 font-plex text-sm text-light-text dark:text-dark-text"
                />
              </View>
            </View>

            <Text
              size="small"
              className="mb-2 mt-5 font-plex-semibold text-sm text-light-text dark:text-dark-text"
            >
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
                    style={!isSelected ? innerFieldGlass(isDark) : undefined}
                    className={`flex-row items-center rounded-full border px-3 py-1.5 ${
                      isSelected
                        ? "border-brand-gold-deep bg-brand-gold-deep dark:border-brand-gold dark:bg-brand-gold"
                        : ""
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
          </GlassCard>
        </KeyboardAvoidingView>
      </Modal>

      {/* اختيار السورة */}
      <SurahPickerSheet
        ref={surahPickerRef}
        selectedSurahNumber={selectedSurahNumber}
        onSelect={handleSelectSurah}
      />

      {/* اختيار الآية */}
      <AyahPickerSheet
        ref={ayahPickerRef}
        surahNumber={selectedSurahNumber}
        selectedAyahNumber={isAyahNumberInRange ? parsedAyahNumber : null}
        onSelect={handleSelectAyah}
      />
    </SafeAreaView>
  );
}