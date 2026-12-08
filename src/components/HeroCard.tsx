import { View, Text, TouchableOpacity } from "react-native";
import { Heart, Share2 } from "lucide-react-native";
import { TagChip } from "./TagChip";
import { NoteWithTags } from "../types";

export const HeroCard = ({ note }: { note: NoteWithTags }) => {
  return (
    <View className="bg-light-surface/90 dark:bg-dark-surface/85 border border-brand-gold/25 dark:border-brand-gold/20 rounded-3xl px-6 py-7 mx-1 mt-2">
      {/* الترويسة العلوية: علامة تدبر خفيفة ومرجع الآية */}
      <View className="flex-row items-center justify-between mb-5">
        <View className="flex-row items-center gap-2">
          <View className="w-1.5 h-5 rounded-full bg-brand-gold" />
          <Text className="text-brand-gold-deep dark:text-brand-gold text-sm font-plex-semibold">
            تأملي الأخير
          </Text>
        </View>

        {(note.surahName || note.ayahNumber) && (
          <Text className="text-light-muted dark:text-dark-muted text-xs font-plex-medium">
            {note.surahName}
            {note.surahName && note.ayahNumber ? " · " : ""}
            {note.ayahNumber}
          </Text>
        )}
      </View>

      {/* نص الآية بخط المصحف ومساحة نفس مريحة */}
      {Boolean(note.ayahText) && (
        <Text className="text-light-text dark:text-brand-gold text-3xl text-center font-quran leading-[58px] mb-5">
          {note.ayahText}
        </Text>
      )}

      {/* فاصل ذهبي خفيف جداً يربط الآية بالتأمل */}
      {Boolean(note.ayahText) && (
        <View className="w-12 h-[1.5px] bg-brand-gold/40 rounded-full mb-4" />
      )}

      {/* نص التأمل */}
      <Text className="text-light-text text-center dark:text-dark-text text-base font-plex leading-8 mb-6">
        {note.text}
      </Text>

      {/* التذييل: الوسوم وأزرار التفاعل */}
      <View className="flex-row items-center justify-between pt-4 border-t border-light-border/60 dark:border-dark-border/70">
        <View className="flex-row flex-wrap items-center gap-2 flex-1">
          {note.tags.map((tag) => (
            <TagChip key={tag.id} tag={tag.name} />
          ))}
        </View>

        <View className="flex-row items-center gap-4 ms-3">
          <TouchableOpacity activeOpacity={0.7} className="p-1">
            <Heart color="#B8C6B3" size={21} />
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.7} className="p-1">
            <Share2 color="#B8C6B3" size={21} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};