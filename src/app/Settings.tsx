import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  View,
  useColorScheme,
} from "react-native";
import { router } from "expo-router";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BookOpen,
  Coffee,
  Download,
  Feather,
  Info,
  Moon,
  Pencil,
  Smartphone,
  Sun,
  UserRound,
} from "lucide-react-native";
import { AmbientBackground } from "../components/AmbientBackground";
import { GlassCard } from "../components/GlassCard";
import { useNotesStore } from "../store/useNotesStore";
import {
  exportBackup,
  saveBackupToDevice,
} from "../services/backupExport.service";
import {
  BackupRestoreError,
  restoreBackupFromDevice,
} from "../services/backupRestore.service";
import { useSettingsStore, type AppTheme } from "../store/useSettingsStore";
import type { NoteType } from "../types";
import {
  ResponsiveText as Text,
  ResponsiveTextInput as TextInput,
} from "../components/ResponsiveText";
import { useResponsive } from "../constants/responsive";
import {
  isKofiPageConfigured,
  KOFI_PAGE_URL,
} from "../constants/support";
import EditProfileSheet, {
  type EditProfileSheetRef,
} from "../components/profile/EditProfileSheet";
import {
  enableDailyReminders,
  cancelDailyReminders,
} from "../services/notification.service";

const THEME_OPTIONS = [
  { value: "dark", label: "داكن", Icon: Moon },
  { value: "light", label: "فاتح", Icon: Sun },
  { value: "system", label: "النظام", Icon: Smartphone },
] as const satisfies readonly {
  value: AppTheme;
  label: string;
  Icon: typeof Moon;
}[];

function getNoteType(note: {
  type?: NoteType;
  ayahText?: string;
  surahName?: string;
  ayahNumber?: number;
  hadithText?: string;
  hadithNarrator?: string;
  hadithSource?: string;
}): NoteType {
  if (note.type) return note.type;
  if (note.ayahText || note.surahName || note.ayahNumber) return "ayah";
  if (note.hadithText || note.hadithNarrator || note.hadithSource) return "hadith";
  return "reflection";
}

export default function SettingsScreen() {
  const responsive = useResponsive();
  const isDark = useColorScheme() === "dark";
  const notes = useNotesStore((state) => state.notes);
  const loadNotes = useNotesStore((state) => state.loadNotes);
  const refreshNotes = useNotesStore((state) => state.refreshNotes);
  const theme = useSettingsStore((state) => state.theme);
  const setTheme = useSettingsStore((state) => state.setTheme);
  const displayName = useSettingsStore((state) => state.displayName);
  const dailyReminderEnabled = useSettingsStore(
    (state) => state.dailyReminderEnabled,
  );
  const setDailyReminderEnabled = useSettingsStore(
    (state) => state.setDailyReminderEnabled,
  );
  const profileImageUri = useSettingsStore((state) => state.profileImageUri);

  const editProfileRef = useRef<EditProfileSheetRef>(null);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isSavingBackup, setIsSavingBackup] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const backupOperationInProgress = useRef(false);

  const [isUpdatingReminders, setIsUpdatingReminders] = useState(false);
  const remindersInitialized = useRef(false);

  useEffect(() => {
    if (notes.length === 0) loadNotes();
  }, [loadNotes, notes.length]);

  const counts = notes.reduce(
    (result, note) => {
      result[getNoteType(note)] += 1;
      return result;
    },
    { ayah: 0, hadith: 0, reflection: 0 },
  );

  const handleDailyReminderChange = async (enabled: boolean) => {
    if (isUpdatingReminders) return;

    setIsUpdatingReminders(true);

    try {
      if (enabled) {
        const success = await enableDailyReminders();

        if (!success) {
          Alert.alert(
            "تعذر تفعيل التذكيرات",
            "لم نتمكن من تفعيل الإشعارات. تأكد من السماح للتطبيق بإرسال الإشعارات من إعدادات الجهاز.",
          );
          return;
        }

        setDailyReminderEnabled(true);
      } else {
        await cancelDailyReminders();
        setDailyReminderEnabled(false);
      }
    } catch (error) {
      console.error("Failed to update daily reminders:", error);

      Alert.alert("حدث خطأ", "تعذر تحديث إعدادات التذكيرات. حاول مرة أخرى.");
    } finally {
      setIsUpdatingReminders(false);
    }
  };

  useEffect(() => {
    if (remindersInitialized.current) return;

    remindersInitialized.current = true;

    if (!dailyReminderEnabled) return;

    let isActive = true;

    void enableDailyReminders().then((success) => {
      if (isActive && !success) {
        setDailyReminderEnabled(false);
      }
    });

    return () => {
      isActive = false;
    };
  }, [dailyReminderEnabled, setDailyReminderEnabled]);

  const handleBackup = async () => {
    if (backupOperationInProgress.current) return;

    backupOperationInProgress.current = true;
    setIsBackingUp(true);
    try {
      const result = await exportBackup();
      if (result === "sharing-unavailable") {
        Alert.alert(
          "المشاركة غير متاحة",
          "لا يمكن مشاركة ملف النسخة الاحتياطية على هذا الجهاز.",
        );
      }
    } catch (error) {
      console.error("Unable to export notes backup.", error);
      Alert.alert(
        "تعذر إنشاء النسخة الاحتياطية",
        "حدث خطأ أثناء إنشاء الملف أو مشاركته. حاول مرة أخرى لاحقاً.",
      );
    } finally {
      backupOperationInProgress.current = false;
      setIsBackingUp(false);
    }
  };

  const handleRestore = async () => {
    if (backupOperationInProgress.current) return;

    backupOperationInProgress.current = true;
    setIsRestoring(true);
    try {
      const result = await restoreBackupFromDevice();
      if (!result) return;

      const summary = [
        `التأملات المضافة: ${result.notesAdded}`,
        `الوسوم المضافة: ${result.tagsAdded}`,
        `العلاقات المستعادة: ${result.relationsRestored}`,
        `التأملات المتجاوزة لتعارض المعرّف: ${result.notesSkippedDueToConflict}`,
      ].join("\n");

      try {
        await refreshNotes();
      } catch (error) {
        console.error(
          "Backup restored, but the notes view could not refresh.",
          error,
        );
        Alert.alert(
          "اكتملت الاستعادة",
          `${summary}\nتعذر تحديث البيانات المعروضة. أعد فتح الصفحة لمزامنتها.`,
        );
        return;
      }

      Alert.alert("اكتملت الاستعادة", summary);
    } catch (error) {
      console.error("Unable to restore notes backup.", error);
      const message =
        error instanceof BackupRestoreError
          ? error.message
          : "تعذر قراءة الملف أو استعادة البيانات. لم يتم تطبيق تغييرات الاستعادة.";
      Alert.alert("تعذر استعادة النسخة", message);
    } finally {
      backupOperationInProgress.current = false;
      setIsRestoring(false);
    }
  };

  const handleSaveBackup = async () => {
    if (backupOperationInProgress.current) return;

    backupOperationInProgress.current = true;
    setIsSavingBackup(true);
    try {
      const result = await saveBackupToDevice();
      if (result) {
        Alert.alert(
          "تم حفظ النسخة الاحتياطية",
          `حُفظ الملف ${result.fileName} في المجلد الذي اخترته.`,
        );
      }
    } catch (error) {
      console.error(
        "Unable to save notes backup to the selected folder.",
        error,
      );
      Alert.alert(
        "تعذر حفظ النسخة الاحتياطية",
        "لم يتم حفظ الملف في المجلد المحدد. اختر مجلداً آخر وحاول مجدداً.",
      );
    } finally {
      backupOperationInProgress.current = false;
      setIsSavingBackup(false);
    }
  };

  const handleSupportDeveloper = async () => {
    if (!isKofiPageConfigured()) {
      Alert.alert("ادعم المطوّر", "صفحة الدعم ستكون متاحة قريباً.");
      return;
    }

    try {
      await Linking.openURL(KOFI_PAGE_URL);
    } catch (error) {
      console.error("Unable to open the Ko-fi support page.", error);
      Alert.alert(
        "تعذر فتح صفحة الدعم",
        "لم نتمكن من فتح صفحة الدعم. حاول مرة أخرى لاحقاً.",
      );
    }
  };

  return (
    <View className="flex-1 bg-light-bg dark:bg-[#12220D]">
      <AmbientBackground />
      <View
        style={{
          maxWidth: responsive.maxContentWidth,
          alignSelf: "center",
          width: "100%",
        }}
        className="px-4 pt-[54px]"
      >
        <GlassCard radius={16} className="flex-row items-center justify-between px-4 py-3">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="رجوع"
            className="rounded-xl p-2"
          >
            <ArrowRight size={20} color={isDark ? "#F8D299" : "#9C6D24"} />
          </Pressable>
          <Text
            size="body"
            className="font-plex-bold text-base text-light-text dark:text-dark-text"
          >
            الإعدادات
          </Text>
          <View className="w-9" />
        </GlassCard>
      </View>
      <ScrollView
        className="flex-1"
        style={{
          maxWidth: responsive.maxContentWidth,
          alignSelf: "center",
          width: "100%",
        }}
        contentContainerStyle={{
          paddingTop: responsive.scaled(20),
          paddingBottom: responsive.scaled(36),
        }}
        showsVerticalScrollIndicator={false}
      >
        <GlassCard radius={16} className="mx-4 mb-4 p-4">
          <View className="mb-4 flex-row items-center gap-3">
            <View
              style={{
                backgroundColor: isDark
                  ? "rgba(255, 255, 255, 0.08)"
                  : "rgba(255, 255, 255, 0.60)",
                borderColor: isDark
                  ? "rgba(255, 255, 255, 0.16)"
                  : "rgba(255, 255, 255, 0.80)",
              }}
              className="h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border"
            >
              {profileImageUri ? (
                <Image
                  source={{ uri: profileImageUri }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              ) : (
                <UserRound size={25} color={isDark ? "#E6C27A" : "#7C5618"} />
              )}
            </View>
            <View className="min-w-0 flex-1">
              <Text
                size="small"
                numberOfLines={1}
                className="font-plex-semibold text-sm text-light-text dark:text-dark-text"
              >
                {displayName}
              </Text>
            </View>
            <Pressable
              onPress={() => editProfileRef.current?.present()}
              accessibilityRole="button"
              accessibilityLabel="تعديل الاسم"
              className="shrink-0 flex-row-reverse items-center gap-1.5 rounded-lg px-2 py-2"
            >
              <Pencil size={14} color={isDark ? "#E6C27A" : "#7C5618"} />
              <Text
                size="caption"
                className="font-plex-medium text-xs text-light-accent dark:text-brand-gold"
              >
                تعديل
              </Text>
            </Pressable>
          </View>
          <View className="mb-4 h-px bg-light-border/70 dark:bg-brand-gold/15" />
          <View className="mb-4 flex-row items-center gap-2">
            <Smartphone size={17} color={isDark ? "#E6C27A" : "#7C5618"} />
            <Text
              size="small"
              className="font-plex-medium text-sm text-light-muted dark:text-dark-muted"
            >
              محفوظ محلياً على هذا الجهاز
            </Text>
          </View>
          {/* <View className="min-h-10 w-full flex-row items-center gap-2 rounded-xl border border-brand-gold/15 px-3 dark:border-brand-gold/15">
            <Cloud size={16} color={isDark ? "#E6C27A" : "#7C5618"} />
            <Text
              size="small"
              className="font-plex-medium text-sm text-light-muted dark:text-dark-muted"
            >
              المزامنة السحابية قريباً
            </Text>
          </View> */}
        </GlassCard>

        <GlassCard radius={16} className="mx-4 mb-4 p-4">
          <View className="mb-3 flex-row items-center gap-2">
            <BookOpen size={17} color="#E6C27A" />
            <Text
              size="small"
              className="font-plex-semibold text-sm text-light-text dark:text-dark-text"
            >
              إحصاءات التأمل
            </Text>
          </View>
          <View className="flex-row flex-wrap gap-2">
            {[
              { label: "إجمالي التأملات", count: notes.length },
              { label: "آية قرآنية", count: counts.ayah },
              { label: "حديث شريف", count: counts.hadith },
              { label: "خواطر وتدبر", count: counts.reflection },
            ].map((item) => (
              <View
                key={item.label}
                style={{
                  backgroundColor: isDark
                    ? "rgba(255, 255, 255, 0.06)"
                    : "rgba(255, 255, 255, 0.45)",
                  borderColor: isDark
                    ? "rgba(255, 255, 255, 0.12)"
                    : "rgba(255, 255, 255, 0.70)",
                }}
                className="min-h-[72px] flex-1 basis-[45%] items-start justify-center rounded-xl border px-3 py-2"
              >
                <Text
                  size="quote"
                  className="font-plex-bold text-xl text-brand-gold-deep dark:text-[#E6C27A]"
                >
                  {item.count}
                </Text>
                <Text
                  size="overline"
                  className="mt-0.5 font-plex text-[11px] text-light-muted dark:text-dark-muted"
                >
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        </GlassCard>

        <GlassCard radius={16} className="mx-4 mb-4 p-4">
          <Text
            size="small"
            className="mb-3 font-plex-semibold text-sm text-light-text dark:text-dark-text"
          >
            التفضيلات
          </Text>
          <Text
            size="caption"
            className="mb-2 font-plex-medium text-xs text-light-muted dark:text-dark-muted"
          >
            المظهر والسمات
          </Text>
          <View className="mb-4 flex-row gap-2">
            {THEME_OPTIONS.map(({ value, label, Icon }) => {
              const isSelected = theme === value;
              return (
                <Pressable
                  key={value}
                  onPress={() => setTheme(value)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={label}
                  style={{
                    backgroundColor: isSelected
                      ? isDark
                        ? "rgba(248, 210, 153, 0.16)"
                        : "rgba(255, 255, 255, 0.70)"
                      : isDark
                        ? "rgba(255, 255, 255, 0.06)"
                        : "rgba(255, 255, 255, 0.45)",
                    borderColor: isSelected
                      ? isDark
                        ? "rgba(248, 210, 153, 0.50)"
                        : "rgba(156, 109, 36, 0.35)"
                      : isDark
                        ? "rgba(255, 255, 255, 0.12)"
                        : "rgba(255, 255, 255, 0.70)",
                  }}
                  className="min-h-11 flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border"
                >
                  <Icon
                    size={15}
                    color={
                      isSelected
                        ? isDark
                          ? "#E6C27A"
                          : "#7C5618"
                        : isDark
                          ? "#B8C6B3"
                          : "#687663"
                    }
                  />
                  <Text
                    size="caption"
                    className={`font-plex-medium text-xs ${
                      isSelected
                        ? "text-light-accent dark:text-[#E6C27A]"
                        : "text-light-muted dark:text-dark-muted"
                    }`}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View className="flex-row items-center justify-between border-t border-brand-gold/10 pt-3">
            <View className="flex-row items-center gap-2">
              <Bell size={17} color="#E6C27A" />
              <Text
                size="small"
                className="font-plex-medium text-sm text-light-text dark:text-dark-text"
              >
                تنبيهات التدبر اليومي
              </Text>
            </View>
            <Switch
              value={dailyReminderEnabled}
              onValueChange={handleDailyReminderChange}
              disabled={isUpdatingReminders}
              accessibilityLabel="تنبيهات التدبر اليومي"
              trackColor={{
                false: isDark ? "#43513D" : "#D3D9CF",
                true: "#9C6D24",
              }}
              thumbColor={dailyReminderEnabled ? "#E6C27A" : "#F5F8F4"}
            />
          </View>
        </GlassCard>

        {/* <Pressable
          onPress={() => void handleBackup()}
          disabled={isBackingUp || isSavingBackup || isRestoring}
          accessibilityRole="button"
          accessibilityState={{
            disabled: isBackingUp || isSavingBackup || isRestoring,
            busy: isBackingUp,
          }}
          className={`mx-4 mb-4 min-h-12 flex-row items-center gap-3 rounded-2xl border border-brand-gold/20 bg-light-surface/75 px-4 dark:bg-[#1B2E10]/65 ${isBackingUp || isSavingBackup || isRestoring ? "opacity-60" : ""}`}
        >
          {isBackingUp ? (
            <ActivityIndicator size="small" color="#E6C27A" />
          ) : (
            <Feather size={17} color="#E6C27A" />
          )}
          <Text
            size="small"
            className="flex-1 font-plex-medium text-sm text-light-text dark:text-dark-text"
          >
            {isBackingUp ? "جارٍ تجهيز المشاركة..." : "مشاركة نسخة احتياطية"}
          </Text>
          <ArrowLeft size={15} color="#9C6D24" />
        </Pressable> */}

        {Platform.OS === "android" && (
          <Pressable
            onPress={() => void handleSaveBackup()}
            disabled={isBackingUp || isSavingBackup || isRestoring}
            accessibilityRole="button"
            accessibilityLabel="حفظ نسخة احتياطية في مجلد على الجهاز"
            accessibilityState={{
              disabled: isBackingUp || isSavingBackup || isRestoring,
              busy: isSavingBackup,
            }}
            className={`mx-4 mb-4 min-h-12 ${isBackingUp || isSavingBackup || isRestoring ? "opacity-60" : ""}`}
          >
            <GlassCard
              radius={16}
              className="min-h-12 flex-row items-center gap-3 px-4"
            >
              {isSavingBackup ? (
                <ActivityIndicator size="small" color="#E6C27A" />
              ) : (
                <Download size={17} color="#E6C27A" />
              )}
              <Text
                size="small"
                className="flex-1 font-plex-medium text-sm text-light-text dark:text-dark-text"
              >
                {isSavingBackup ? "جارٍ حفظ النسخة..." : "حفظ نسخة على الجهاز"}
              </Text>
              <ArrowLeft size={15} color="#9C6D24" />
            </GlassCard>
          </Pressable>
        )}

        <Pressable
          onPress={() => void handleRestore()}
          disabled={isBackingUp || isSavingBackup || isRestoring}
          accessibilityRole="button"
          accessibilityLabel="استعادة نسخة احتياطية"
          accessibilityState={{
            disabled: isBackingUp || isSavingBackup || isRestoring,
            busy: isRestoring,
          }}
          className={`mx-4 mb-4 min-h-12 ${isBackingUp || isSavingBackup || isRestoring ? "opacity-60" : ""}`}
        >
          <GlassCard
            radius={16}
            className="min-h-12 flex-row items-center gap-3 px-4"
          >
            {isRestoring ? (
              <ActivityIndicator size="small" color="#E6C27A" />
            ) : (
              <Feather size={17} color="#E6C27A" />
            )}
            <Text
              size="small"
              className="flex-1 font-plex-medium text-sm text-light-text dark:text-dark-text"
            >
              {isRestoring ? "جارٍ استعادة النسخة..." : "استعادة نسخة احتياطية"}
            </Text>
            <ArrowLeft size={15} color="#9C6D24" />
          </GlassCard>
        </Pressable>

        <Pressable
          // onPress={() => void handleSupportDeveloper()}
          accessibilityRole="button"
          accessibilityLabel="ادعم المطوّر"
          className="mx-4 mb-4"
        >
          <GlassCard
            radius={16}
            className="flex-row items-center gap-3 px-4 py-3"
          >
            <Coffee size={19} color="#E6C27A" />
            <View className="min-w-0 flex-1">
              <Text
                size="small"
                className="font-plex-semibold text-sm text-light-text dark:text-dark-text"
              >
                ادعم المطوّر
              </Text>
              <Text
                size="caption"
                className="mt-1 font-plex text-xs leading-5 text-light-muted dark:text-dark-muted"
              >
                دعمك يساعدني على مواصلة تطوير تطبيق تأمل وتحسينه.
              </Text>
            </View>
            <ArrowLeft size={15} color="#9C6D24" />
          </GlassCard>
        </Pressable>

        {/* <Pressable
          onPress={() =>
            Alert.alert(
              "حول تطبيق تأمل",
              "تأمل مساحة شخصية للتأمل والتدبر. تُحفظ بياناتك محلياً على هذا الجهاز.",
            )
          }
          accessibilityRole="button"
          className="mx-4 mb-4 min-h-12 flex-row items-center gap-3 rounded-2xl border border-brand-gold/20 bg-light-surface/75 px-4 dark:bg-[#1B2E10]/65"
        >
          <Info size={17} color="#E6C27A" />
          <Text
            size="small"
            className="flex-1 font-plex-medium text-sm text-light-text dark:text-dark-text"
          >
            حول التطبيق وسياسة الخصوصية
          </Text>
          <ArrowLeft size={15} color="#9C6D24" />
        </Pressable> */}

        <Text
          size="caption"
          className="mt-1 text-center font-plex text-xs text-light-muted dark:text-dark-muted"
        >
          تأمل • الإصدار 1.0.0
        </Text>
      </ScrollView>
      <EditProfileSheet ref={editProfileRef} />
    </View>
  );
}
