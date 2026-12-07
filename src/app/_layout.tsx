// @ts-ignore: Expo handles the side-effect import of the global stylesheet.
import "./global.css";
import { Stack } from "expo-router";
import { useEffect } from "react";
import { I18nManager } from "react-native";
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    // تفعيل اللغة العربية RTL
    if (!I18nManager.isRTL) {
      I18nManager.allowRTL(true);
      I18nManager.forceRTL(true);
    }
    
    // إخفاء شاشة البداية بعد التحميل
    SplashScreen.hideAsync();
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}