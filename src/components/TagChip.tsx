import { View } from "react-native";
import { useColorScheme } from "nativewind";
import { ResponsiveText as Text } from "./ResponsiveText";
import { useResponsive } from "../constants/responsive";

export const TagChip = ({ tag }: { tag: string }) => {
  const responsive = useResponsive();
  const isDark = useColorScheme().colorScheme === "dark";

  return (
    <View
      style={{
        paddingHorizontal: responsive.scaled(12),
        paddingVertical: responsive.scaled(4),
        backgroundColor: isDark
          ? "rgba(255, 255, 255, 0.08)"
          : "rgba(255, 255, 255, 0.55)",
        borderWidth: 1,
        borderColor: isDark
          ? "rgba(255, 255, 255, 0.16)"
          : "rgba(255, 255, 255, 0.75)",
      }}
      className="shrink-0 rounded-full"
    >
      <Text
        size="caption"
        className="text-brand-gold-deep dark:text-brand-gold text-xs font-plex-medium"
      >
        # {tag}
      </Text>
    </View>
  );
};
