import { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  FlatList,
  TouchableOpacity,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { User } from "lucide-react-native";
import { HeroCard } from "../../components/HeroCard";
import { NoteCard } from "../../components/NoteCard";
import { useNotesStore } from "../../store/useNotesStore";

export default function Index() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const notes = useNotesStore((state) => state.notes);
  const loadNotes = useNotesStore((state) => state.loadNotes);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const heroNote = notes[0];
  const otherNotes = notes.slice(1);

  return (
    <SafeAreaView
      className="flex-1 bg-light-bg dark:bg-dark-bg"
      edges={["top"]}
    >
      {/* الهيدر: عنوان تأمل يمين وأيقونة الحساب يسار */}
      <View className="flex-row items-center justify-between px-5 pt-3 pb-4 border-b border-light-border/70 dark:border-dark-border/60">
        <Text className="text-brand-gold-deep dark:text-brand-gold text-3xl font-plex-bold tracking-tight">
          تأمل
        </Text>

        <TouchableOpacity
          activeOpacity={0.8}
          className="w-10 h-10 rounded-full bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border items-center justify-center"
        >
          <User color={isDark ? "#F5F8F4" : "#1F2A1A"} size={20} />
        </TouchableOpacity>
      </View>

      {/* المحتوى القابل للتمرير */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingTop: 14, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* البطاقة المميزة */}
        {heroNote && (
          <View className="px-4 mb-7">
            <HeroCard note={heroNote} />
          </View>
        )}

        {/* قسم التأملات السابقة بالسحب الأفقي */}
        {otherNotes.length > 0 ? (
          <View>
            <View className="flex-row items-center justify-between mb-3.5 px-5">
              <View className="flex-row items-center gap-2">
                <Text className="text-light-muted dark:text-dark-muted text-sm font-plex-semibold">
                  تأملات سابقة
                </Text>
                <View className="h-[1px] w-10 bg-light-border dark:bg-dark-border" />
              </View>

              <Text className="text-light-muted dark:text-dark-muted text-xs font-plex-medium">
                {otherNotes.length}
              </Text>
            </View>

            <FlatList
              data={otherNotes}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
              renderItem={({ item }) => <NoteCard note={item} />}
            />
          </View>
        ) : (
          !heroNote && (
            <View className="mx-4 mt-10 p-6 rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border items-center">
              <Text className="text-light-text dark:text-dark-text font-plex-semibold text-base mb-1">
                لا توجد تأملات بعد
              </Text>
              <Text className="text-light-muted dark:text-dark-muted font-plex text-sm text-center">
                أضف أول تأمل أو فائدة لتبدأ سجل تدبرك.
              </Text>
            </View>
          )
        )}
      </ScrollView>
    </SafeAreaView>
  );
}