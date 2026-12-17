import { colorScheme } from "nativewind";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { storage } from "../lib/db";

export type AppTheme = "dark" | "light" | "system";
export type AppLanguage = "ar" | "en";

type SettingsState = {
  theme: AppTheme;
  language: AppLanguage;
  displayName: string;
  dailyReminderEnabled: boolean;
  profileImageUri: string | null;
setProfileImageUri: (uri: string | null) => void;
  reminderTime: string;
  setTheme: (theme: AppTheme) => void;
  setLanguage: (language: AppLanguage) => void;
  setDisplayName: (displayName: string) => void;
  setDailyReminderEnabled: (enabled: boolean) => void;
  setReminderTime: (time: string) => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: "system",
      language: "ar",
      displayName: "ضيف تأمل",
      profileImageUri: null,
      setProfileImageUri: (profileImageUri) => set({ profileImageUri }),
      dailyReminderEnabled: false,
      reminderTime: "20:00",
      setTheme: (theme) => {
        set({ theme });
        colorScheme.set(theme);
      },
      setLanguage: (language) => set({ language }),
      setDisplayName: (displayName) => set({ displayName }),
      setDailyReminderEnabled: (dailyReminderEnabled) =>
        set({ dailyReminderEnabled }),
      setReminderTime: (reminderTime) => set({ reminderTime }),
    }),
    {
      name: "taammul-settings-storage",
      storage: createJSONStorage(() => ({
        getItem: (name) => storage.getString(name) ?? null,
        setItem: (name, value) => storage.set(name, value),
        removeItem: (name) => storage.remove(name),
      })),
      onRehydrateStorage: () => (state) => {
        if (state) colorScheme.set(state.theme);
      },
    },
  ),
);
