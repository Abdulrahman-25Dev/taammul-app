import { LinearGradient } from "expo-linear-gradient";
import { useColorScheme } from "nativewind";
import { StyleSheet, View } from "react-native";

export function AmbientBackground() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <View pointerEvents="none" style={styles.container}>
      <LinearGradient
        colors={isDark ? ["#0F1B09", "#0A1206"] : ["#D7E1D1", "#E7EEE1"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.base}
      />
      <LinearGradient
        colors={
          isDark
            ? [
                "rgba(248, 210, 153, 0.22)",
                "rgba(231, 185, 115, 0.05)",
                "transparent",
              ]
            : [
                "rgba(231, 185, 115, 0.20)",
                "rgba(156, 109, 36, 0.06)",
                "transparent",
              ]
        }
        locations={[0, 0.55, 1]}
        start={{ x: 0.2, y: 0.1 }}
        end={{ x: 0.8, y: 0.9 }}
        style={styles.topCircle}
      />
      <LinearGradient
        colors={
          isDark
            ? [
                "rgba(27, 46, 16, 0.55)",
                "rgba(231, 185, 115, 0.08)",
                "transparent",
              ]
            : [
                "rgba(27, 46, 16, 0.10)",
                "rgba(231, 185, 115, 0.12)",
                "transparent",
              ]
        }
        locations={[0, 0.55, 1]}
        start={{ x: 0.8, y: 0.2 }}
        end={{ x: 0.2, y: 0.9 }}
        style={styles.bottomCircle}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    zIndex: 0,
  },
  base: StyleSheet.absoluteFill,
  topCircle: {
    position: "absolute",
    top: -100,
    right: -80,
    width: 340,
    height: 340,
    borderRadius: 170,
  },
  bottomCircle: {
    position: "absolute",
    bottom: -120,
    left: -100,
    width: 380,
    height: 380,
    borderRadius: 190,
  },
});
