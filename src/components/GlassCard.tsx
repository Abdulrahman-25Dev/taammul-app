import type { ReactNode } from "react";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useColorScheme } from "nativewind";

type GlassCardProps = {
  children?: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
  /** Corner radius applied to the card and its inner glass layers. */
  radius?: number;
};

const absoluteFill = {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
} as const;

/**
 * iOS-inspired frosted glass surface for major cards.
 * - iOS: real `BlurView` behind the content (tint dark/light, intensity 35).
 * - Android: lightweight frosted translucent surface so the ambient gradient
 *   shines through without real-time blur jank.
 * Both platforms share a thin specular rim and a soft top-edge highlight.
 */
export function GlassCard({
  children,
  className,
  style,
  radius = 16,
}: GlassCardProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const isIOS = Platform.OS === "ios";

  return (
    <View
      className={className}
      style={[
        styles.card,
        {
          borderRadius: radius,
          backgroundColor: isIOS
            ? "transparent"
            : isDark
              ? "rgba(22, 42, 24, 0.58)"
              : "rgba(255, 255, 255, 0.55)",
          borderWidth: 1,
          borderColor: isDark
            ? "rgba(255, 255, 255, 0.14)"
            : "rgba(255, 255, 255, 0.55)",
          borderTopColor: isDark
            ? "rgba(255, 255, 255, 0.28)"
            : "rgba(255, 255, 255, 0.85)",
        },
        style,
      ]}
    >
      {isIOS && (
        <BlurView
          pointerEvents="none"
          tint={isDark ? "dark" : "light"}
          intensity={35}
          style={[absoluteFill, styles.blurLayer, { borderRadius: radius }]}
        />
      )}

      {/* Soft specular sheen along the top of the glass */}
      <LinearGradient
        pointerEvents="none"
        colors={
          isDark
            ? ["rgba(255, 255, 255, 0.08)", "rgba(255, 255, 255, 0)"]
            : ["rgba(255, 255, 255, 0.30)", "rgba(255, 255, 255, 0)"]
        }
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[
          styles.sheen,
          {
            borderTopLeftRadius: radius,
            borderTopRightRadius: radius,
          },
        ]}
      />

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
  },
  blurLayer: {
    zIndex: 0,
  },
  sheen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 44,
    zIndex: 0,
  },
});
