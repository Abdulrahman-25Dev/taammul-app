import { useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { User } from "lucide-react-native";
import { HeroCard } from "../../components/HeroCard";
import { NoteCard } from "../../components/NoteCard";
import { useNotesStore } from "../../store/useNotesStore";

export default function Index() {
  const notes = useNotesStore((state) => state.notes);
  const loadNotes = useNotesStore((state) => state.loadNotes);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const heroNote = notes[0];
  const otherNotes = notes.slice(1);

  return (
    <SafeAreaView className="flex-1 bg-dark-bg" edges={["top"]}>
      {/* الهيدر: عنوان تأمل يمين وأيقونة الحساب يسار */}
      <View className="flex-row items-center justify-between px-5 pt-3 pb-4 border-b border-dark-border/60">
        <Text className="text-brand-gold text-3xl font-plex-bold tracking-tight">
          تأمل
        </Text>

        <TouchableOpacity
          activeOpacity={0.8}
          className="w-10 h-10 rounded-full bg-dark-surface border border-dark-border items-center justify-center"
        >
          <User color="#F5F8F4" size={20} />
        </TouchableOpacity>
      </View>

      {/* المحتوى القابل للتمرير */}
      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* البطاقة المميزة */}
        {heroNote && (
          <View className="mb-6">
            <HeroCard note={heroNote} />
          </View>
        )}

        {/* عنوان القسم */}
        <View className="flex-row items-center justify-between mb-3 px-1">
          <Text className="text-dark-text text-lg font-plex-bold">
            تأملاتي المحفوظة
          </Text>
          {otherNotes.length > 0 && (
            <Text className="text-dark-muted text-xs font-plex-medium">
              {otherNotes.length}
            </Text>
          )}
        </View>

        {/* قائمة التأملات */}
        {otherNotes.length > 0 ? (
          <View className="gap-3">
            {otherNotes.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </View>
        ) : (
          !heroNote && (
            <View className="mt-10 p-6 rounded-2xl bg-dark-surface border border-dark-border items-center">
              <Text className="text-dark-text font-plex-semibold text-base mb-1">
                لا توجد تأملات بعد
              </Text>
              <Text className="text-dark-muted font-plex text-sm text-center">
                أضف أول تأمل أو فائدة لتبدأ سجل تدبرك.
              </Text>
            </View>
          )
        )}
      </ScrollView>
    </SafeAreaView>
  );
}