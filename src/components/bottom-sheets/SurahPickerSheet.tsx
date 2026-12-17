
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  useColorScheme,
} from "react-native";

import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetFlatList,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";

import { Search, X } from "lucide-react-native";

import {
  getAllSurahs,
  type SurahItem,
} from "../../services/quranService";

type SurahOption = Pick<
  SurahItem,
  "surahNumber" | "surahName" | "ayahCount"
>;

interface SurahPickerSheetProps {
  onSelect: (surah: SurahOption) => void;
  selectedSurahNumber?: number | null;
}

export interface SurahPickerSheetRef {
  present: () => void;
  dismiss: () => void;
}

function normalizeSearch(value: string): string {
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

  return value
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[٠-٩]/g, (digit) =>
      String(arabicDigits.indexOf(digit))
    )
    .replace(/[۰-۹]/g, (digit) =>
      String(persianDigits.indexOf(digit))
    )
    .trim()
    .toLowerCase();
}

const SURAHS = getAllSurahs();

const SurahPickerSheet = forwardRef<
  SurahPickerSheetRef,
  SurahPickerSheetProps
>(({ onSelect, selectedSurahNumber }, ref) => {
  const bottomSheetRef = useRef<BottomSheetModal>(null);

  const [search, setSearch] = useState("");

  const isDark = useColorScheme() === "dark";

  // Native props that cannot consume NativeWind classes still need the exact
  // Tailwind theme values (dark-* / light-* tokens from tailwind.config.js).
  const sheetBackgroundColor = isDark ? "#0F1B09" : "#D7E1D1";
  const themeTextColor = isDark ? "#F5F8F4" : "#12230B";
  const themeMutedColor = isDark ? "#B8C6B3" : "#3A4F31";

  const snapPoints = useMemo(() => ["75%", "90%"], []);

  useImperativeHandle(ref, () => ({
    present: () => {
      setSearch("");
      bottomSheetRef.current?.present();
    },
    dismiss: () => {
      bottomSheetRef.current?.dismiss();
    },
  }));

  const filteredSurahs = useMemo(() => {
    const query = normalizeSearch(search);

    if (!query) return SURAHS;

    return SURAHS.filter((surah) => {
      const name = normalizeSearch(surah.surahName);
      const number = String(surah.surahNumber);

      return name.includes(query) || number.includes(query);
    });
  }, [search]);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.55}
        pressBehavior="close"
      />
    ),
    []
  );

  const handleSelect = useCallback(
    (surah: SurahOption) => {
      onSelect(surah);
      bottomSheetRef.current?.dismiss();
    },
    [onSelect]
  );

  const renderItem = useCallback(
    ({ item }: { item: SurahOption }) => {
      const isSelected =
        selectedSurahNumber === item.surahNumber;

      return (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => handleSelect(item)}
          className="min-h-[68px] flex-row-reverse items-center border-b border-light-border py-2.5 px-1 dark:border-dark-border"
        >
          <View
            className={`h-[38px] w-[38px] items-center justify-center rounded-xl ${
              isSelected
                ? "bg-brand-gold-deep dark:bg-brand-gold"
                : "bg-light-surface dark:bg-dark-surface"
            }`}
          >
            <Text
              className={`text-[13px] font-bold ${
                isSelected
                  ? "text-dark-text dark:text-light-text"
                  : "text-light-muted dark:text-dark-muted"
              }`}
            >
              {item.surahNumber}
            </Text>
          </View>

          <View className="mr-3 flex-1 items-start">
            <Text
              className={`text-base font-semibold ${
                isSelected
                  ? "text-brand-gold-deep dark:text-brand-gold"
                  : "text-light-text dark:text-dark-text"
              }`}
            >
              {item.surahName}
            </Text>

            <Text className="mt-1 text-[11px] text-light-muted dark:text-dark-muted">
              {item.ayahCount} آية
            </Text>
          </View>
        </TouchableOpacity>
      );
    },
    [handleSelect, selectedSurahNumber]
  );

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      index={0}
      snapPoints={snapPoints}
      backdropComponent={renderBackdrop}
      enablePanDownToClose
      enableDynamicSizing={false}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      backgroundStyle={{
        backgroundColor: sheetBackgroundColor,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
      }}
      handleIndicatorStyle={{
        backgroundColor: themeMutedColor,
        width: 42,
      }}
    >
      <View className="flex-1 px-5">
        {/* Header */}
        <View className="mt-2 mb-[22px] flex-row items-center justify-between">
          <View>
            <Text className="text-[21px] font-bold text-right text-light-text dark:text-dark-text">
              اختر السورة
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => bottomSheetRef.current?.dismiss()}
            className="h-[38px] w-[38px] items-center justify-center rounded-xl bg-light-surface dark:bg-dark-surface"
          >
            <X size={20} color={themeTextColor} />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View className="h-[50px] flex-row items-center gap-2.5 rounded-[14px] border border-light-border bg-light-surface px-3.5 dark:border-dark-border dark:bg-dark-surface">
          <Search size={19} color={themeMutedColor} />

          <BottomSheetTextInput
            value={search}
            onChangeText={setSearch}
            placeholder="ابحث عن سورة أو رقمها..."
            placeholderTextColor={themeMutedColor}
            className="flex-1 text-sm py-0"
            style={{
              color: themeTextColor,
              textAlign: "right",
            }}
            returnKeyType="search"
          />

          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <X size={17} color={themeMutedColor} />
            </TouchableOpacity>
          )}
        </View>

        {/* Results count */}
        <Text className="mt-[17px] mb-2 text-md text-light-muted dark:text-dark-muted">
          {filteredSurahs.length} سورة
        </Text>

        {/* Surah list */}
        <BottomSheetFlatList
          data={filteredSurahs}
          keyExtractor={(item: SurahOption) =>
            String(item.surahNumber)
          }
          renderItem={renderItem}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 35 }}
          ListEmptyComponent={
            <View className="items-center py-12">
              <Text className="text-sm text-light-muted dark:text-dark-muted">
                لم يتم العثور على سورة بهذا الاسم
              </Text>
            </View>
          }
        />
      </View>
    </BottomSheetModal>
  );
});

SurahPickerSheet.displayName = "SurahPickerSheet";

export default SurahPickerSheet;
