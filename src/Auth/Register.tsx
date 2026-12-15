import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react-native";
import { AmbientBackground } from "../components/AmbientBackground";
import { CustomAlert } from "../components/CustomAlert";
import {
  ResponsiveText as Text,
  ResponsiveTextInput as TextInput,
} from "../components/ResponsiveText";
import { useResponsive } from "../constants/responsive";

type AlertState = {
  title: string;
  message: string;
};

export default function Register() {
  const responsive = useResponsive();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [alert, setAlert] = useState<AlertState | null>(null);

  const submitRegistration = () => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setAlert({
        title: "حقول مطلوبة",
        message: "يرجى تعبئة جميع الحقول قبل إنشاء الحساب.",
      });
      return;
    }
    if (password !== confirmPassword) {
      setAlert({
        title: "كلمتا المرور غير متطابقتين",
        message: "تأكد من إدخال كلمة المرور نفسها في حقل التأكيد.",
      });
      return;
    }
    setAlert({
      title: "إنشاء الحساب",
      message: "إنشاء الحساب غير متاح حاليًا لعدم إعداد خدمة المصادقة.",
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
              className="flex-1 justify-center px-6 py-8"
            >
              <View className="mb-8">
                <Text size="heading" lineHeight={40} className="mb-3 text-center font-plex-bold text-3xl leading-10 text-[#F8D299]">
                  ابدأ رحلتك مع تأمل
                </Text>
                <Text size="body" lineHeight={28} className="text-center font-plex text-base leading-7 text-[#F8D299]/70">
                  أنشئ حساباً لحفظ خواطرك وتدبّراتك بأمان
                </Text>
              </View>

              <View className="gap-4">
                <View className="min-h-14 flex-row items-center rounded-2xl border border-[#F8D299]/25 bg-light-surface/75 px-4 dark:bg-[#0A1206]/45">
                  <User color="#E7B973" size={20} />
                  <TextInput
                    size="body"
                    lineHeight={24}
                    value={name}
                    onChangeText={setName}
                    placeholder="الاسم الكامل"
                    placeholderTextColor="rgba(248, 210, 153, 0.48)"
                    autoComplete="name"
                    textContentType="name"
                    textAlignVertical="center"
                    accessibilityLabel="الاسم الكامل"
                    className="mr-3 flex-1 py-0 font-plex text-base leading-6 text-[#F8D299]"
                  />
                </View>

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
                    autoComplete="new-password"
                    textContentType="newPassword"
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

                <View className="min-h-14 flex-row items-center rounded-2xl border border-[#F8D299]/25 bg-light-surface/75 px-4 dark:bg-[#0A1206]/45">
                  <Lock color="#E7B973" size={20} />
                  <TextInput
                    size="body"
                    lineHeight={24}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="تأكيد كلمة المرور"
                    placeholderTextColor="rgba(248, 210, 153, 0.48)"
                    secureTextEntry={!passwordVisible}
                    autoCapitalize="none"
                    autoComplete="new-password"
                    textContentType="newPassword"
                    textAlignVertical="center"
                    accessibilityLabel="تأكيد كلمة المرور"
                    style={{
                      writingDirection:
                        confirmPassword.length > 0 ? "ltr" : "rtl",
                    }}
                    className={`mr-3 flex-1 py-0 font-plex text-base leading-6 text-[#F8D299] ${
                      confirmPassword.length > 0 ? "text-left" : "text-right"
                    }`}
                  />
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={submitRegistration}
                className="mt-7 min-h-14 items-center justify-center rounded-2xl bg-[#F8D299] px-5"
              >
                <Text size="body" className="font-plex-bold text-base text-[#0A1206]">
                  إنشاء الحساب
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => router.replace("/Login")}
                className="mt-5 min-h-12 items-center justify-center px-2"
              >
                <Text size="small" className="text-center font-plex-medium text-sm text-[#F8D299]/85">
                  لديك حساب بالفعل؟{" "}
                  <Text size="small" className="font-plex-bold text-[#E7B973]">
                    سجّل الدخول
                  </Text>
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
