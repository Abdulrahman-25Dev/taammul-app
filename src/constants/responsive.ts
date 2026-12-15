import { useMemo } from "react";
import { useWindowDimensions } from "react-native";

export type ScreenSize = "compact" | "medium" | "expanded";

export function getResponsiveScale(width: number): number {
  if (width <= 480) return 1;
  if (width < 600) return 1 + ((width - 480) / 120) * 0.16;
  if (width < 768) return 1.16 + ((width - 600) / 168) * 0.06;
  if (width < 960) return 1.22 + ((width - 768) / 192) * 0.08;
  return Math.min(1.3 + ((width - 960) / 600) * 0.04, 1.34);
}

export function useResponsive() {
  const { width, height, fontScale } = useWindowDimensions();

  return useMemo(() => {
    const scale = getResponsiveScale(width);
    const size: ScreenSize =
      width >= 900 ? "expanded" : width >= 600 ? "medium" : "compact";

    return {
      width,
      height,
      // Text and TextInput retain React Native's native fontScale behavior.
      fontScale,
      size,
      scale,
      maxContentWidth: width >= 600 ? 800 : undefined,
      scaled: (value: number) => Math.round(value * scale),
    };
  }, [fontScale, height, width]);
}
