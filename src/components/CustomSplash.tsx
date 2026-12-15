import { useEffect } from "react";
import { ActivityIndicator, Image, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";
import { AmbientBackground } from "./AmbientBackground";
import { ResponsiveText as Text } from "./ResponsiveText";
import { useResponsive } from "../constants/responsive";

const splashIcon = require("../../assets/images/SplashIcon.png");

type CustomSplashProps = {
  onFinish?: () => void;
};

export function CustomSplash({ onFinish }: CustomSplashProps) {
  const responsive = useResponsive();

  useEffect(() => {
    const timeout = setTimeout(() => {
      onFinish?.();
    }, 2000);

    return () => clearTimeout(timeout);
  }, [onFinish]);

  return (
    <View style={styles.container}>
      <AmbientBackground />
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View style={styles.content}>
          <Animated.View entering={FadeIn.duration(750)}>
            <Animated.View
              entering={FadeIn.duration(900)}
              style={[
                styles.logoFrame,
                {
                  width: responsive.scaled(184),
                  height: responsive.scaled(184),
                  borderRadius: responsive.scaled(92),
                },
              ]}
            >
              <Image
                source={splashIcon}
                resizeMode="contain"
                style={[
                  styles.logoImage,
                  {
                    width: responsive.scaled(234),
                    height: responsive.scaled(234),
                  },
                ]}
              />
            </Animated.View>
          </Animated.View>

          <Animated.View entering={FadeIn.delay(120).duration(750)}>
            <Animated.View
              entering={ZoomIn.delay(120)
                .duration(750)
                .withInitialValues({ scale: 0.97 })}
              style={styles.titleGroup}
            >
              <Text size="brand" style={styles.title}>تأمل</Text>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text size="caption" style={styles.dividerStar}>✦</Text>
                <View style={styles.dividerLine} />
              </View>

              <Text size="body" style={styles.tagline}>
                {"مساحتك الهادئة لتدبّر الآيات\n والأحاديث"}
              </Text>
            </Animated.View>
          </Animated.View>
        </View>

        <View style={styles.loading}>
          <ActivityIndicator color="#F8D299" size="small" />
          <Text size="caption" style={styles.loadingText}>جاري التهيئة...</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F1B09",
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  logoFrame: {
    width: 184,
    height: 184,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 92,
    borderWidth: 1.5,
    borderColor: "rgba(248, 210, 153, 0.45)",
    backgroundColor: "rgba(248, 210, 153, 0.04)",
  },
  logoImage: {
    width: 234,
    height: 234,
  },
  titleGroup: {
    alignItems: "center",
    marginTop: 28,
  },
  title: {
    color: "#F8D299",
    fontSize: 40,
    fontWeight: "700",
    letterSpacing: 1,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 16,
    marginBottom: 14,
  },
  dividerLine: {
    width: 38,
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(248, 210, 153, 0.35)",
  },
  dividerStar: {
    color: "rgba(248, 210, 153, 0.62)",
    fontSize: 12,
  },
  tagline: {
    color: "rgba(248, 210, 153, 0.76)",
    fontSize: 16,
    textAlign: "center",
  },
  loading: {
    position: "absolute",
    right: 0,
    bottom: 24,
    left: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loadingText: {
    color: "rgba(248, 210, 153, 0.72)",
    fontSize: 13,
  },
});
