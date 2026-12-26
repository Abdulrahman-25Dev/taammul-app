
import { type ComponentRef, useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Share,
  ScrollView,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Heart,
  Pencil,
  Plus,
  Share2,
  Trash2,
  X,
} from "lucide-react-native";
import { AmbientBackground } from "../../components/AmbientBackground";
import { GlassCard } from "../../components/GlassCard";
import { useNotesStore } from "../../store/useNotesStore";
import { getAllSurahs, getAyahText } from "../../services/quranService";
import type { NoteType, NoteWithTags, Tag } from "../../types";
import { CustomAlert } from "../../components/CustomAlert";
import {
  ResponsiveText as Text,
  ResponsiveTextInput as TextInput,
} from "../../components/ResponsiveText";
import { useResponsive } from "../../constants/responsive";

const SURAHS = getAllSurahs();
const SUGGESTED_TAGS = ["السكينة", "الذكر", "الصبر", "الدعاء", "الشكر"];
const HADITH_PREFIX = "قال رسول الله ﷺ:";

const TYPE_LABELS: Record<NoteType, string> = {
  ayah: "آية",
  hadith: "حديث",
  reflection: "خاطرة",
};

const TYPE_OPTIONS: NoteType[] = ["ayah", "hadith", "reflection"];

const innerFieldGlass = (isDark: boolean) => ({
  backgroundColor: isDark
    ? "rgba(255, 255, 255, 0.06)"
    : "rgba(255, 255, 255, 0.45)",
  borderColor: isDark
    ? "rgba(255, 255, 255, 0.14)"
    : "rgba(255, 255, 255, 0.70)",
});

// فصل البادئة عن متن الحديث، سواء كانت موجودة أو لا.
function getHadithBody(value?: string | null): string {
  if (!value) return "";

  const trimmed = value.trim();

  if (trimmed.startsWith(HADITH_PREFIX)) {
    return trimmed.slice(HADITH_PREFIX.length).trimStart();
  }

  return trimmed;
}

// توحيد تخزين الحديث مع منع تكرار البادئة.
function formatHadithText(value?: string | null): string {
  const body = getHadithBody(value);
  return body ? `${HADITH_PREFIX} ${body}` : "";
}

function getNoteType(note: NoteWithTags): NoteType {
  if (note.type) return note.type;
  if (note.ayahText || note.surahName || note.ayahNumber) return "ayah";
  if (note.hadithText || note.hadithNarrator || note.hadithSource)
    return "hadith";
  return "reflection";
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);

  if (!Number.isFinite(timestamp) || Number.isNaN(date.getTime())) {
    return "غير متوفر";
  }

  return date.toLocaleString("ar", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function createTag(name: string): Tag {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
  };
}

export default function NoteDetailScreen() {
  const responsive = useResponsive();
  const isDark = useColorScheme() === "dark";
  const { id } = useLocalSearchParams<{ id: string }>();

  const notes = useNotesStore((state) => state.notes);
  const loadNotes = useNotesStore((state) => state.loadNotes);
  const updateNote = useNotesStore((state) => state.updateNote);
  const deleteNote = useNotesStore((state) => state.deleteNote);
  const favoriteNoteIds = useNotesStore((state) => state.favoriteNoteIds);
  const toggleFavorite = useNotesStore((state) => state.toggleFavorite);

  const note = notes.find((item) => item.id === id);
  const isFavorite = id ? favoriteNoteIds.includes(id) : false;

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<NoteWithTags | null>(null);
  const [newTag, setNewTag] = useState("");
  const [tagModalVisible, setTagModalVisible] = useState(false);
  const [surahPickerVisible, setSurahPickerVisible] = useState(false);
  const [deleteAlertVisible, setDeleteAlertVisible] = useState(false);
  const [validationAlertMessage, setValidationAlertMessage] = useState<
    string | null
  >(null);

  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    if (notes.length === 0) loadNotes();
  }, [loadNotes, notes.length]);

  const selectedSurah = useMemo(
    () => SURAHS.find((surah) => surah.surahName === draft?.surahName),
    [draft?.surahName],
  );

  const parsedAyahNumber = draft?.ayahNumber ?? NaN;

  const resolvedAyahText =
    selectedSurah && Number.isInteger(parsedAyahNumber)
      ? getAyahText(selectedSurah.surahNumber, parsedAyahNumber)
      : null;

  const startEditing = () => {
    if (!note) return;

    setDraft({
      ...note,
      type: getNoteType(note),
      // نخزن متن الحديث فقط في حالة التعديل.
      hadithText: getHadithBody(note.hadithText),
      tags: note.tags.map((tag) => ({ ...tag })),
    });

    setNewTag("");
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setDraft(null);
    setNewTag("");
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (!note) return;
    setDeleteAlertVisible(true);
  };

  const handleShare = async () => {
    if (!note) return;

    const noteType = getNoteType(note);

    const reference =
      noteType === "ayah"
        ? [note.surahName, note.ayahNumber ? `الآية ${note.ayahNumber}` : ""]
            .filter(Boolean)
            .join(" - ")
        : noteType === "hadith"
          ? [note.hadithNarrator?.trim(), note.hadithSource?.trim()]
              .filter(Boolean)
              .join(" - ") || undefined
          : undefined;

    const header =
      noteType === "ayah"
        ? `آية${reference ? ` - ${reference}` : ""}`
        : noteType === "hadith"
          ? `حديث${reference ? ` - ${reference}` : ""}`
          : "خاطرة";

    const quote =
      noteType === "ayah"
        ? note.ayahText
        : noteType === "hadith"
          ? formatHadithText(note.hadithText)
          : undefined;

    const message = [
      header,
      quote?.trim(),
      note.text.trim(),
      note.tags.map((tag) => `#${tag.name}`).join(" "),
      "من تطبيق تأمل",
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      await Share.share({ message });
    } catch (error) {
      console.error("Unable to share note.", error);
    }
  };

  const confirmDelete = async () => {
    if (!note) return;

    try {
      await deleteNote(note.id);
      setDeleteAlertVisible(false);
      router.back();
    } catch (error) {
      console.error("Failed to delete note.", error);
      setDeleteAlertVisible(false);
      setValidationAlertMessage("تعذر حذف التأمل. حاول مرة أخرى.");
    }
  };

  const handleSave = async () => {
    if (!note || !draft) return;

    if (!draft.text.trim()) {
      setValidationAlertMessage("فضلاً اكتب نص التأمل أو الفائدة أولاً.");
      return;
    }

    if (draft.type === "hadith" && !getHadithBody(draft.hadithText)) {
      setValidationAlertMessage("فضلاً اكتب متن الحديث أولاً.");
      return;
    }

    let ayahText: string | undefined;

    if (draft.type === "ayah") {
      if (!selectedSurah || !Number.isInteger(parsedAyahNumber)) {
        setValidationAlertMessage("فضلاً اختر السورة وأدخل رقم الآية.");
        return;
      }

      ayahText =
        getAyahText(selectedSurah.surahNumber, parsedAyahNumber) ?? undefined;

      if (!ayahText) {
        setValidationAlertMessage(
          `رقم الآية يجب أن يكون بين 1 و ${selectedSurah.ayahCount}.`,
        );
        return;
      }
    }

    try {
      await updateNote(note.id, {
        ...draft,
        id: note.id,
        text: draft.text.trim(),
        type: draft.type,
        tags: draft.tags,

        surahName:
          draft.type === "ayah" ? selectedSurah?.surahName : draft.surahName,

        ayahNumber:
          draft.type === "ayah" ? parsedAyahNumber : draft.ayahNumber,

        ayahText: draft.type === "ayah" ? ayahText : draft.ayahText,

        // إعادة إضافة البادئة عند الحفظ دون تكرارها.
        hadithText:
          draft.type === "hadith"
            ? formatHadithText(draft.hadithText)
            : draft.hadithText,

        hadithNarrator:
          draft.type === "hadith"
            ? draft.hadithNarrator?.trim()
            : draft.hadithNarrator,

        hadithSource:
          draft.type === "hadith"
            ? draft.hadithSource?.trim()
            : draft.hadithSource,
      });

      setDraft(null);
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to update note.", error);
      setValidationAlertMessage("تعذر حفظ التعديلات. حاول مرة أخرى.");
    }
  };

  const handleToggleFavorite = async () => {
    if (!note) return;

    try {
      await toggleFavorite(note.id);
    } catch (error) {
      console.error("Failed to update note favorite state.", error);
      setValidationAlertMessage("تعذر تحديث المفضلة. حاول مرة أخرى.");
    }
  };

  const addTag = () => {
    if (!draft) return;

    const name = newTag.trim().replace(/^#/, "").trim();

    if (!name || draft.tags.some((tag) => tag.name === name)) return;

    setDraft({
      ...draft,
      tags: [...draft.tags, createTag(name)],
    });

    setNewTag("");
  };

  const addSuggestedTag = (name: string) => {
    if (!draft) return;

    const isSelected = draft.tags.some((tag) => tag.name === name);

    setDraft({
      ...draft,
      tags: isSelected
        ? draft.tags.filter((tag) => tag.name !== name)
        : [...draft.tags, createTag(name)],
    });
  };

  const selectType = (type: NoteType) => {
    if (!draft) return;
    setDraft({ ...draft, type });
  };

  if (!note) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-light-bg px-6 dark:bg-dark-bg">
        <AmbientBackground />

        <GlassCard radius={24} className="w-full items-center p-6">
          <Text
            size="large"
            className="mb-2 text-center font-plex-bold text-lg text-light-text dark:text-dark-text"
          >
            لم يتم العثور على التأمل
          </Text>

          <Text
            size="small"
            lineHeight={24}
            className="mb-5 text-center font-plex text-sm leading-6 text-light-muted dark:text-dark-muted"
          >
            ربما تم حذف هذا التأمل أو أن الرابط غير صالح.
          </Text>

          <TouchableOpacity
            onPress={() => router.back()}
            className="flex-row items-center gap-2 rounded-xl bg-brand-gold-deep px-5 py-3 dark:bg-brand-gold"
            activeOpacity={0.8}
          >
            <ArrowRight size={17} color="#12220D" />

            <Text
              size="small"
              className="font-plex-semibold text-sm text-[#12220D]"
            >
              العودة
            </Text>
          </TouchableOpacity>
        </GlassCard>
      </SafeAreaView>
    );
  }

  const displayedNote = isEditing && draft ? draft : note;
  const noteType = getNoteType(displayedNote);

  const quote =
    noteType === "ayah"
      ? displayedNote.ayahText
      : noteType === "hadith"
        ? getHadithBody(displayedNote.hadithText)
        : undefined;

  const accentIconColor = isDark ? "#E6C27A" : "#9C6D24";

  const noteActions = (
    <View className="mt-4 flex-row justify-end gap-2">
      <TouchableOpacity
        onPress={() => void handleToggleFavorite()}
        accessibilityRole="button"
        accessibilityState={{ selected: isFavorite }}
        accessibilityLabel={
          isFavorite ? "إزالة من المفضلة" : "إضافة إلى المفضلة"
        }
        style={innerFieldGlass(isDark)}
        className={`min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border ${
          isFavorite ? "border-brand-gold/40 bg-brand-gold/15" : ""
        }`}
        activeOpacity={0.75}
      >
        <Heart
          size={19}
          color={isFavorite ? "#E6C27A" : accentIconColor}
          fill={isFavorite ? "#E6C27A" : "transparent"}
        />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => void handleShare()}
        accessibilityRole="button"
        accessibilityLabel="مشاركة التأمل"
        style={innerFieldGlass(isDark)}
        className="min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border"
        activeOpacity={0.75}
      >
        <Share2 size={18} color={accentIconColor} />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView
      className="flex-1 bg-light-bg dark:bg-dark-bg"
      edges={["top"]}
    >
      <AmbientBackground />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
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
          className="mt-2 flex-row items-center justify-between px-4 py-3"
        >
          <TouchableOpacity
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="رجوع"
            className="rounded-xl p-2"
            activeOpacity={0.75}
          >
            <ArrowRight size={20} color={accentIconColor} />
          </TouchableOpacity>

          <Text
            size="body"
            className="font-plex-bold text-base text-light-text dark:text-dark-text"
          >
            {isEditing ? "تعديل التأمل" : "تفاصيل التأمل"}
          </Text>

          {isEditing ? (
            <TouchableOpacity
              onPress={cancelEditing}
              accessibilityLabel="إلغاء التعديل"
              className="min-h-[40px] min-w-[40px] items-center justify-center rounded-xl"
              activeOpacity={0.75}
            >
              <X size={20} color={accentIconColor} />
            </TouchableOpacity>
          ) : (
            <View className="flex-row items-center gap-0.5">
              <TouchableOpacity
                onPress={startEditing}
                accessibilityRole="button"
                accessibilityLabel="تعديل"
                className="min-h-[40px] min-w-[40px] items-center justify-center rounded-xl"
                activeOpacity={0.75}
              >
                <Pencil size={18} color={accentIconColor} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleDelete}
                accessibilityRole="button"
                accessibilityLabel="حذف"
                className="min-h-[40px] min-w-[40px] items-center justify-center rounded-xl"
                activeOpacity={0.75}
              >
                <Trash2 size={19} color="#B85842" />
              </TouchableOpacity>
            </View>
          )}
        </GlassCard>

        <ScrollView
          ref={scrollViewRef}
          className="flex-1 pt-5"
          style={{
            maxWidth: responsive.maxContentWidth,
            alignSelf: "center",
            width: "100%",
          }}
          contentContainerStyle={{
            paddingHorizontal: responsive.scaled(20),
            paddingBottom: responsive.scaled(isEditing ? 220 : 44),
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={innerFieldGlass(isDark)}
            className="mb-5 self-start rounded-full border px-3 py-1.5"
          >
            <Text
              size="caption"
              className="font-plex-semibold text-xs text-brand-gold-deep dark:text-brand-gold"
            >
              {TYPE_LABELS[noteType]}
            </Text>
          </View>

          {isEditing && draft ? (
            <>
              <GlassCard radius={16} className="mb-5 flex-row p-1.5">
                {TYPE_OPTIONS.map((type) => (
                  <TouchableOpacity
                    key={type}
                    onPress={() => selectType(type)}
                    className={`flex-1 items-center rounded-xl py-2.5 ${
                      draft.type === type
                        ? "bg-brand-gold-deep dark:bg-brand-gold"
                        : ""
                    }`}
                    activeOpacity={0.8}
                  >
                    <Text
                      size="small"
                      className={`font-plex-semibold text-sm ${
                        draft.type === type
                          ? "text-[#F5F8F4] dark:text-[#12220D]"
                          : "text-light-muted dark:text-dark-muted"
                      }`}
                    >
                      {TYPE_LABELS[type]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </GlassCard>

              {draft.type === "ayah" ? (
                <GlassCard radius={16} className="mb-5 p-4">
                  <Text
                    size="small"
                    className="mb-3 font-plex-semibold text-sm text-light-text dark:text-dark-text"
                  >
                    مرجع الآية
                  </Text>

                  <View className="flex-row gap-3">
                    <TouchableOpacity
                      onPress={() => setSurahPickerVisible(true)}
                      style={innerFieldGlass(isDark)}
                      className="flex-1 flex-row-reverse items-center justify-between rounded-xl border px-3.5 py-3"
                      activeOpacity={0.8}
                    >
                      <Text
                        size="small"
                        className="font-plex-medium text-sm text-light-text dark:text-dark-text"
                      >
                        {selectedSurah?.surahName ?? "اختر السورة"}
                      </Text>

                      <Text
                        size="caption"
                        className="font-plex text-xs text-brand-gold-deep dark:text-brand-gold"
                      >
                        السورة
                      </Text>
                    </TouchableOpacity>

                    <View
                      style={innerFieldGlass(isDark)}
                      className="w-28 overflow-hidden rounded-xl border"
                    >
                      <TextInput
                        size="small"
                        value={
                          draft.ayahNumber !== undefined
                            ? String(draft.ayahNumber)
                            : ""
                        }
                        onChangeText={(value) =>
                          setDraft({
                            ...draft,
                            ayahNumber: value.trim()
                              ? Number(value)
                              : undefined,
                          })
                        }
                        keyboardType="number-pad"
                        placeholder="رقم الآية"
                        placeholderTextColor="#6B7863"
                        className="px-3 py-3 text-center font-plex text-sm text-light-text dark:text-dark-text"
                      />
                    </View>
                  </View>

                  {resolvedAyahText || draft.ayahText ? (
                    <Text
                      size="quote"
                      lineHeight={36}
                      className="mt-4 text-center font-quran text-xl leading-9 text-brand-gold-deep dark:text-brand-gold"
                      style={{ writingDirection: "rtl" }}
                    >
                      {resolvedAyahText ?? draft.ayahText}
                    </Text>
                  ) : null}
                </GlassCard>
              ) : null}

              {/* تعديل الحديث */}
              {draft.type === "hadith" ? (
                <GlassCard radius={16} className="mb-5 p-4">
                  <Text
                    size="small"
                    className="mb-2 font-plex-semibold text-sm text-light-text dark:text-dark-text"
                  >
                    نص الحديث
                  </Text>

                  <View
                    style={innerFieldGlass(isDark)}
                    className="mb-4 min-h-28 overflow-hidden rounded-xl border p-3"
                  >
                    {/* البادئة الثابتة */}
                    <Text
                      size="body"
                      lineHeight={24}
                      className="mb-1 font-plex-semibold text-sm text-light-muted dark:text-dark-muted"
                      // style={{ writingDirection: "rtl" }}
                    >
                      قال رسول الله ﷺ:
                    </Text>

                    {/* متن الحديث فقط */}
                    <TextInput
                      size="small"
                      lineHeight={24}
                      value={getHadithBody(draft.hadithText)}
                      onChangeText={(value) =>
                        setDraft({ ...draft, hadithText: value })
                      }
                      multiline
                      placeholder="اكتب متن الحديث هنا..."
                      placeholderTextColor="#6B7863"
                      className="min-h-20 font-plex text-sm leading-6 text-right text-brand-gold-deep dark:text-brand-gold"
                      textAlign="right"
                      textAlignVertical="top"
                      style={{
                        writingDirection: "rtl",
                        textAlignVertical: "top",
                      }}
                    />
                  </View>

                  <Text
                    size="caption"
                    className="mb-2 font-plex-medium text-xs text-light-muted dark:text-dark-muted"
                  >
                    الراوي
                  </Text>

                  <View
                    style={innerFieldGlass(isDark)}
                    className="mb-4 overflow-hidden rounded-xl border"
                  >
                    <TextInput
                      size="small"
                      value={draft.hadithNarrator ?? ""}
                      onChangeText={(value) =>
                        setDraft({ ...draft, hadithNarrator: value })
                      }
                      placeholder="مثال: أبو هريرة رضي الله عنه"
                      placeholderTextColor="#6B7863"
                      className="px-3 py-3 font-plex text-sm text-right text-light-text dark:text-dark-text"
                      style={{ writingDirection: "rtl" }}
                    />
                  </View>

                  <Text
                    size="caption"
                    className="mb-2 font-plex-medium text-xs text-light-muted dark:text-dark-muted"
                  >
                    المصدر / التخريج
                  </Text>

                  <View
                    style={innerFieldGlass(isDark)}
                    className="overflow-hidden rounded-xl border"
                  >
                    <TextInput
                      size="small"
                      value={draft.hadithSource ?? ""}
                      onChangeText={(value) =>
                        setDraft({ ...draft, hadithSource: value })
                      }
                      placeholder="أدخل مصدر الحديث"
                      placeholderTextColor="#6B7863"
                      className="px-3 py-3 font-plex text-sm text-right text-light-text dark:text-dark-text"
                      style={{ writingDirection: "rtl" }}
                    />
                  </View>
                </GlassCard>
              ) : null}

              <View className="mb-5">
                <Text
                  size="small"
                  className="mb-2 font-plex-semibold text-sm text-light-text dark:text-dark-text"
                >
                  نص التأمل / الفائدة
                </Text>

                <GlassCard radius={16} className="min-h-40 p-4">
                  <TextInput
                    size="small"
                    lineHeight={28}
                    value={draft.text}
                    onChangeText={(value) =>
                      setDraft({ ...draft, text: value })
                    }
                    onFocus={() => {
                      setTimeout(() => {
                        scrollViewRef.current?.scrollToEnd({ animated: true });
                      }, 180);
                    }}
                    multiline
                    maxLength={500}
                    placeholder="اكتب تأملك هنا..."
                    placeholderTextColor="#6B7863"
                    className="min-h-32 font-plex text-sm leading-7 text-right text-light-text dark:text-dark-text"
                    textAlignVertical="top"
                    style={{ writingDirection: "rtl" }}
                  />
                </GlassCard>
              </View>

              <Text
                size="small"
                className="mb-2 font-plex-semibold text-sm text-light-text dark:text-dark-text"
              >
                الوسوم
              </Text>

              <View className="mb-6 flex-row flex-wrap gap-2">
                {draft.tags.map((tag) => (
                  <TouchableOpacity
                    key={tag.id}
                    onPress={() =>
                      setDraft({
                        ...draft,
                        tags: draft.tags.filter(
                          (item) => item.id !== tag.id,
                        ),
                      })
                    }
                    style={innerFieldGlass(isDark)}
                    className="flex-row items-center gap-1 rounded-full border px-3 py-1.5"
                    activeOpacity={0.75}
                  >
                    <X size={12} color={accentIconColor} />

                    <Text
                      size="caption"
                      className="font-plex-medium text-xs text-brand-gold-deep dark:text-brand-gold"
                    >
                      #{tag.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View className="mb-7 self-start">
                <TouchableOpacity
                  onPress={() => setTagModalVisible(true)}
                  style={innerFieldGlass(isDark)}
                  className="flex-row-reverse items-center justify-center gap-2 self-end rounded-xl border border-dashed px-4 py-3"
                  activeOpacity={0.8}
                  accessibilityLabel="فتح إضافة وسم"
                >
                  <Plus size={17} color={accentIconColor} />

                  <Text
                    size="small"
                    className="font-plex-medium text-sm text-brand-gold-deep dark:text-brand-gold"
                  >
                    إضافة وسم
                  </Text>
                </TouchableOpacity>
              </View>

              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={cancelEditing}
                  style={innerFieldGlass(isDark)}
                  className="flex-1 items-center rounded-xl border py-3"
                  activeOpacity={0.8}
                >
                  <Text
                    size="small"
                    className="font-plex-semibold text-sm text-light-text dark:text-dark-text"
                  >
                    إلغاء
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleSave}
                  className="flex-1 flex-row items-center justify-center gap-2 rounded-xl bg-brand-gold-deep py-3 dark:bg-brand-gold"
                  activeOpacity={0.8}
                >
                  <Check
                    size={17}
                    color={isDark ? "#12220D" : "#F5F8F4"}
                  />

                  <Text
                    size="small"
                    className="font-plex-bold text-sm text-[#F5F8F4] dark:text-[#12220D]"
                  >
                    حفظ التعديلات
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              {quote ? (
                <GlassCard radius={16} className="mb-5 p-5">
                  {noteType === "ayah" ? (
                    <Text
                      size="small"
                      className="mb-2 text-center font-plex-medium text-sm text-light-muted dark:text-dark-muted"
                    >
                      قال الله تعالى:
                    </Text>
                  ) : null}

                  {noteType === "hadith" ? (
                    <Text
                      size="body"
                      lineHeight={24}
                      className="mb-2 font-plex-semibold text-sm text-light-muted dark:text-dark-muted"
                      // style={{ writingDirection: "rtl" }}
                    >
                      قال رسول الله ﷺ:
                    </Text>
                  ) : null}

                  <Text
                    size="quote"
                    lineHeight={40}
                    className={`text-center text-xl leading-10 ${
                      noteType === "ayah"
                        ? "font-quran"
                        : "font-plex"
                    } text-brand-gold-deep dark:text-brand-gold`}
                    style={{ writingDirection: "rtl" }}
                  >
                    {quote}
                  </Text>

                  {noteType === "ayah" && note.surahName ? (
                    <Text
                      size="caption"
                      className="mt-3 text-center font-plex-medium text-xs text-light-muted dark:text-dark-muted"
                    >
                      {note.surahName}
                      {note.ayahNumber ? ` : ${note.ayahNumber}` : ""}
                    </Text>
                  ) : null}

                  {noteType === "hadith" &&
                  (note.hadithNarrator || note.hadithSource) ? (
                    <Text
                      size="caption"
                      className="mt-3 text-center font-plex-medium text-xs text-light-muted dark:text-dark-muted"
                    >
                      {[
                        note.hadithNarrator
                          ? `الراوي: ${note.hadithNarrator}`
                          : null,
                        note.hadithSource,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </Text>
                  ) : null}

                  {noteActions}
                </GlassCard>
              ) : null}

              <GlassCard radius={16} className="mb-5 p-5">
                <Text
                  size="small"
                  className="mb-3 font-plex-semibold text-sm text-brand-gold-deep dark:text-brand-gold"
                >
                  تأملي
                </Text>

                <Text
                  size="body"
                  lineHeight={32}
                  className="font-plex text-base leading-8 text-light-text dark:text-dark-text"
                >
                  {note.text}
                </Text>

                {!quote ? noteActions : null}
              </GlassCard>

              {note.tags.length > 0 ? (
                <View className="mb-5 flex-row flex-wrap justify-start gap-2">
                  {note.tags.map((tag) => (
                    <View
                      key={tag.id}
                      style={innerFieldGlass(isDark)}
                      className="rounded-full border px-3 py-1.5"
                    >
                      <Text
                        size="caption"
                        className="font-plex-medium text-xs text-brand-gold-deep dark:text-brand-gold"
                      >
                        # {tag.name}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}

              <GlassCard radius={16} className="p-4">
                <View className="flex-row items-stretch">
                  <View className="flex-1 pr-3">
                    <View className="mb-1.5 flex-row items-center gap-2">
                      <CalendarDays size={16} color={accentIconColor} />

                      <Text
                        size="caption"
                        className="font-plex-medium text-xs text-light-muted dark:text-dark-muted"
                      >
                        تاريخ الإنشاء
                      </Text>
                    </View>

                    <Text
                      size="caption"
                      lineHeight={20}
                      className="font-plex text-xs leading-5 text-light-text dark:text-dark-text"
                    >
                      {formatDate(note.createdAt)}
                    </Text>
                  </View>

                  <View className="w-px bg-light-border/60 dark:bg-dark-border/60" />

                  <View className="flex-1 pl-3">
                    <View className="mb-1.5 flex-row items-center gap-2">
                      <Clock3 size={16} color={accentIconColor} />

                      <Text
                        size="caption"
                        className="font-plex-medium text-xs text-light-muted dark:text-dark-muted"
                      >
                        آخر تحديث
                      </Text>
                    </View>

                    <Text
                      size="caption"
                      lineHeight={20}
                      className="font-plex text-xs leading-5 text-light-text dark:text-dark-text"
                    >
                      {formatDate(note.updatedAt)}
                    </Text>
                  </View>
                </View>
              </GlassCard>
            </>
          )}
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
                className="font-plex-bold text-base text-light-text dark:text-dark-text"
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
                <X size={20} color={accentIconColor} />
              </TouchableOpacity>
            </View>

            <View className="flex-row-reverse items-center gap-2">
              <TouchableOpacity
                onPress={addTag}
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
                  value={newTag}
                  onChangeText={setNewTag}
                  autoFocus
                  placeholder="اكتب اسم الوسم..."
                  placeholderTextColor="#6B7863"
                  returnKeyType="done"
                  onSubmitEditing={addTag}
                  className="px-3.5 py-3 text-right font-plex text-sm text-light-text dark:text-dark-text"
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
              {SUGGESTED_TAGS.map((tagName) => {
                const isSelected = Boolean(
                  draft?.tags.some((tag) => tag.name === tagName),
                );

                return (
                  <TouchableOpacity
                    key={tagName}
                    onPress={() => addSuggestedTag(tagName)}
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
                      {tagName}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </GlassCard>
        </KeyboardAvoidingView>
      </Modal>

      {/* مودال اختيار السورة */}
      <Modal
        visible={surahPickerVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setSurahPickerVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/60">
          <Pressable
            onPress={() => setSurahPickerVisible(false)}
            className="flex-1"
          />

          <GlassCard
            radius={24}
            className="max-h-[70%] rounded-b-none px-5 pt-4 pb-8"
          >
            <View className="mb-3 flex-row items-center justify-between">
              <Text
                size="body"
                className="font-plex-bold text-base text-light-text dark:text-dark-text"
              >
                اختر السورة
              </Text>

              <TouchableOpacity
                onPress={() => setSurahPickerVisible(false)}
                className="rounded-full p-1"
              >
                <X size={20} color={accentIconColor} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={SURAHS}
              keyExtractor={(item) => String(item.surahNumber)}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const isSelected = item.surahName === draft?.surahName;

                return (
                  <TouchableOpacity
                    onPress={() => {
                      if (!draft) return;

                      setDraft({
                        ...draft,
                        surahName: item.surahName,
                        ayahNumber:
                          draft.ayahNumber &&
                          draft.ayahNumber <= item.ayahCount
                            ? draft.ayahNumber
                            : undefined,
                      });

                      setSurahPickerVisible(false);
                    }}
                    style={isSelected ? innerFieldGlass(isDark) : undefined}
                    className="mb-1.5 flex-row items-center justify-between rounded-xl border border-transparent px-4 py-3"
                  >
                    <Text
                      size="small"
                      className={`font-plex-medium text-sm ${
                        isSelected
                          ? "text-brand-gold-deep dark:text-brand-gold"
                          : "text-light-text dark:text-dark-text"
                      }`}
                    >
                      {item.surahNumber}. {item.surahName}
                    </Text>

                    <Text
                      size="caption"
                      className="font-plex text-xs text-light-muted dark:text-dark-muted"
                    >
                      {item.ayahCount} آية
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          </GlassCard>
        </View>
      </Modal>

      {/* تنبيه تأكيد الحذف */}
      <CustomAlert
        visible={deleteAlertVisible}
        title="حذف التأمل"
        message="هل أنت متأكد من حذف هذا التأمل؟ لا يمكن التراجع عن هذا الإجراء."
        confirmText="حذف"
        cancelText="إلغاء"
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteAlertVisible(false)}
      />

      {/* تنبيه التحقق والأخطاء */}
      <CustomAlert
        visible={validationAlertMessage !== null}
        title="تنبيه"
        message={validationAlertMessage ?? ""}
        confirmText="حسناً"
        onConfirm={() => setValidationAlertMessage(null)}
        onCancel={() => setValidationAlertMessage(null)}
      />
    </SafeAreaView>
  );
}
