import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Eye, EyeOff, Lock, Mail } from "lucide-react-native";
import { AmbientBackground } from "../components/AmbientBackground";
import { CustomAlert } from "../components/CustomAlert";
import { storage } from "../lib/db";
import {
  ResponsiveText as Text,
  ResponsiveTextInput as TextInput,
} from "../components/ResponsiveText";
import { useResponsive } from "../constants/responsive";

const AUTH_MODE_KEY = "@taammul:auth_mode";
const splashIcon = require("../../assets/images/SplashIcon.png");

type AlertState = {
  title: string;
  message: string;
};

export default function Login() {
  const responsive = useResponsive();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [alert, setAlert] = useState<AlertState | null>(null);

  const continueAsGuest = () => {
    storage.set(AUTH_MODE_KEY, "guest");
    router.replace("/(tabs)");
  };

  const submitLogin = () => {
    if (!email.trim() || !password) {
      setAlert({
        title: "بيانات الدخول مطلوبة",
        message: "أدخل بريدك الإلكتروني وكلمة المرور للمتابعة.",
      });
      return;
    }
    setAlert({
      title: "تسجيل الدخول",
      message: "تسجيل الدخول غير متاح حاليًا لعدم إعداد خدمة المصادقة.",
    });
  };

  return (
    <View className="flex-1 bg-light-bg dark:bg-[#0A1206]">
      <AmbientBackground />
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            className="flex-1"
            style={{
              maxWidth: responsive.maxContentWidth,
              alignSelf: "center",
              width: "100%",
            }}
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 96 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View
              style={{ maxWidth: 560, width: "100%", alignSelf: "center" }}
              className="flex-1 justify-center px-6 py-7"
            >
              <View className="mb-7 items-center">
                <View className="mb-5 h-[183px] w-[183px] items-center justify-center rounded-full border border-[#F8D299]/40 bg-[#F8D299]/[0.06]">
                  <Image
                    source={splashIcon}
                    resizeMode="contain"
                    className="h-[234px] w-[234px]"
                    accessibilityLabel="شعار تأمل"
                  />
                </View>
                <Text size="heading" className="mb-2 text-center font-plex-bold text-3xl text-[#F8D299]">
                  مرحباً بعودتك
                </Text>
                <Text size="body" lineHeight={28} className="max-w-sm text-center font-plex text-base leading-7 text-[#F8D299]/70">
                  سجّل دخولك لمزامنة تأملاتك وخواطرك عبر أجهزتك
                </Text>
              </View>

              <View className="gap-4">
                <View className="min-h-14 flex-row items-center rounded-2xl border border-[#F8D299]/25 bg-light-surface/75 px-4 dark:bg-[#0A1206]/45">
                  <Mail color="#E7B973" size={20} />
                  <TextInput
                    size="body"
                    lineHeight={24}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="البريد الإلكتروني"
                    placeholderTextColor="rgba(248, 210, 153, 0.48)"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    textContentType="emailAddress"
                    textAlignVertical="center"
                    accessibilityLabel="البريد الإلكتروني"
                    className="mr-3 flex-1 py-0 font-plex text-base leading-6 text-[#F8D299]"
                  />
                </View>

                <View className="min-h-14 flex-row items-center rounded-2xl border border-[#F8D299]/25 bg-light-surface/75 px-4 dark:bg-[#0A1206]/45">
                  <Lock color="#E7B973" size={20} />
                  <TextInput
                    size="body"
                    lineHeight={24}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="كلمة المرور"
                    placeholderTextColor="rgba(248, 210, 153, 0.48)"
                    secureTextEntry={!passwordVisible}
                    autoCapitalize="none"
                    autoComplete="current-password"
                    textContentType="password"
                    textAlignVertical="center"
                    accessibilityLabel="كلمة المرور"
                    style={{
                      writingDirection: password.length > 0 ? "ltr" : "rtl",
                    }}
                    className={`mr-3 flex-1 py-0 font-plex text-base leading-6 text-[#F8D299] ${
                      password.length > 0 ? "text-left" : "text-right"
                    }`}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      passwordVisible
                        ? "إخفاء كلمة المرور"
                        : "إظهار كلمة المرور"
                    }
                    onPress={() => setPasswordVisible((visible) => !visible)}
                    hitSlop={8}
                    className="p-1"
                  >
                    {passwordVisible ? (
                      <EyeOff color="#E7B973" size={20} />
                    ) : (
                      <Eye color="#E7B973" size={20} />
                    )}
                  </Pressable>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setAlert({
                    title: "استعادة كلمة المرور",
                    message: "استعادة كلمة المرور غير متاحة حاليًا.",
                  })
                }
                className="mt-3 min-h-11 justify-center self-start px-1"
              >
                <Text size="small" className="font-plex-medium text-sm text-[#E7B973]">
                  نسيت كلمة المرور؟
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={submitLogin}
                className="mt-4 min-h-14 items-center justify-center rounded-2xl bg-[#F8D299] px-5"
              >
                <Text size="body" className="font-plex-bold text-base text-[#0A1206]">
                  تسجيل الدخول
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/Register")}
                className="mt-4 min-h-12 items-center justify-center px-2"
              >
                <Text size="small" className="text-center font-plex-medium text-sm text-[#F8D299]/85">
                  ليس لديك حساب؟{" "}
                  <Text size="small" className="font-plex-bold text-[#E7B973]">
                    أنشئ حساباً جديداً
                  </Text>
                </Text>
              </Pressable>

              <View className="my-4 flex-row items-center gap-4">
                <View className="h-px flex-1 bg-[#F8D299]/15" />
                <Text size="caption" className="font-plex text-xs text-[#F8D299]/50">أو</Text>
                <View className="h-px flex-1 bg-[#F8D299]/15" />
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={continueAsGuest}
                className="min-h-12 items-center justify-center rounded-2xl border border-[#F8D299]/25 px-5"
              >
                <Text size="small" className="font-plex-semibold text-sm text-[#F8D299]">
                  المتابعة كضيف
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <CustomAlert
        visible={alert !== null}
        title={alert?.title ?? ""}
        message={alert?.message ?? ""}
        cancelText=""
        onConfirm={() => setAlert(null)}
        onCancel={() => setAlert(null)}
      />
    </View>
  );
}
