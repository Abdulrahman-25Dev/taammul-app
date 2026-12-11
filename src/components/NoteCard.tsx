import { View, Text, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import { NoteWithTags } from "../types";

type NoteCardProps = {
  note: NoteWithTags;
  onPress?: (note: NoteWithTags) => void;
};

export const NoteCard = ({ note, onPress }: NoteCardProps) => {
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
  const sourceText =
    noteType === "ayah"
      ? note.ayahText
      : noteType === "hadith"
        ? note.hadithText
        : undefined;

  const handlePress = () => {
    if (onPress) {
      onPress(note);
      return;
    }

    router.push({ pathname: "/note/[id]", params: { id: note.id } });
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      className="min-h-[140px] w-48 justify-between overflow-hidden rounded-2xl border border-light-border/50 bg-light-surface/75 p-4 dark:border-brand-gold/20 dark:bg-dark-surface/45"
    >
      <View>
        <Text
          numberOfLines={1}
          className="text-brand-gold-deep dark:text-brand-gold text-xs font-plex-semibold mb-2"
        >
          {reference}
        </Text>

        {sourceText ? (
          <Text
            numberOfLines={3}
            ellipsizeMode="tail"
            className={`mb-1 text-xs leading-5 text-brand-gold-deep dark:text-brand-gold ${noteType === "ayah" ? "font-quran" : "font-plex-medium"}`}
          >
            {sourceText}
          </Text>
        ) : null}
        <Text
          numberOfLines={2}
          ellipsizeMode="tail"
          className="font-plex text-xs leading-5 text-light-text/90 dark:text-dark-text/90"
        >
          {note.text}
        </Text>
      </View>

      {note.tags.length > 0 && (
        <View className="mt-3 flex-row items-center gap-1.5 border-t border-light-border/40 pt-2 dark:border-dark-border/40">
          <Text
            numberOfLines={1}
            className="text-brand-gold-deep/85 dark:text-brand-gold/85 text-[11px] font-plex-medium"
          >
            #{note.tags[0].name}
          </Text>
          {note.tags.length > 1 && (
            <Text className="text-light-muted dark:text-dark-muted text-[10px] font-plex">
              +{note.tags.length - 1}
            </Text>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};
