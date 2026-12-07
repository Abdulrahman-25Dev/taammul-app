import { useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { User, Plus, Search, Library } from "lucide-react-native";
import { HeroCard } from "../components/HeroCard";
import { NoteCard } from "../components/NoteCard";
import { useNotesStore } from "../store/useNotesStore";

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
        <Text className="text-brand-gold text-3xl font-bold tracking-tight">
          تأمل
        </Text>

        <TouchableOpacity
          activeOpacity={0.8}
          className="w-10 h-10 rounded-full bg-dark-surface border border-dark-border items-center justify-center"
        >
          <User color="#FAF7FC" size={20} />
        </TouchableOpacity>
      </View>

      {/* المحتوى القابل للتمرير */}
      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 110 }}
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
          <Text className="text-dark-text text-lg font-bold">
            تأملاتي المحفوظة
          </Text>
          {otherNotes.length > 0 && (
            <Text className="text-dark-muted text-xs">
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
              <Text className="text-dark-text font-semibold text-base mb-1">
                لا توجد تأملات بعد
              </Text>
              <Text className="text-dark-muted text-sm text-center">
                اضغط على زر الإضافة بالأسفل لتدوين أول فائدة أو تدبر.
              </Text>
            </View>
          )
        )}
      </ScrollView>

      {/* شريط التنقل السفلي */}
      <SafeAreaView
        edges={["bottom"]}
        className="bg-dark-surface/95 border-t border-dark-border"
      >
        <View className="flex-row items-center justify-around px-6 pt-2 pb-3">
          {/* البحث */}
          <TouchableOpacity
            activeOpacity={0.75}
            className="items-center justify-center py-1 min-w-[64px]"
          >
            <Search color="#D8C7E2" size={22} />
            <Text className="text-dark-muted text-xs mt-1">البحث</Text>
          </TouchableOpacity>

          {/* زر إضافة تأمل جديد */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={{ elevation: 6 }}
            className="w-14 h-14 -mt-7 rounded-full bg-brand-amber border-2 border-dark-bg items-center justify-center"
          >
            <Plus color="#240134" size={26} strokeWidth={2.5} />
          </TouchableOpacity>

          {/* مكتبتي */}
          <TouchableOpacity
            activeOpacity={0.75}
            className="items-center justify-center py-1 min-w-[64px]"
          >
            <Library color="#F8D299" size={22} />
            <Text className="text-brand-gold text-xs font-medium mt-1">
              مكتبتي
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaView>
  );
}