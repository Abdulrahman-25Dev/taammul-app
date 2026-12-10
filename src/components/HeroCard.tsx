import { View, Text, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import { Heart, Share2 } from "lucide-react-native";
import { TagChip } from "./TagChip";
import { NoteWithTags } from "../types";

export const HeroCard = ({ note }: { note: NoteWithTags }) => {
  const sourceText = note.ayahText || note.hadithText;
  const noteType =
    note.type ??
    (note.ayahText || note.surahName || note.ayahNumber
      ? "ayah"
      : note.hadithText || note.hadithSource
        ? "hadith"
        : "reflection");
  const reference =
    noteType === "ayah"
      ? [note.surahName, note.ayahNumber].filter(Boolean).join(" · ") || "آية"
      : noteType === "hadith"
        ? "حديث شريف"
        : "خاطرة";

  return (
    <TouchableOpacity
      onPress={() =>
        router.push({ pathname: "/note/[id]", params: { id: note.id } })
      }
      activeOpacity={0.9}
      className="mx-1 mt-2 overflow-hidden rounded-3xl border border-brand-gold-deep/30 bg-white/70 px-6 py-7 dark:border-brand-gold/30 dark:bg-dark-surface/65"
    >
      {/* الترويسة العلوية: علامة تدبر خفيفة ومرجع الآية */}
      <View className="flex-row items-center justify-between mb-5">
        <View className="flex-row items-center gap-2">
          <View className="w-1.5 h-5 rounded-full bg-brand-gold" />
          <Text className="text-brand-gold-deep dark:text-brand-gold text-sm font-plex-semibold">
            تأملي الأخير
          </Text>
        </View>

        <Text
          numberOfLines={1}
          className="max-w-[45%] text-right text-light-muted dark:text-dark-muted text-xs font-plex-medium"
        >
          {reference}
        </Text>
      </View>

      {/* نص الآية بخط المصحف ومساحة نفس مريحة */}
      {Boolean(sourceText) && (
        <View className="mb-5 border-b border-brand-gold/15 pb-5">
          <Text className="text-center font-quran text-2xl leading-[40px] text-light-text dark:text-brand-gold">
            {sourceText}
          </Text>
          {note.hadithSource ? (
            <Text className="mt-2 text-center font-plex text-xs text-light-muted dark:text-dark-muted">
              {note.hadithSource}
            </Text>
          ) : null}
        </View>
      )}

      {/* نص التأمل */}
      <Text className="text-light-text text-center dark:text-dark-text text-base font-plex leading-8 mb-6">
        {note.text}
      </Text>

      {/* التذييل: الوسوم وأزرار التفاعل */}
      <View className="flex-row items-center justify-between border-t border-brand-gold/15 pt-4">
        <View className="flex-row flex-wrap items-center gap-2 flex-1">
          {note.tags.map((tag) => (
            <TagChip key={tag.id} tag={tag.name} />
          ))}
        </View>

        <View className="flex-row items-center gap-4 ms-3">
          <TouchableOpacity
            onPress={(event) => event.stopPropagation()}
            activeOpacity={0.7}
            className="p-1"
            accessibilityLabel="إضافة إلى المفضلة"
          >
            <Heart color="#B8C6B3" size={21} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={(event) => event.stopPropagation()}
            activeOpacity={0.7}
            className="p-1"
            accessibilityLabel="مشاركة التأمل"
          >
            <Share2 color="#B8C6B3" size={21} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};
