import "./global.css";
import { Stack } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { I18nManager } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import { CustomSplash } from "../components/CustomSplash";
import { useSettingsStore } from "../store/useSettingsStore";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [customSplashFinished, setCustomSplashFinished] = useState(false);
  const [settingsHydrated, setSettingsHydrated] = useState(
    useSettingsStore.persist.hasHydrated(),
  );
  const finishCustomSplash = useCallback(() => {
    setCustomSplashFinished(true);
  }, []);

  // تأكد من أسماء الخطوط لو غيرت اسمها في مجلد assets/fonts
  const [fontsLoaded] = useFonts({
    "IBMPlexSansArabic-Regular": require("../../assets/fonts/IBMPlexSansArabic-Regular.ttf"),
    "IBMPlexSansArabic-Medium": require("../../assets/fonts/IBMPlexSansArabic-Medium.ttf"),
    "IBMPlexSansArabic-SemiBold": require("../../assets/fonts/IBMPlexSansArabic-SemiBold.ttf"),
    "IBMPlexSansArabic-Bold": require("../../assets/fonts/IBMPlexSansArabic-Bold.ttf"),
    "AmiriQuran-Regular": require("../../assets/fonts/AmiriQuran-Regular.ttf"),
  });

  useEffect(() => {
    const unsubscribe = useSettingsStore.persist.onFinishHydration(() => {
      setSettingsHydrated(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    // تفعيل اللغة العربية RTL
    if (!I18nManager.isRTL) {
      I18nManager.allowRTL(true);
      I18nManager.forceRTL(true);
    }

    if (fontsLoaded && settingsHydrated) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, settingsHydrated]);

  if (!fontsLoaded || !settingsHydrated) {
    return null; // أو شاشة تحميل مبدئية
  }

  if (!customSplashFinished) {
    return <CustomSplash onFinish={finishCustomSplash} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="note/[id]" options={{ headerShown: false }} />
    </Stack>
  );
}
