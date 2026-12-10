import { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  FlatList,
  TouchableOpacity,
  useColorScheme,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Heart, User } from "lucide-react-native";
import { HeroCard } from "../../components/HeroCard";
import { NoteCard } from "../../components/NoteCard";
import { useNotesStore } from "../../store/useNotesStore";

export default function Index() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const notes = useNotesStore((state) => state.notes);
  const favoriteNoteIds = useNotesStore((state) => state.favoriteNoteIds);
  const loadNotes = useNotesStore((state) => state.loadNotes);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const heroNote = notes[0];
  const otherNotes = notes.slice(1);
  const recentNotes = otherNotes.slice(0, 3);
  const favoriteNotes = notes
    .filter((note) => favoriteNoteIds.includes(note.id))
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <SafeAreaView
      className="flex-1 bg-light-bg dark:bg-dark-bg"
      edges={["top"]}
    >
      <View
        pointerEvents="none"
        className="absolute -top-10 -right-14 h-56 w-56 rounded-full bg-brand-gold opacity-10"
      />
      <View
        pointerEvents="none"
        className="absolute bottom-16 -left-16 h-64 w-64 rounded-full bg-brand-gold-deep opacity-10"
      />

      {/* الهيدر: عنوان تأمل يمين وأيقونة الحساب يسار */}
      <View className="flex-row items-center justify-between px-5 pb-6 pt-6">
        <Text className="text-brand-gold-deep dark:text-brand-gold text-3xl font-plex-bold tracking-tight">
          تأمل
        </Text>

        <TouchableOpacity
          onPress={() => router.push("/Settings")}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="البروفايل والإعدادات"
          className="h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-brand-gold-deep/25 bg-light-surface/75 dark:border-brand-gold/25 dark:bg-dark-surface/60"
        >
          <User color={isDark ? "#F5F8F4" : "#1F2A1A"} size={20} />
        </TouchableOpacity>
      </View>

      {/* المحتوى القابل للتمرير */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 160 }}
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
              data={recentNotes}
              keyExtractor={(item, index) => `${item.id || "note"}-${index}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
              renderItem={({ item }) => <NoteCard note={item} />}
              ListFooterComponent={
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => router.navigate("/note/ViewAll")}
                  accessibilityRole="button"
                  className="h-[140px] w-[140px] items-center justify-center rounded-2xl border border-light-border/50 bg-light-surface/75 dark:border-brand-gold/20 dark:bg-dark-surface/45"
                >
                  <Text className="text-brand-gold-deep dark:text-brand-gold text-sm font-plex-semibold">
                    عرض الكل
                  </Text>
                </TouchableOpacity>
              }
            />
          </View>
        ) : (
          !heroNote && (
            <View className="mx-4 mt-10 items-center overflow-hidden rounded-2xl border border-brand-gold-deep/25 bg-light-surface/75 p-6 dark:border-brand-gold/25 dark:bg-dark-surface/55">
              <Text className="text-light-text dark:text-dark-text font-plex-semibold text-base mb-1">
                لا توجد تأملات بعد
              </Text>
              <Text className="text-light-muted dark:text-dark-muted font-plex text-sm text-center">
                أضف أول تأمل أو فائدة لتبدأ سجل تدبرك.
              </Text>
            </View>
          )
        )}

        {favoriteNotes.length > 0 && (
          <View className="mt-7">
            <View className="mb-3.5 flex-row-reverse items-center justify-between px-5">
              <Text className="text-light-muted dark:text-dark-muted text-xs font-plex-medium">
                {favoriteNotes.length}
              </Text>

              <View className="flex-row items-center gap-2">
                <Text className="text-light-muted dark:text-dark-muted text-sm font-plex-semibold">
                  تأملات مفضلة
                </Text>
                <Heart
                  color={isDark ? "#F8D299" : "#9C6D24"}
                  size={14}
                  strokeWidth={1.8}
                />
                <View className="h-[1px] w-8 bg-brand-gold/50" />
              </View>
            </View>

            <FlatList
              data={favoriteNotes}
              keyExtractor={(item, index) =>
                `fav-${item.id || "note"}-${index}`
              }
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
              renderItem={({ item }) => (
                <NoteCard
                  note={item}
                  onPress={(note) =>
                    router.push({
                      pathname: "/note/[id]",
                      params: { id: note.id },
                    })
                  }
                />
              )}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
