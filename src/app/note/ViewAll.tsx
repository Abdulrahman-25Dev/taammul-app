import { useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import { router } from "expo-router";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import {
  ArrowRight,
  BookMarked,
  Check,
  Feather,
  ScrollText,
  SlidersHorizontal,
  X,
} from "lucide-react-native";
import { AmbientBackground } from "../../components/AmbientBackground";
import { GlassCard } from "../../components/GlassCard";
import type { NoteType, NoteWithTags } from "../../types";
import { useNotesStore } from "../../store/useNotesStore";
import { ResponsiveText as Text } from "../../components/ResponsiveText";
import { useResponsive } from "../../constants/responsive";

type Category = "all" | NoteType;
type SortOrder = "newest" | "oldest" | "surah";

const CATEGORIES: { id: Category; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "ayah", label: "آية" },
  { id: "hadith", label: "حديث" },
  { id: "reflection", label: "خاطرة" },
];

const TYPE_LABELS: Record<NoteType, string> = {
  ayah: "آية",
  hadith: "حديث شريف",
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

const formatArabicDate = (timestamp: number) =>
  new Date(timestamp).toLocaleDateString("ar-EG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function NoteListCard({
  note,
  isDark,
}: {
  note: NoteWithTags;
  isDark: boolean;
}) {
  const mutedColor = isDark ? "#B8C6B3" : "#4E5C48";
  const referenceColor = isDark ? "#F8D299" : "#9C6D24";
  const quote =
    note.type === "ayah"
      ? note.ayahText
      : note.type === "hadith"
        ? note.hadithText
        : undefined;
  const ReferenceIcon =
    note.type === "ayah"
      ? BookMarked
      : note.type === "hadith"
        ? ScrollText
        : Feather;
  const reference =
    note.type === "ayah"
      ? `${note.surahName || "سورة"} · ${note.ayahNumber ?? ""}`
      : note.type === "hadith"
        ? [note.hadithNarrator?.trim(), note.hadithSource?.trim()]
            .filter(Boolean)
            .join(" · ") || "حديث شريف"
        : "خاطرة";

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={() => router.push(`/note/${note.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`فتح ${TYPE_LABELS[note.type ?? "reflection"]}`}
      className="mb-3.5"
    >
      <GlassCard radius={16} className="px-4 py-4">
        <View className="mb-3 flex-row items-center justify-between gap-3">
          <View
            style={innerFieldGlass(isDark)}
            className="rounded-full border px-3 py-1"
          >
            <Text
              size="caption"
              className="font-plex-semibold text-xs text-brand-gold-deep dark:text-[#F8D299]"
            >
              {TYPE_LABELS[note.type ?? "reflection"]}
            </Text>
          </View>
          <View className="min-w-0 flex-1 flex-row items-center justify-end gap-1.5">
            <Text
              size="caption"
              numberOfLines={1}
              className="shrink font-plex-medium text-xs text-light-muted dark:text-dark-muted"
            >
              {reference}
            </Text>
            <ReferenceIcon size={15} color={referenceColor} strokeWidth={1.8} />
          </View>
        </View>

        {quote ? (
          <Text
            size="body"
            lineHeight={28}
            numberOfLines={3}
            ellipsizeMode="tail"
            className={`mb-2 text-base leading-7 text-light-text dark:text-dark-text ${note.type === "ayah" ? "font-quran" : "font-plex-medium"}`}
          >
            {quote}
          </Text>
        ) : null}
        <Text
          size="small"
          lineHeight={24}
          numberOfLines={2}
          ellipsizeMode="tail"
          className="font-plex text-sm leading-6 text-light-muted dark:text-dark-muted"
        >
          {note.text || "لا يوجد نص للتأمل."}
        </Text>

        <View className="mt-3 flex-row items-center justify-between gap-3 border-t border-white/10 pt-3">
          <View className="min-w-0 flex-1 flex-row flex-wrap items-center gap-x-2 gap-y-1">
            {note.tags.slice(0, 3).map((tag) => (
              <Text
                size="overline"
                key={tag.id}
                numberOfLines={1}
                className="max-w-[120px] font-plex-medium text-[11px] text-brand-gold-deep dark:text-[#E6C27A]"
              >
                #{tag.name}
              </Text>
            ))}
            {note.tags.length > 3 ? (
              <Text
                size="overline"
                className="font-plex text-[11px] text-light-muted dark:text-dark-muted"
              >
                +{note.tags.length - 3}
              </Text>
            ) : null}
          </View>
          <Text
            size="overline"
            className="shrink-0 font-plex text-[11px]"
            style={{ color: mutedColor }}
          >
            {formatArabicDate(note.createdAt)}
          </Text>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}

export default function ViewAll() {
  const responsive = useResponsive();
  const isDark = useColorScheme() === "dark";
  const insets = useSafeAreaInsets();
  const notes = useNotesStore((state) => state.notes);
  const loadNotes = useNotesStore((state) => state.loadNotes);
  const [category, setCategory] = useState<Category>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [optionsVisible, setOptionsVisible] = useState(false);

  useEffect(() => {
    if (notes.length === 0) loadNotes();
  }, [loadNotes, notes.length]);

  const categoryNotes =
    category === "all" ? notes : notes.filter((note) => note.type === category);
  const availableTags = Array.from(
    new Set(categoryNotes.flatMap((note) => note.tags.map((tag) => tag.name))),
  ).sort((first, second) => first.localeCompare(second, "ar"));
  const filteredNotes = categoryNotes
    .filter(
      (note) =>
        !selectedTag || note.tags.some((tag) => tag.name === selectedTag),
    )
    .slice()
    .sort((first, second) => {
      if (sortOrder === "surah" && category === "ayah") {
        const surahOrder = (first.surahName ?? "").localeCompare(
          second.surahName ?? "",
          "ar",
        );
        return surahOrder || (first.ayahNumber ?? 0) - (second.ayahNumber ?? 0);
      }
      const dateOrder = first.createdAt - second.createdAt;
      return sortOrder === "oldest" ? dateOrder : -dateOrder;
    });

  const sortOptions: { id: SortOrder; label: string }[] = [
    { id: "newest", label: "الأحدث أولاً" },
    { id: "oldest", label: "الأقدم أولاً" },
    ...(category === "ayah"
      ? [{ id: "surah" as const, label: "ترتيب السور" }]
      : []),
  ];
  const hasCustomOptions = sortOrder !== "newest" || selectedTag !== null;

  return (
    <SafeAreaView
      className="flex-1 bg-light-bg dark:bg-[#12220D]"
      edges={["top"]}
    >
      <AmbientBackground />
      <View
        style={{
          maxWidth: responsive.maxContentWidth,
          alignSelf: "center",
          width: "100%",
        }}
        className="pb-3 pt-2"
      >
        <GlassCard
          radius={16}
          className="mx-4 mt-2 flex-row items-center justify-between px-4 py-3"
        >
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="رجوع"
            className="rounded-xl p-2"
          >
            <ArrowRight size={20} color={isDark ? "#F8D299" : "#9C6D24"} />
          </TouchableOpacity>

          <View className="min-w-0 flex-1 flex-row items-center justify-center gap-2 px-2">
            <Text
              size="body"
              numberOfLines={1}
              className="font-plex-bold text-base text-light-text dark:text-dark-text"
            >
              جميع التأملات
            </Text>
            <View className="min-w-[30px] items-center rounded-full bg-[#E6C27A] px-2 py-1">
              <Text
                size="caption"
                className="font-plex-bold text-xs text-[#12220D]"
              >
                {filteredNotes.length.toLocaleString("en-US")}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => setOptionsVisible(true)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="خيارات الترتيب والتصفية"
            className="rounded-xl p-2"
          >
            <SlidersHorizontal
              size={19}
              color={isDark ? "#F8D299" : "#9C6D24"}
            />
          </TouchableOpacity>
        </GlassCard>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            gap: 8,
            paddingHorizontal: responsive.scaled(20),
            paddingTop: responsive.scaled(16),
            paddingBottom: responsive.scaled(4),
          }}
        >
          {CATEGORIES.map((item) => {
            const active = category === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => {
                  setCategory(item.id);
                  setSelectedTag(null);
                  if (item.id !== "ayah" && sortOrder === "surah")
                    setSortOrder("newest");
                }}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={!active ? innerFieldGlass(isDark) : undefined}
                className={`rounded-full border px-4 py-2 ${
                  active ? "border-[#E6C27A] bg-[#E6C27A]" : ""
                }`}
              >
                <Text
                  size="small"
                  className={`font-plex-semibold text-sm ${
                    active
                      ? "text-[#12220D]"
                      : "text-light-muted dark:text-dark-muted"
                  }`}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        style={{
          maxWidth: responsive.maxContentWidth,
          alignSelf: "center",
          width: "100%",
        }}
        data={filteredNotes}
        keyExtractor={(item, index) => `${item.id || "note"}-${index}`}
        renderItem={({ item }) => <NoteListCard note={item} isDark={isDark} />}
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: responsive.scaled(16),
          paddingTop: responsive.scaled(8),
          paddingBottom: responsive.scaled(128),
        }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <GlassCard
            radius={20}
            className="mx-2 my-10 items-center justify-center px-8 py-12"
          >
            <View
              style={innerFieldGlass(isDark)}
              className="mb-4 h-14 w-14 items-center justify-center rounded-full border"
            >
              <Feather size={25} color={isDark ? "#F8D299" : "#9C6D24"} />
            </View>
            <Text
              size="large"
              className="mb-2 text-center font-plex-bold text-lg text-light-text dark:text-dark-text"
            >
              لا توجد تأملات هنا بعد
            </Text>
            <Text
              size="small"
              lineHeight={24}
              className="mb-5 text-center font-plex text-sm leading-6 text-light-muted dark:text-dark-muted"
            >
              أضف آية أو حديثاً أو خاطرة لتجدها هنا.
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/Add")}
              activeOpacity={0.8}
              accessibilityRole="button"
              className="rounded-xl bg-[#E6C27A] px-5 py-3"
            >
              <Text
                size="small"
                className="font-plex-bold text-sm text-[#12220D]"
              >
                إضافة تأمل
              </Text>
            </TouchableOpacity>
          </GlassCard>
        }
      />

      <Modal
        visible={optionsVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setOptionsVisible(false)}
      >
        <Pressable
          onPress={() => setOptionsVisible(false)}
          className="flex-1 justify-end bg-black/55"
        >
          <Pressable
            onPress={(event) => event.stopPropagation()}
            style={{ paddingBottom: Math.max(insets.bottom, 16) }}
            className="max-h-[78%] overflow-hidden"
          >
            <GlassCard
              radius={24}
              className="rounded-b-none border-b-0 px-5 pt-5"
            >
              <View className="mb-5 flex-row items-center justify-between">
                <View className="flex-row items-center gap-3">
                  <Text
                    size="large"
                    className="font-plex-bold text-lg text-[#F5F8F4]"
                  >
                    ترتيب وتصفية
                  </Text>
                  {hasCustomOptions ? (
                    <TouchableOpacity
                      onPress={() => {
                        setSortOrder("newest");
                        setSelectedTag(null);
                      }}
                      accessibilityRole="button"
                    >
                      <Text
                        size="caption"
                        className="font-plex-medium text-xs text-[#F8D299]"
                      >
                        إعادة ضبط
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
                <TouchableOpacity
                  onPress={() => setOptionsVisible(false)}
                  accessibilityRole="button"
                  accessibilityLabel="إغلاق"
                  style={innerFieldGlass(isDark)}
                  className="h-9 w-9 items-center justify-center rounded-full border"
                >
                  <X size={18} color="#F5F8F4" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <Text
                  size="small"
                  className="mb-2 font-plex-semibold text-sm text-[#B8C6B3]"
                >
                  ترتيب حسب
                </Text>
                {sortOptions.map((option) => {
                  const active = sortOrder === option.id;
                  return (
                    <TouchableOpacity
                      key={option.id}
                      onPress={() => setSortOrder(option.id)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={!active ? innerFieldGlass(isDark) : undefined}
                      className={`mb-2 flex-row items-center justify-between rounded-xl border px-4 py-3 ${
                        active ? "border-[#E6C27A]/50 bg-[#E6C27A]/15" : ""
                      }`}
                    >
                      <Text
                        size="small"
                        className={`font-plex-medium text-sm ${
                          active ? "text-[#F8D299]" : "text-[#F5F8F4]"
                        }`}
                      >
                        {option.label}
                      </Text>
                      <View
                        className={`h-6 w-6 items-center justify-center rounded-full ${
                          active
                            ? "bg-[#E6C27A]"
                            : "border border-white/20"
                        }`}
                      >
                        {active ? (
                          <Check
                            size={14}
                            color="#12220D"
                            strokeWidth={2.75}
                          />
                        ) : null}
                      </View>
                    </TouchableOpacity>
                  );
                })}

                <View className="my-3 h-px bg-white/10" />
                <View className="mb-3 flex-row items-center justify-between">
                  <Text
                    size="small"
                    className="font-plex-semibold text-sm text-[#B8C6B3]"
                  >
                    تصفية حسب الوسم
                  </Text>
                </View>
                {availableTags.length > 0 ? (
                  <View className="flex-row flex-wrap gap-2 pb-2">
                    {availableTags.map((tag) => {
                      const active = selectedTag === tag;
                      return (
                        <TouchableOpacity
                          key={tag}
                          onPress={() => setSelectedTag(active ? null : tag)}
                          accessibilityRole="button"
                          accessibilityState={{ selected: active }}
                          style={!active ? innerFieldGlass(isDark) : undefined}
                          className={`flex-row items-center gap-1 rounded-full border px-3 py-2 ${
                            active ? "border-[#E6C27A] bg-[#E6C27A]" : ""
                          }`}
                        >
                          {active ? (
                            <Check size={13} color="#12220D" />
                          ) : null}
                          <Text
                            size="caption"
                            className={`font-plex-medium text-xs ${
                              active ? "text-[#12220D]" : "text-[#D2DCCF]"
                            }`}
                          >
                            #{tag}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ) : (
                  <Text
                    size="caption"
                    className="pb-2 font-plex text-xs text-[#B8C6B3]"
                  >
                    لا توجد وسوم لهذه الفئة.
                  </Text>
                )}
              </ScrollView>

              <TouchableOpacity
                onPress={() => setOptionsVisible(false)}
                activeOpacity={0.8}
                className="mt-4 items-center rounded-xl bg-[#E6C27A] py-3.5"
              >
                <Text
                  size="small"
                  className="font-plex-bold text-sm text-[#12220D]"
                >
                  تم
                </Text>
              </TouchableOpacity>
            </GlassCard>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}