
import { View, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import { NoteWithTags } from "../types";
import { GlassCard } from "./GlassCard";
import { ResponsiveText as Text } from "./ResponsiveText";
import { useResponsive } from "../constants/responsive";

type NoteCardProps = {
  note: NoteWithTags;
  onPress?: (note: NoteWithTags) => void;
};

export const NoteCard = ({ note, onPress }: NoteCardProps) => {
  const responsive = useResponsive();
  const isLargeScreen = responsive.size !== "compact";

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
      style={{
        width: responsive.scaled(192),
        minHeight: responsive.scaled(isLargeScreen ? 170 : 140),
      }}
      className={isLargeScreen ? "min-h-[170px] w-48" : "min-h-[140px] w-48"}
    >
      <GlassCard
        radius={16}
        style={{
          flex: 1,
          minHeight: responsive.scaled(isLargeScreen ? 170 : 140),
          padding: responsive.scaled(isLargeScreen ? 20 : 16),
        }}
        className="justify-between"
      >
        <View>
          <Text
            size={isLargeScreen ? "small" : "caption"}
            numberOfLines={1}
            className={`mb-2 font-plex-semibold text-brand-gold-deep dark:text-brand-gold ${
              isLargeScreen ? "text-sm" : "text-xs"
            }`}
          >
            {reference}
          </Text>

          {sourceText ? (
            <Text
              size={isLargeScreen ? "small" : "caption"}
              lineHeight={isLargeScreen ? 24 : 20}
              numberOfLines={3}
              ellipsizeMode="tail"
              className={`mb-1 text-brand-gold-deep dark:text-brand-gold ${
                noteType === "ayah" ? "font-quran" : "font-plex-medium"
              } ${isLargeScreen ? "text-sm leading-6" : "text-xs leading-5"}`}
            >
              {sourceText}
            </Text>
          ) : null}

          <Text
            size={isLargeScreen ? "small" : "caption"}
            lineHeight={isLargeScreen ? 24 : 20}
            numberOfLines={2}
            ellipsizeMode="tail"
            className={`font-plex text-light-text/90 dark:text-dark-text/90 ${
              isLargeScreen ? "text-sm leading-6" : "text-xs leading-5"
            }`}
          >
            {note.text}
          </Text>
        </View>

        {note.tags.length > 0 && (
          <View className={`flex-row items-center gap-1.5 border-t border-light-border/40 dark:border-dark-border/40 ${
            isLargeScreen ? "mt-4 pt-3" : "mt-3 pt-2"
          }`}>
            <Text
              size={isLargeScreen ? "caption" : "overline"}
              numberOfLines={1}
              className={`font-plex-medium text-brand-gold-deep/85 dark:text-brand-gold/85 ${
                isLargeScreen ? "text-xs" : "text-[11px]"
              }`}
            >
              #{note.tags[0].name}
            </Text>

            {note.tags.length > 1 && (
              <Text size="micro" className="text-light-muted dark:text-dark-muted text-[10px] font-plex">
                +{note.tags.length - 1}
              </Text>
            )}
          </View>
        )}
      </GlassCard>
    </TouchableOpacity>
  );
};
