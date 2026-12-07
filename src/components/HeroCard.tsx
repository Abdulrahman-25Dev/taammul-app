import { View, Text, TouchableOpacity } from "react-native";
import { Heart, Share2 } from "lucide-react-native";
import { TagChip } from "./TagChip";
import { NoteWithTags } from "../types";

export const HeroCard = ({ note }: { note: NoteWithTags }) => {
  return (
    <View className="bg-dark-surface-hero rounded-2xl p-5 mx-4 shadow-lg mt-4">
      <Text className="text-brand-gold text-right text-xl font-bold mb-4">
        تأملي الأخير
      </Text>
      
      <Text className="text-brand-gold text-right text-2xl leading-relaxed mb-2">
        {note.ayahText}
      </Text>
      
      <Text className="text-dark-muted text-right text-sm mb-4">
        {note.surahName} : {note.ayahNumber}
      </Text>
      
      <Text className="text-white text-right text-base leading-relaxed mb-4">
        {note.text}
      </Text>

      <View className="flex-row items-center justify-between">
        <View className="flex-row gap-x-4">
          <TouchableOpacity><Heart color="#D8C7E2" size={20} /></TouchableOpacity>
          <TouchableOpacity><Share2 color="#D8C7E2" size={20} /></TouchableOpacity>
        </View>
        
        <View className="flex-row gap-x-2">
          {note.tags.map((tag) => <TagChip key={tag.id} tag={tag.name} />)}
        </View>
      </View>
    </View>
  );
};