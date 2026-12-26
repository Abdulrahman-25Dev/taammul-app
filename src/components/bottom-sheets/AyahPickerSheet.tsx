import React, {
  forwardRef,
  useCallback,
  useEffect,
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
  type BottomSheetFlatListMethods,
} from "@gorhom/bottom-sheet";

import { Search, X } from "lucide-react-native";

import {
  getSurahByNumber,
  type AyahItem,
} from "../../services/quranService";

interface AyahPickerSheetProps {
  surahNumber: number | null;
  selectedAyahNumber?: number | null;
  onSelect: (ayah: AyahItem) => void;
}

export interface AyahPickerSheetRef {
  present: () => void;
  dismiss: () => void;
}

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const EMPTY_AYAHS: AyahItem[] = [];

const innerFieldGlass = (isDark: boolean) => ({
  backgroundColor: isDark
    ? "rgba(255, 255, 255, 0.06)"
    : "rgba(255, 255, 255, 0.45)",
  borderColor: isDark
    ? "rgba(255, 255, 255, 0.14)"
    : "rgba(255, 255, 255, 0.70)",
});

function normalizeDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (digit) =>
      String(ARABIC_DIGITS.indexOf(digit))
    )
    .replace(/[۰-۹]/g, (digit) =>
      String(PERSIAN_DIGITS.indexOf(digit))
    );
}

function normalizeSearch(value: string): string {
  return normalizeDigits(
    value
      .replace(/[أإآٱ]/g, "ا")
      .replace(/[ىئ]/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
  )
    .trim()
    .toLowerCase();
}

function parseAyahNumber(value: string): number | null {
  const normalized = normalizeDigits(value).trim();

  if (!normalized || !/^\d+$/.test(normalized)) {
    return null;
  }

  const parsed = Number(normalized);
  return Number.isInteger(parsed) ? parsed : null;
}

const AyahPickerSheet = forwardRef<
  AyahPickerSheetRef,
  AyahPickerSheetProps
>(({ surahNumber, selectedAyahNumber, onSelect }, ref) => {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const listRef = useRef<BottomSheetFlatListMethods>(null);
  const pendingScrollIndexRef = useRef<number | null>(null);

  const [search, setSearch] = useState("");
  const [ayahJumpInput, setAyahJumpInput] = useState("");
  const [jumpError, setJumpError] = useState<string | null>(null);

  const isDark = useColorScheme() === "dark";

  // Translucent glass surface for the bottom sheet modal
  const sheetBackgroundColor = isDark
    ? "rgba(15, 27, 9, 0.90)"
    : "rgba(215, 225, 209, 0.92)";
  const sheetBorderColor = isDark
    ? "rgba(255, 255, 255, 0.14)"
    : "rgba(255, 255, 255, 0.65)";
  const themeTextColor = isDark ? "#F5F8F4" : "#12230B";
  const themeMutedColor = isDark ? "#B8C6B3" : "#3A4F31";

  const snapPoints = useMemo(() => ["75%", "90%"], []);

  const surah = useMemo(
    () =>
      surahNumber === null
        ? undefined
        : getSurahByNumber(surahNumber),
    [surahNumber]
  );

  const ayahs = surah?.ayahs ?? EMPTY_AYAHS;

  const filteredAyahs = useMemo(() => {
    if (!surah) return EMPTY_AYAHS;

    const query = normalizeSearch(search);

    if (!query) return ayahs;

    return ayahs.filter((ayah) => {
      const text = normalizeSearch(ayah.text);

      return (
        text.includes(query) ||
        String(ayah.ayahNumber).includes(query)
      );
    });
  }, [ayahs, search, surah]);

  useImperativeHandle(ref, () => ({
    present: () => {
      setSearch("");
      setAyahJumpInput("");
      setJumpError(null);
      pendingScrollIndexRef.current = null;
      bottomSheetRef.current?.present();
    },
    dismiss: () => {
      bottomSheetRef.current?.dismiss();
    },
  }));

  useEffect(() => {
    const pendingIndex = pendingScrollIndexRef.current;

    if (pendingIndex === null) return;

    pendingScrollIndexRef.current = null;

    if (
      pendingIndex < 0 ||
      pendingIndex >= filteredAyahs.length
    ) {
      return;
    }

    requestAnimationFrame(() => {
      listRef.current?.scrollToIndex({
        index: pendingIndex,
        animated: true,
        viewPosition: 0.5,
      });
    });
  }, [filteredAyahs]);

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
    (ayah: AyahItem) => {
      onSelect(ayah);
      bottomSheetRef.current?.dismiss();
    },
    [onSelect]
  );

  const handleJumpInputChange = useCallback((value: string) => {
    setAyahJumpInput(value);
    setJumpError(null);
  }, []);

  const handleJumpToAyah = useCallback(() => {
    if (!surah) {
      setJumpError("لم يتم تحديد سورة صالحة.");
      return;
    }

    const parsed = parseAyahNumber(ayahJumpInput);

    if (
      parsed === null ||
      parsed < 1 ||
      parsed > surah.ayahCount
    ) {
      setJumpError(
        `أدخل رقم آية بين 1 و ${surah.ayahCount}.`
      );
      return;
    }

    const fullIndex = surah.ayahs.findIndex(
      (ayah) => ayah.ayahNumber === parsed
    );

    if (fullIndex === -1) {
      setJumpError("لم يتم العثور على هذه الآية.");
      return;
    }

    setJumpError(null);

    const visibleIndex = filteredAyahs.findIndex(
      (ayah) => ayah.ayahNumber === parsed
    );

    if (visibleIndex >= 0) {
      listRef.current?.scrollToIndex({
        index: visibleIndex,
        animated: true,
        viewPosition: 0.5,
      });
      return;
    }

    pendingScrollIndexRef.current = fullIndex;
    setSearch("");
  }, [ayahJumpInput, filteredAyahs, surah]);

  const handleScrollToIndexFailed = useCallback(
    (info: {
      index: number;
      highestMeasuredFrameIndex: number;
      averageItemLength: number;
    }) => {
      if (filteredAyahs.length === 0) return;

      const safeIndex = Math.min(
        Math.max(info.index, 0),
        filteredAyahs.length - 1
      );
      const offset = Math.max(
        0,
        info.averageItemLength * safeIndex
      );

      listRef.current?.scrollToOffset({
        offset,
        animated: false,
      });

      setTimeout(() => {
        listRef.current?.scrollToIndex({
          index: safeIndex,
          animated: true,
          viewPosition: 0.5,
        });
      }, 120);
    },
    [filteredAyahs.length]
  );

  const keyExtractor = useCallback(
    (item: AyahItem) => String(item.ayahNumber),
    []
  );

  const renderItem = useCallback(
    ({ item }: { item: AyahItem }) => {
      const isSelected =
        selectedAyahNumber === item.ayahNumber;

      return (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => handleSelect(item)}
          className={`min-h-[68px] flex-row-reverse items-start border-b border-white/10 py-3 px-2 rounded-xl ${
            isSelected
              ? "bg-brand-gold-deep/15 dark:bg-brand-gold/15"
              : ""
          }`}
        >
          <View
            style={!isSelected ? innerFieldGlass(isDark) : undefined}
            className={`h-[38px] w-[38px] items-center justify-center rounded-xl ${
              isSelected
                ? "bg-brand-gold-deep dark:bg-brand-gold"
                : "border"
            }`}
          >
            <Text
              className={`text-[13px] font-bold ${
                isSelected
                  ? "text-dark-text dark:text-light-text"
                  : "text-light-muted dark:text-dark-muted"
              }`}
            >
              {item.ayahNumber}
            </Text>
          </View>

          <View className="mr-3 flex-1 items-start">
            <Text
              className={`w-full text-left font-quran text-base leading-8 ${
                isSelected
                  ? "text-brand-gold-deep dark:text-brand-gold"
                  : "text-light-text dark:text-dark-text"
              }`}
            >
              {item.text}
            </Text>
          </View>
        </TouchableOpacity>
      );
    },
    [handleSelect, isDark, selectedAyahNumber]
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
        borderWidth: 1,
        borderColor: sheetBorderColor,
        borderBottomWidth: 0,
      }}
      handleIndicatorStyle={{
        backgroundColor: isDark
          ? "rgba(255, 255, 255, 0.35)"
          : "rgba(18, 35, 11, 0.25)",
        width: 42,
      }}
    >
      <View className="flex-1 px-5">
        {/* Header */}
        <View className="mt-2 mb-[22px] flex-row items-center justify-between">
          <View className="mr-3 flex-1 items-start">
            <Text
              numberOfLines={1}
              className="text-[21px] font-bold text-right text-light-text dark:text-dark-text"
            >
              {surah?.surahName ?? "السورة غير متاحة"}
            </Text>
            <Text className="mt-1 text-[11px] text-light-muted dark:text-dark-muted">
              {surah
                ? `${surah.ayahCount} آية`
                : "لم يتم تحديد سورة صالحة"}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => bottomSheetRef.current?.dismiss()}
            style={innerFieldGlass(isDark)}
            className="h-[38px] w-[38px] items-center justify-center rounded-xl border"
          >
            <X size={20} color={themeTextColor} />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View
          style={innerFieldGlass(isDark)}
          className="h-[50px] flex-row items-center gap-2.5 rounded-[14px] border px-3.5"
        >
          <Search size={19} color={themeMutedColor} />

          <BottomSheetTextInput
            value={search}
            onChangeText={setSearch}
            editable={Boolean(surah)}
            placeholder="ابحث في نص الآيات..."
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

        {/* Quick navigation */}
        <View className="mt-3">
          <Text className="mb-1.5 text-xs text-light-muted dark:text-dark-muted">
            الانتقال إلى آية
          </Text>
          <View className="flex-row items-center gap-2.5">
            <View
              style={innerFieldGlass(isDark)}
              className="h-[44px] flex-1 flex-row items-center rounded-xl border px-3"
            >
              <BottomSheetTextInput
                value={ayahJumpInput}
                onChangeText={handleJumpInputChange}
                editable={Boolean(surah)}
                placeholder="رقم الآية"
                placeholderTextColor={themeMutedColor}
                keyboardType="number-pad"
                returnKeyType="go"
                onSubmitEditing={handleJumpToAyah}
                className="flex-1 text-sm py-0"
                style={{
                  color: themeTextColor,
                  textAlign: "right",
                }}
              />
            </View>

            <TouchableOpacity
              onPress={handleJumpToAyah}
              disabled={!surah}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="الانتقال إلى رقم الآية"
              className={`h-[44px] items-center justify-center rounded-xl bg-brand-gold-deep px-4 dark:bg-brand-gold ${
                surah ? "" : "opacity-50"
              }`}
            >
              <Text className="text-sm font-bold text-dark-text dark:text-light-text">
                انتقال
              </Text>
            </TouchableOpacity>
          </View>

          {jumpError ? (
            <Text className="mt-1.5 text-[11px] text-light-muted dark:text-dark-muted">
              {jumpError}
            </Text>
          ) : null}
        </View>

        {/* Results count */}
        <Text className="mt-4 mb-2 text-md text-light-muted dark:text-dark-muted">
          {filteredAyahs.length} آية
        </Text>

        {/* Ayah list */}
        <BottomSheetFlatList
          ref={listRef}
          data={filteredAyahs}
          extraData={selectedAyahNumber}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          initialNumToRender={12}
          maxToRenderPerBatch={12}
          windowSize={7}
          onScrollToIndexFailed={handleScrollToIndexFailed}
          contentContainerStyle={{ paddingBottom: 35 }}
          ListEmptyComponent={
            <View className="items-center py-12">
              <Text className="text-sm text-light-muted dark:text-dark-muted">
                {surah
                  ? "لم يتم العثور على آية مطابقة"
                  : "لم يتم العثور على السورة المطلوبة"}
              </Text>
            </View>
          }
        />
      </View>
    </BottomSheetModal>
  );
});

AyahPickerSheet.displayName = "AyahPickerSheet";

export default AyahPickerSheet;