import { View, Text } from "react-native";

export const TagChip = ({ tag }: { tag: string }) => {
  return (
    <View className="rounded-full border border-brand-gold/30 bg-brand-gold/15 px-3 py-1 dark:border-brand-gold/30 dark:bg-brand-gold/15">
      <Text className="text-brand-gold-deep dark:text-brand-gold text-xs font-plex-medium">
        # {tag}
      </Text>
    </View>
  );
};