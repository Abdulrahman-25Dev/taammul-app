import { View, Text } from "react-native";

export const TagChip = ({ tag }: { tag: string }) => {
  return (
    <View className="bg-brand-gold/15 dark:bg-brand-gold/10 border border-brand-gold/30 dark:border-brand-gold/25 px-3 py-1 rounded-full">
      <Text className="text-brand-gold-deep dark:text-brand-gold text-xs font-plex-medium">
        # {tag}
      </Text>
    </View>
  );
};