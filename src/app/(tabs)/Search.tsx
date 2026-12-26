import { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { BookOpen, Search as SearchIcon, X } from "lucide-react-native";
import { AmbientBackground } from "../../components/AmbientBackground";
import { GlassCard } from "../../components/GlassCard";
import { useNotesStore } from "../../store/useNotesStore";
import { NoteType, NoteWithTags } from "../../types";
import {
  ResponsiveText as Text,
  ResponsiveTextInput as TextInput,
} from "../../components/ResponsiveText";
import { useResponsive } from "../../constants/responsive";

type SearchType = "all" | NoteType;

const TYPE_FILTERS: { value: SearchType; label: string }[] = [
  { value: "all", label: "الكل" },
  { value: "ayah", label: "آية" },
  { value: "hadith", label: "حديث" },
  { value: "reflection", label: "خاطرة" },
];

const FALLBACK_TAGS = ["السكينة", "الذكر", "الصبر", "الدعاء"];

const TYPE_LABELS: Record<NoteType, string> = {
  ayah: "آية",
  hadith: "حديث",
  reflection: "خاطرة",
};

const innerFieldGlass = (isDark: boolean) => ({
  backgroundColor: isDark
    ? "rgba(255, 255, 255, 0.06)"
    : "rgba(255, 255, 255, 0.45)",
  borderColor: isDark
    ? "rgba(255, 255, 255, 0.14)"
    : "rgba(255, 255, 255, 0.70)",
});

function getNoteType(note: NoteWithTags): NoteType {
  if (note.type) return note.type;
  if (note.ayahText || note.surahName || note.ayahNumber) return "ayah";
  if (note.hadithText || note.hadithNarrator || note.hadithSource) return "hadith";
  return "reflection";
}

function formatNoteDate(timestamp: number): string {
  if (!Number.isFinite(timestamp) || timestamp <= 0) return "";

  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("ar", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Search() {
  const responsive = useResponsive();
  const isDark = useColorScheme() === "dark";
  const notes = useNotesStore((state) => state.notes);
  const loadNotes = useNotesStore((state) => state.loadNotes);

  const [query, setQuery] = useState("");
  const [selectedType, setSelectedType] = useState<SearchType>("all");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedSurah, setSelectedSurah] = useState<string | null>(null);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const topTags = useMemo(() => {
    const tagCounts = new Map<string, number>();
    notes.forEach((note) => {
      note.tags.forEach(({ name }) => {
        tagCounts.set(name, (tagCounts.get(name) ?? 0) + 1);
      });
    });

    if (tagCounts.size === 0) return FALLBACK_TAGS;

    return [...tagCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name]) => name);
  }, [notes]);

  const surahStats = useMemo(() => {
    const surahCounts = new Map<string, number>();
    notes.forEach((note) => {
      if (getNoteType(note) === "ayah" && note.surahName) {
        surahCounts.set(
          note.surahName,
          (surahCounts.get(note.surahName) ?? 0) + 1,
        );
      }
    });

    return [...surahCounts.entries()]
      .map(([surahName, count]) => ({ surahName, count }))
      .sort((a, b) => b.count - a.count);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();

    return notes
      .filter((note) => {
        if (selectedType !== "all" && getNoteType(note) !== selectedType) {
          return false;
        }
        if (selectedTag && !note.tags.some((tag) => tag.name === selectedTag)) {
          return false;
        }
        if (selectedSurah && note.surahName !== selectedSurah) {
          return false;
        }
        if (!normalizedQuery) return true;

        const searchableText = [
          note.text,
          note.ayahText,
          note.surahName,
          note.hadithText,
          note.hadithNarrator,
          note.hadithSource,
          ...note.tags.map((tag) => tag.name),
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase();

        return searchableText.includes(normalizedQuery);
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [notes, query, selectedType, selectedTag, selectedSurah]);

  const hasActiveFilters =
    selectedType !== "all" || selectedTag !== null || selectedSurah !== null;
  const isFiltering = query.trim().length > 0 || hasActiveFilters;
  const showDiscovery =
    query.trim().length === 0 && selectedTag === null && selectedSurah === null;

  const clearFilters = () => {
    setQuery("");
    setSelectedType("all");
    setSelectedTag(null);
    setSelectedSurah(null);
  };

  const renderNote = (note: NoteWithTags, index: number) => {
    const type = getNoteType(note);
    const quote = note.ayahText || note.hadithText;
    const reference =
      type === "ayah"
        ? [note.surahName, note.ayahNumber].filter(Boolean).join(" · ") || "آية"
        : type === "hadith"
          ? [note.hadithNarrator, note.hadithSource]
              .filter(Boolean)
              .join(" · ") || "حديث شريف"
          : "خاطرة";
    const date = formatNoteDate(note.createdAt);

    return (
      <TouchableOpacity
        key={`${note.id || "note"}-${index}`}
        onPress={() =>
          router.push({ pathname: "/note/[id]", params: { id: note.id } })
        }
        activeOpacity={0.85}
        className="mb-3"
      >
        <GlassCard radius={16} className="p-4">
          <View className="mb-3 flex-row items-center justify-between gap-3">
            <View
              style={innerFieldGlass(isDark)}
              className="rounded-full border px-2.5 py-1"
            >
              <Text
                size="overline"
                className="font-plex-medium text-[11px] text-light-accent dark:text-[#E6C27A]"
              >
                {TYPE_LABELS[type]}
              </Text>
            </View>
            <Text
              size="caption"
              numberOfLines={1}
              className="flex-1 text-right font-plex-medium text-xs text-light-muted dark:text-[#B8C6B3]"
            >
              {reference}
            </Text>
          </View>

          {quote ? (
            <Text
              size="quote"
              lineHeight={36}
              numberOfLines={3}
              className={`mb-2 text-center text-xl leading-9 text-light-accent dark:text-[#E6C27A] ${type === "ayah" ? "font-quran" : "font-plex"}`}
              style={{ writingDirection: "rtl" }}
            >
              {quote}
            </Text>
          ) : null}

          <Text
            size="small"
            lineHeight={24}
            numberOfLines={2}
            className="text-center font-plex text-sm leading-6 text-light-text dark:text-[#F5F8F4]"
            style={{ writingDirection: "rtl" }}
          >
            {note.text}
          </Text>

          <View className="mt-3 flex-row flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
            <View className="flex-1 flex-row flex-wrap items-center gap-1.5">
              {note.tags.map((tag, tagIndex) => (
                <View
                  key={`${note.id || index}-${tag.id || tag.name}-${tagIndex}`}
                  style={innerFieldGlass(isDark)}
                  className="rounded-full border px-2 py-0.5"
                >
                  <Text
                    size="micro"
                    className="font-plex-medium text-[10px] text-light-accent dark:text-[#E6C27A]"
                  >
                    #{tag.name}
                  </Text>
                </View>
              ))}
            </View>
            {date ? (
              <Text
                size="micro"
                className="font-plex text-[10px] text-light-muted dark:text-[#B8C6B3]"
              >
                {date}
              </Text>
            ) : null}
          </View>
        </GlassCard>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView
      className="flex-1 bg-light-bg dark:bg-[#12220D]"
      edges={["top"]}
    >
      <AmbientBackground />

      <ScrollView
        className="flex-1"
        style={{
          maxWidth: responsive.maxContentWidth,
          alignSelf: "center",
          width: "100%",
        }}
        contentContainerStyle={{
          paddingHorizontal: responsive.scaled(20),
          paddingTop: responsive.scaled(24),
          paddingBottom: responsive.scaled(130),
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text
          size="title"
          className="mb-5 font-plex-bold text-2xl text-light-text dark:text-[#F5F8F4]"
        >
          البحث والاستكشاف
        </Text>

        {/* حقل البحث الزجاجي */}
        <GlassCard
          radius={16}
          className="mb-4 flex-row items-center justify-center px-3.5"
        >
          <SearchIcon size={19} color={isDark ? "#E6C27A" : "#7C5618"} />
          <TextInput
            size="small"
            value={query}
            onChangeText={setQuery}
            placeholder="ابحث في تأملاتك، آية، حديث، أو وسم..."
            placeholderTextColor={isDark ? "#B8C6B3" : "#3A4F31"}
            className="min-h-12 flex-1 px-3 text-right font-plex text-sm text-light-text dark:text-[#F5F8F4]"
            returnKeyType="search"
            accessibilityLabel="البحث في التأملات"
          />
          {query.length > 0 || hasActiveFilters ? (
            <TouchableOpacity
              onPress={clearFilters}
              activeOpacity={0.75}
              style={innerFieldGlass(isDark)}
              className="rounded-full border p-1.5"
              accessibilityRole="button"
              accessibilityLabel="مسح البحث والفلاتر"
            >
              <X size={16} color={isDark ? "#E6C27A" : "#7C5618"} />
            </TouchableOpacity>
          ) : null}
        </GlassCard>

        {/* فلاتر النوع */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
          className="mb-6"
        >
          {TYPE_FILTERS.map((filter) => {
            const isSelected = selectedType === filter.value;
            return (
              <TouchableOpacity
                key={filter.value}
                onPress={() => setSelectedType(filter.value)}
                activeOpacity={0.8}
                style={!isSelected ? innerFieldGlass(isDark) : undefined}
                className={`rounded-full border px-4 py-2 ${
                  isSelected
                    ? "border-light-accent bg-light-accent-soft dark:border-[#E6C27A] dark:bg-[#E6C27A]"
                    : ""
                }`}
              >
                <Text
                  size="caption"
                  className={`font-plex-semibold text-xs ${
                    isSelected
                      ? "text-light-text dark:text-[#12220D]"
                      : "text-light-muted dark:text-[#B8C6B3]"
                  }`}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* الفلاتر النشطة */}
        {selectedTag || selectedSurah ? (
          <View className="mb-5 flex-row-reverse flex-wrap justify-end gap-2">
            {selectedTag ? (
              <TouchableOpacity
                onPress={() => setSelectedTag(null)}
                activeOpacity={0.8}
                style={innerFieldGlass(isDark)}
                className="flex-row items-center gap-1 rounded-full border px-3 py-1.5"
              >
                <X size={12} color={isDark ? "#E6C27A" : "#7C5618"} />
                <Text
                  size="caption"
                  className="font-plex-medium text-xs text-light-accent dark:text-[#E6C27A]"
                >
                  #{selectedTag}
                </Text>
              </TouchableOpacity>
            ) : null}
            {selectedSurah ? (
              <TouchableOpacity
                onPress={() => setSelectedSurah(null)}
                activeOpacity={0.8}
                style={innerFieldGlass(isDark)}
                className="flex-row items-center gap-1 rounded-full border px-3 py-1.5"
              >
                <X size={12} color={isDark ? "#E6C27A" : "#7C5618"} />
                <Text
                  size="caption"
                  className="font-plex-medium text-xs text-light-accent dark:text-[#E6C27A]"
                >
                  {selectedSurah}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        {/* قسم الاستكشاف */}
        {showDiscovery ? (
          <View className="mb-6">
            <View className="mb-3 flex-row items-center justify-between">
              <Text
                size="small"
                className="text-right font-plex-semibold text-sm text-light-text dark:text-[#F5F8F4]"
              >
                الوسوم الأكثر استخداماً
              </Text>
              {selectedTag ? (
                <TouchableOpacity onPress={() => setSelectedTag(null)}>
                  <Text
                    size="caption"
                    className="font-plex text-xs text-light-accent dark:text-[#E6C27A]"
                  >
                    إلغاء التحديد
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
            <View className="flex-row-reverse flex-wrap justify-end gap-2">
              {topTags.map((tag, index) => {
                const isSelected = selectedTag === tag;
                return (
                  <TouchableOpacity
                    key={`${tag}-${index}`}
                    onPress={() => setSelectedTag(isSelected ? null : tag)}
                    activeOpacity={0.8}
                    style={!isSelected ? innerFieldGlass(isDark) : undefined}
                    className={`rounded-full border px-3 py-1.5 ${
                      isSelected
                        ? "border-light-accent bg-light-accent-soft dark:border-[#E6C27A] dark:bg-[#E6C27A]"
                        : ""
                    }`}
                  >
                    <Text
                      size="caption"
                      className={`font-plex-medium text-xs ${
                        isSelected
                          ? "text-light-text dark:text-[#12220D]"
                          : "text-light-accent dark:text-[#E6C27A]"
                      }`}
                    >
                      #{tag}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {surahStats.length > 0 ? (
              <View className="mt-6">
                <Text
                  size="small"
                  className="mb-3 font-plex-semibold text-sm text-light-text dark:text-[#F5F8F4]"
                >
                  سور تأملت فيها
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 10 }}
                >
                  {surahStats.map(({ surahName, count }) => {
                    const isSelected = selectedSurah === surahName;
                    return (
                      <TouchableOpacity
                        key={surahName}
                        onPress={() =>
                          setSelectedSurah(isSelected ? null : surahName)
                        }
                        activeOpacity={0.8}
                        className="min-w-28"
                      >
                        <GlassCard
                          radius={16}
                          className={`px-3.5 py-3 ${
                            isSelected
                              ? "border-light-accent bg-light-accent-soft/80 dark:border-[#E6C27A] dark:bg-[#E6C27A]/90"
                              : ""
                          }`}
                        >
                          <View className="mb-1.5 flex-row items-center justify-end gap-1.5">
                            <Text
                              size="caption"
                              className={`font-plex-semibold text-xs ${
                                isSelected
                                  ? "text-light-text dark:text-[#12220D]"
                                  : "text-light-text dark:text-[#F5F8F4]"
                              }`}
                            >
                              {surahName}
                            </Text>
                            <BookOpen
                              size={13}
                              color={
                                isSelected
                                  ? isDark
                                    ? "#12220D"
                                    : "#12230B"
                                  : isDark
                                    ? "#E6C27A"
                                    : "#7C5618"
                              }
                            />
                          </View>
                          <Text
                            size="micro"
                            className={`text-right font-plex text-[10px] ${
                              isSelected
                                ? "text-light-text/75 dark:text-[#12220D]/75"
                                : "text-light-muted dark:text-[#B8C6B3]"
                            }`}
                          >
                            {count} تأمل
                          </Text>
                        </GlassCard>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            ) : null}
          </View>
        ) : null}

        <View className="mb-3 flex-row items-center justify-between">
          <Text
            size="body"
            className="font-plex-semibold text-base text-light-text dark:text-[#F5F8F4]"
          >
            {isFiltering ? "نتائج البحث" : "تأملات حديثة"}
          </Text>
          <Text
            size="caption"
            className="font-plex text-xs text-light-muted dark:text-[#B8C6B3]"
          >
            {filteredNotes.length}
          </Text>
        </View>

        {filteredNotes.length > 0 ? (
          filteredNotes.map((note, index) => renderNote(note, index))
        ) : (
          <GlassCard radius={16} className="mt-2 items-center px-5 py-8">
            <Text
              size="body"
              className="mb-2 text-center font-plex-semibold text-base text-light-text dark:text-[#F5F8F4]"
            >
              لا توجد تأملات مطابقة
            </Text>
            <Text
              size="small"
              lineHeight={24}
              className="mb-5 text-center font-plex text-sm leading-6 text-light-muted dark:text-[#B8C6B3]"
            >
              جرّب كلمات أو فلاتر مختلفة، أو اعرض جميع تأملاتك.
            </Text>
            <TouchableOpacity
              onPress={clearFilters}
              activeOpacity={0.8}
              className="rounded-xl bg-[#E6C27A] px-4 py-2.5"
            >
              <Text
                size="small"
                className="font-plex-semibold text-sm text-[#12220D]"
              >
                مسح الفلاتر
              </Text>
            </TouchableOpacity>
          </GlassCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}