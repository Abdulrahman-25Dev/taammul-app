import { View, Text } from "react-native";
import { TagChip } from "./TagChip";
import { NoteWithTags } from "../types";

export const NoteCard = ({ note }: { note: NoteWithTags }) => {
  return (
    <View className="bg-dark-surface rounded-2xl p-4 mx-4 mb-3 mt-4">
      <Text className="text-dark-muted text-right text-base leading-relaxed mb-3">
        {note.text}
      </Text>
      <View className="flex-row justify-end">
        {note.tags.map((tag) => <TagChip key={tag.id} tag={tag.name} />)}
      </View>
    </View>
  );
};