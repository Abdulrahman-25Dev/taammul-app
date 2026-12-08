import { View, Text, TouchableOpacity } from "react-native";
import { Heart, Share2 } from "lucide-react-native";
import { TagChip } from "./TagChip";
import { NoteWithTags } from "../types";

export const HeroCard = ({ note }: { note: NoteWithTags }) => {
  return (
    <View className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-5">
      <Text className="text-brand-gold-deep dark:text-brand-gold text-base font-plex-bold mb-3">
        تأملي الأخير
      </Text>

      {Boolean(note.ayahText) && (
        <Text className="text-light-text dark:text-brand-gold text-2xl font-quran leading-[42px] mb-2">
          {note.ayahText}
        </Text>
      )}

      {(note.surahName || note.ayahNumber) && (
        <Text className="text-light-muted dark:text-dark-muted text-xs font-plex-medium mb-3">
          {note.surahName}
          {note.surahName && note.ayahNumber ? " : " : ""}
          {note.ayahNumber}
        </Text>
      )}

      <Text className="text-light-text dark:text-dark-text text-base font-plex leading-7 mb-4">
        {note.text}
      </Text>

      <View className="flex-row-reverse items-center justify-between pt-3 border-t border-light-border/70 dark:border-dark-border/70">
        <View className="flex-row items-center gap-4">
          <TouchableOpacity activeOpacity={0.75} className="p-1">
            <Heart color="#B8C6B3" size={20} />
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.75} className="p-1">
            <Share2 color="#B8C6B3" size={20} />
          </TouchableOpacity>
        </View>

        <View className="flex-row-reverse flex-wrap items-center justify-end gap-2 flex-1 ms-3">
          {note.tags.map((tag) => (
            <TagChip key={tag.id} tag={tag.name} />
          ))}
        </View>
      </View>
    </View>
  );
};