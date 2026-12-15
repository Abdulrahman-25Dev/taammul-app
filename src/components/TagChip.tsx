import { View } from "react-native";
import { ResponsiveText as Text } from "./ResponsiveText";
import { useResponsive } from "../constants/responsive";

export const TagChip = ({ tag }: { tag: string }) => {
  const responsive = useResponsive();

  return (
    <View
      style={{
        paddingHorizontal: responsive.scaled(12),
        paddingVertical: responsive.scaled(4),
      }}
      className="rounded-full border border-brand-gold/30 bg-brand-gold/15 px-3 py-1 dark:border-brand-gold/30 dark:bg-brand-gold/15"
    >
      <Text size="caption" className="text-brand-gold-deep dark:text-brand-gold text-xs font-plex-medium">
        # {tag}
      </Text>
    </View>
  );
};