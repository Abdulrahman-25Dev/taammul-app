import { View, Text } from "react-native";

export const TagChip = ({ tag }: { tag: string }) => {
  return (
    <View className="bg-brand-amber px-3 py-1 rounded-full self-end mt-2">
      <Text className="text-white text-xs font-bold"># {tag}</Text>
    </View>
  );
};