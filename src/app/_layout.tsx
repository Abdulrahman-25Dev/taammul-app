import "./global.css";
import { Stack } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { I18nManager } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import { CustomSplash } from "../components/CustomSplash";
import { Onboarding } from "../components/Onboarding";
import { storage } from "../lib/db";
import { useSettingsStore } from "../store/useSettingsStore";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";

SplashScreen.preventAutoHideAsync();

const ONBOARDING_KEY = "@taammul:has_seen_onboarding";

export default function RootLayout() {
  const [customSplashFinished, setCustomSplashFinished] = useState(false);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean | null>(
    null,
  );
  const [settingsHydrated, setSettingsHydrated] = useState(
    useSettingsStore.persist.hasHydrated(),
  );
  const finishCustomSplash = useCallback(() => {
    setHasSeenOnboarding(storage.getString(ONBOARDING_KEY) === "true");
    setCustomSplashFinished(true);
  }, []);
  const finishOnboarding = useCallback(() => {
    storage.set(ONBOARDING_KEY, "true");
    setHasSeenOnboarding(true);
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

  if (hasSeenOnboarding === false) {
    return <Onboarding onComplete={finishOnboarding} />;
  }

  if (hasSeenOnboarding === null) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="Login" />
          <Stack.Screen name="Register" />
          <Stack.Screen name="note/[id]" options={{ headerShown: false }} />
        </Stack>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}
