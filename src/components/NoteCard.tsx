import { View, Text, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import { TagChip } from "./TagChip";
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
      // pathname: "/note/[id]",
    //   params: { id: note.id },
    // });
  };

  return (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={handlePress}
      className="bg-light-surface/75 dark:bg-dark-surface/60 border border-light-border/70 dark:border-dark-border/70 rounded-2xl px-4 py-4"
    >
      {/* سطر علوي خفيف يظهر مرجع الآية إذا كانت مرتبطة بآية */}
      {(note.surahName || note.ayahNumber) && (
        <Text className="text-brand-gold-deep dark:text-brand-gold/85 text-xs font-plex-medium mb-1.5">
          {note.surahName}
          {note.surahName && note.ayahNumber ? " · " : ""}
          {note.ayahNumber}
        </Text>
      )}

      {/* نص التأمل */}
      <Text
        numberOfLines={3}
        className="text-light-text/90 dark:text-dark-text/90 text-[15px] font-plex leading-7 mb-3"
      >
        {note.text}
      </Text>

      {/* الوسوم */}
      {note.tags.length > 0 && (
        <View className="flex-row flex-wrap items-center gap-2 pt-2 border-t border-light-border/50 dark:border-dark-border/50">
          {note.tags.map((tag) => (
            <TagChip key={tag.id} tag={tag.name} />
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
};