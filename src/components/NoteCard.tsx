import { View, Text, TouchableOpacity } from "react-native";
// import { router } from "expo-router";
import { NoteWithTags } from "../types";

type NoteCardProps = {
  note: NoteWithTags;
  onPress?: (note: NoteWithTags) => void;
};

export const NoteCard = ({ note, onPress }: NoteCardProps) => {
  const handlePress = () => {
    if (onPress) {
      onPress(note);
      return;
    }

    // router.push({
    //   pathname: "/note/[id]",
    //   params: { id: note.id },
    // });
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      className="w-48 min-h-[140px] bg-light-surface/80 dark:bg-dark-surface/70 border border-brand-gold/25 dark:border-brand-gold/20 rounded-2xl p-4 justify-between"
    >
      <View>
        {(note.surahName || note.ayahNumber) && (
          <Text
            numberOfLines={1}
            className="text-brand-gold-deep dark:text-brand-gold text-xs font-plex-semibold mb-2"
          >
            {note.surahName}
            {note.surahName && note.ayahNumber ? " · " : ""}
            {note.ayahNumber}
          </Text>
        )}

        <Text
          numberOfLines={3}
          className="text-light-text/90 dark:text-dark-text/90 text-xs font-plex leading-5"
        >
          {note.text}
        </Text>
      </View>

      {note.tags.length > 0 && (
        <View className="flex-row items-center gap-1.5 mt-3 pt-2 border-t border-light-border/40 dark:border-dark-border/40">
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