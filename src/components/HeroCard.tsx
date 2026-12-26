import { Alert, Share, View, TouchableOpacity } from "react-native";
import { useColorScheme } from "nativewind";
import { router } from "expo-router";
import { Heart, Share2 } from "lucide-react-native";
import { GlassCard } from "./GlassCard";
import { TagChip } from "./TagChip";
import { NoteWithTags } from "../types";
import { useNotesStore } from "../store/useNotesStore";
import { ResponsiveText as Text } from "./ResponsiveText";
import { useResponsive } from "../constants/responsive";

export const HeroCard = ({ note }: { note: NoteWithTags }) => {
  const responsive = useResponsive();
  const isDark = useColorScheme().colorScheme === "dark";
  const favoriteNoteIds = useNotesStore((state) => state.favoriteNoteIds);
  const toggleFavorite = useNotesStore((state) => state.toggleFavorite);
  const isFavorite = favoriteNoteIds.includes(note.id);
  const handleToggleFavorite = async () => {
    try {
      await toggleFavorite(note.id);
    } catch (error) {
      console.error("Failed to update note favorite state.", error);
      Alert.alert("خطأ", "تعذر تحديث المفضلة. حاول مرة أخرى.");
    }
  };
  const sourceText = note.ayahText || note.hadithText;
  const noteType =
    note.type ??
    (note.ayahText || note.surahName || note.ayahNumber
      ? "ayah"
      : note.hadithText || note.hadithNarrator || note.hadithSource
        ? "hadith"
        : "reflection");
  const reference =
    noteType === "ayah"
      ? [note.surahName, note.ayahNumber].filter(Boolean).join(" · ") || "آية"
      : noteType === "hadith"
        ? "حديث شريف"
        : "خاطرة";
  const sourceReference =
  noteType === "ayah"
    ? [
        note.surahName?.trim(),
        note.ayahNumber ? `آية ${note.ayahNumber}` : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : [note.hadithNarrator?.trim(), note.hadithSource?.trim()]
        .filter(Boolean)
        .join(" · ");

const formattedSource = sourceText
  ? noteType === "ayah"
    ? `{${sourceText.trim()}}`
    : `"${sourceText.trim()}"`
  : null;

const formattedTags =
  note.tags.length > 0
    ? note.tags.map((tag) => `#${tag.name.trim().replace(/\s+/g, "_")}`).join(" ")
    : null;

const shareText = [
  noteType === "ayah" && formattedSource
    ? `قال الله تعالى:\n${formattedSource}`
    : formattedSource,
  sourceReference ? `[${sourceReference}]` : null,
  note.text?.trim() ? `✦ فائدة:\n${note.text.trim()}` : null,
  formattedTags,
  "— من تطبيق تأمّل",
]
  .filter(Boolean)
  .join("\n\n");

  const handleShare = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    void Share.share(
      { message: shareText, title: reference },
      {
        dialogTitle: reference,
      },
    ).catch((error: unknown) => {
      console.error("Unable to share note.", error);
    });
  };

  return (
    <TouchableOpacity
      onPress={() =>
        router.push({ pathname: "/note/[id]", params: { id: note.id } })
      }
      activeOpacity={0.9}
      className="mx-1 mt-2"
    >
      <GlassCard
        radius={24}
        style={{
          paddingHorizontal: responsive.scaled(24),
          paddingVertical: responsive.scaled(28),
        }}
      >
        {/* الترويسة العلوية: علامة تدبر خفيفة ومرجع الآية */}
        <View className="flex-row items-center justify-between mb-5">
          <View className="flex-row items-center gap-2">
            <View className="w-1.5 h-5 rounded-full bg-brand-gold" />
            <Text size="small" className="text-brand-gold-deep dark:text-brand-gold text-sm font-plex-semibold">
              تأملي الأخير
            </Text>
          </View>

          <Text
            size="caption"
            numberOfLines={1}
            className="max-w-[45%] text-right text-light-muted dark:text-dark-muted text-xs font-plex-medium"
          >
            {reference}
          </Text>
        </View>

        {/* نص الآية بخط المصحف ومساحة نفس مريحة */}
        {Boolean(sourceText) && (
          <View className="mb-5 border-b border-brand-gold/15 pb-5">
            {noteType === "ayah" ? (
              <Text size="small" className="mb-2 text-center font-plex-medium text-sm text-light-muted dark:text-dark-muted">
                قال الله تعالى:
              </Text>
            ) : null}
            <Text
              size="quote"
              lineHeight={36}
              numberOfLines={3}
              ellipsizeMode="tail"
              className={`text-center text-xl leading-9 text-brand-gold-deep dark:text-brand-gold ${noteType === "ayah" ? "font-quran" : "font-plex"}`}
            >
              {sourceText}
            </Text>
            {note.hadithNarrator ? (
              <Text size="caption" className="mt-2 text-center font-plex text-xs text-light-muted dark:text-dark-muted">
                الراوي: {note.hadithNarrator}
              </Text>
            ) : null}
            {note.hadithSource ? (
              <Text size="caption" className="mt-2 text-center font-plex text-xs text-light-muted dark:text-dark-muted">
                {note.hadithSource}
              </Text>
            ) : null}
          </View>
        )}

        {/* نص التأمل */}
        <Text
          size="body"
          lineHeight={32}
          numberOfLines={2}
          ellipsizeMode="tail"
          className="text-light-text text-center dark:text-dark-text text-base font-plex leading-8 mb-6"
        >
          {note.text}
        </Text>

        {/* التذييل: الوسوم وأزرار التفاعل */}
        <View className="flex-row items-center justify-between gap-3 border-t border-brand-gold/15 pt-4">
          <View className="min-w-0 flex-1 flex-row flex-wrap items-center gap-2">
            {note.tags.map((tag) => (
              <TagChip key={tag.id} tag={tag.name} />
            ))}
          </View>

          <View className="shrink-0 flex-row items-center gap-2">
            <TouchableOpacity
              onPress={(event) => {
                event.stopPropagation();
                void handleToggleFavorite();
              }}
              activeOpacity={0.75}
              style={{
                backgroundColor: isFavorite
                  ? isDark
                    ? "rgba(248, 210, 153, 0.16)"
                    : "rgba(255, 255, 255, 0.70)"
                  : isDark
                    ? "rgba(255, 255, 255, 0.08)"
                    : "rgba(255, 255, 255, 0.55)",
                borderColor: isFavorite
                  ? isDark
                    ? "rgba(248, 210, 153, 0.45)"
                    : "rgba(156, 109, 36, 0.35)"
                  : isDark
                    ? "rgba(255, 255, 255, 0.16)"
                    : "rgba(255, 255, 255, 0.75)",
              }}
              className="min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border"
              accessibilityRole="button"
              accessibilityState={{ selected: isFavorite }}
              accessibilityLabel={
                isFavorite ? "إزالة من المفضلة" : "إضافة إلى المفضلة"
              }
            >
              <Heart
                color={isFavorite ? "#E6C27A" : "#9C6D24"}
                fill={isFavorite ? "#E6C27A" : "transparent"}
                size={19}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleShare}
              activeOpacity={0.75}
              style={{
                backgroundColor: isDark
                  ? "rgba(255, 255, 255, 0.08)"
                  : "rgba(255, 255, 255, 0.55)",
                borderColor: isDark
                  ? "rgba(255, 255, 255, 0.16)"
                  : "rgba(255, 255, 255, 0.75)",
              }}
              className="min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border"
              accessibilityRole="button"
              accessibilityLabel="مشاركة التأمل"
            >
              <Share2 color="#9C6D24" size={18} />
            </TouchableOpacity>
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
};
