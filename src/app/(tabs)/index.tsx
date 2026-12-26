import { useEffect } from "react";
import {
  View,
  ScrollView,
  FlatList,
  TouchableOpacity,
  useColorScheme,
  Image,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Heart, User } from "lucide-react-native";
import { AmbientBackground } from "../../components/AmbientBackground";
import { GlassCard } from "../../components/GlassCard";
import { HeroCard } from "../../components/HeroCard";
import { NoteCard } from "../../components/NoteCard";
import { useNotesStore } from "../../store/useNotesStore";
import { ResponsiveText as Text } from "../../components/ResponsiveText";
import { useResponsive } from "../../constants/responsive";
import { useSettingsStore } from "../../store/useSettingsStore";

export default function Index() {
  const profileImageUri = useSettingsStore((state) => state.profileImageUri);
  const responsive = useResponsive();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const contentMaxWidth = responsive.maxContentWidth ?? responsive.width;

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
      <AmbientBackground />

      {/* الهيدر */}
      <View
        className="w-full self-center flex-row items-center justify-between px-5 pb-6 pt-6"
        style={{
          maxWidth: contentMaxWidth,
          paddingHorizontal: responsive.scaled(20),
          paddingBottom: responsive.scaled(24),
          paddingTop: responsive.scaled(24),
        }}
      >
        <Text
          size="title"
          className="text-brand-gold-deep dark:text-brand-gold text-2xl font-plex-bold tracking-tight"
        >
          تأمل
        </Text>

        <TouchableOpacity
          onPress={() => router.push("/Settings")}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="البروفايل والإعدادات"
          className="h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-brand-gold-deep/25 bg-light-surface/75 dark:border-brand-gold/25 dark:bg-dark-surface/60"
        >
          {profileImageUri ? (
            <Image
              source={{ uri: profileImageUri }}
              className="h-full w-full"
              resizeMode="cover"
            />
          ) : (
            <User color={isDark ? "#F5F8F4" : "#1F2A1A"} size={20} />
          )}
        </TouchableOpacity>
      </View>

      {/* المحتوى */}
      <ScrollView
        className="flex-1"
        style={{
          maxWidth: contentMaxWidth,
          alignSelf: "center",
          width: "100%",
        }}
        contentContainerStyle={{
          paddingTop: 8,
          paddingBottom: responsive.scaled(220),
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          className="w-full self-center"
          style={{ maxWidth: contentMaxWidth }}
        >
          {/* البطاقة المميزة */}
          {heroNote && (
            <View className="px-4 mb-7">
              <HeroCard note={heroNote} />
            </View>
          )}

          {/* التأملات السابقة */}
          {otherNotes.length > 0 ? (
            <View>
              <View className="flex-row items-center justify-between mb-3.5 px-5">
                <View className="flex-row items-center gap-2">
                  <Text
                    size="small"
                    className="text-light-muted dark:text-dark-muted text-sm font-plex-semibold"
                  >
                    تأملات سابقة
                  </Text>
                  <View className="h-[1px] w-10 bg-light-border dark:bg-dark-border" />
                </View>

                <Text
                  size="caption"
                  className="text-light-muted dark:text-dark-muted text-xs font-plex-medium"
                >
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
                    style={{
                      width: responsive.scaled(140),
                      height: responsive.scaled(140),
                    }}
                    className="h-[140px] w-[140px]"
                  >
                    <GlassCard
                      radius={16}
                      className="h-full w-full items-center justify-center"
                    >
                      <Text
                        size="small"
                        className="text-brand-gold-deep dark:text-brand-gold text-sm font-plex-semibold"
                      >
                        عرض الكل
                      </Text>
                    </GlassCard>
                  </TouchableOpacity>
                }
              />
            </View>
          ) : (
            !heroNote && (
              <GlassCard
                radius={16}
                className="mx-4 mt-10 items-center p-6"
              >
                <Text
                  size="body"
                  className="text-light-text dark:text-dark-text font-plex-semibold text-base mb-1"
                >
                  لا توجد تأملات بعد
                </Text>
                <Text
                  size="small"
                  className="text-light-muted dark:text-dark-muted font-plex text-sm text-center"
                >
                  أضف أول تأمل أو فائدة لتبدأ سجل تدبرك.
                </Text>
              </GlassCard>
            )
          )}

          {/* التأملات المفضلة */}
          {favoriteNotes.length > 0 && (
            <View className="mt-7">
              <View className="mb-3.5 flex-row-reverse items-center justify-between px-5">
                <Text
                  size="caption"
                  className="text-light-muted dark:text-dark-muted text-xs font-plex-medium"
                >
                  {favoriteNotes.length}
                </Text>

                <View className="flex-row items-center gap-2">
                  <Text
                    size="small"
                    className="text-light-muted dark:text-dark-muted text-sm font-plex-semibold"
                  >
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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
