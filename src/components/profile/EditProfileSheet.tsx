import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

import {
  Alert,
  Image,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";

import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";

import {
  Camera,
  Check,
  Trash2,
  UserRound,
  X,
} from "lucide-react-native";

import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";

import { useSettingsStore } from "../../store/useSettingsStore";

export interface EditProfileSheetRef {
  present: () => void;
  dismiss: () => void;
}

const PROFILE_DIRECTORY = "profile-images/";

const innerFieldGlass = (isDark: boolean) => ({
  backgroundColor: isDark
    ? "rgba(255, 255, 255, 0.06)"
    : "rgba(255, 255, 255, 0.45)",
  borderColor: isDark
    ? "rgba(255, 255, 255, 0.14)"
    : "rgba(255, 255, 255, 0.70)",
});

const EditProfileSheet = forwardRef<EditProfileSheetRef>((_, ref) => {
  const bottomSheetRef = useRef<BottomSheetModal>(null);

  const displayName = useSettingsStore((state) => state.displayName);
  const setDisplayName = useSettingsStore((state) => state.setDisplayName);

  const profileImageUri = useSettingsStore(
    (state) => state.profileImageUri,
  );
  const setProfileImageUri = useSettingsStore(
    (state) => state.setProfileImageUri,
  );

  const isDark = useColorScheme() === "dark";

  const [nameDraft, setNameDraft] = useState(displayName);
  const [imageDraft, setImageDraft] = useState<string | null>(
    profileImageUri,
  );
  const [isSaving, setIsSaving] = useState(false);

  // Translucent glass surface for the bottom sheet modal
  const sheetBackgroundColor = isDark
    ? "rgba(15, 27, 9, 0.90)"
    : "rgba(215, 225, 209, 0.92)";
  const sheetBorderColor = isDark
    ? "rgba(255, 255, 255, 0.14)"
    : "rgba(255, 255, 255, 0.65)";
  const themeTextColor = isDark ? "#F5F8F4" : "#12230B";
  const themeMutedColor = isDark ? "#B8C6B3" : "#3A4F31";

  useImperativeHandle(
    ref,
    () => ({
      present: () => {
        setNameDraft(displayName);
        setImageDraft(profileImageUri);
        bottomSheetRef.current?.present();
      },
      dismiss: () => bottomSheetRef.current?.dismiss(),
    }),
    [displayName, profileImageUri],
  );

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
    [],
  );

  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "إذن الوصول مطلوب",
          "اسمح للتطبيق بالوصول إلى الصور لاختيار صورة شخصية.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (!result.canceled && result.assets.length > 0) {
        setImageDraft(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Unable to select profile image.", error);
      Alert.alert("تعذر اختيار الصورة", "حاول مرة أخرى.");
    }
  };

  const saveImagePermanently = async (uri: string): Promise<string> => {
    const documentDirectory = FileSystem.documentDirectory;

    if (!documentDirectory) {
      throw new Error("App document directory is unavailable.");
    }

    const directory = `${documentDirectory}${PROFILE_DIRECTORY}`;

    await FileSystem.makeDirectoryAsync(directory, {
      intermediates: true,
    });

    const extension = uri.split(".").pop()?.split("?")[0] || "jpg";
    const destination = `${directory}profile-${Date.now()}.${extension}`;

    await FileSystem.copyAsync({
      from: uri,
      to: destination,
    });

    return destination;
  };

  const deleteOldManagedImage = async (uri: string | null) => {
    if (!uri) return;

    const documentDirectory = FileSystem.documentDirectory;
    if (!documentDirectory) return;

    const directory = `${documentDirectory}${PROFILE_DIRECTORY}`;

    // Never delete files outside the app's profile image directory.
    if (!uri.startsWith(directory)) return;

    try {
      await FileSystem.deleteAsync(uri, { idempotent: true });
    } catch (error) {
      console.warn("Unable to delete old profile image.", error);
    }
  };

  const handleSave = async () => {
    const nextName = nameDraft.trim();

    if (!nextName) {
      Alert.alert("اسم غير صالح", "اكتب اسماً قبل الحفظ.");
      return;
    }

    if (isSaving) return;

    setIsSaving(true);

    try {
      let finalImageUri = imageDraft;

      const imageChanged = imageDraft !== profileImageUri;

      if (
        imageChanged &&
        imageDraft &&
        !imageDraft.startsWith(
          FileSystem.documentDirectory ?? "__invalid__",
        )
      ) {
        finalImageUri = await saveImagePermanently(imageDraft);
      }

      setDisplayName(nextName);

      if (imageChanged) {
        setProfileImageUri(finalImageUri);

        await deleteOldManagedImage(profileImageUri);
      }

      bottomSheetRef.current?.dismiss();
    } catch (error) {
      console.error("Unable to save profile.", error);
      Alert.alert(
        "تعذر حفظ التغييرات",
        "حدث خطأ أثناء حفظ الصورة الشخصية. حاول مرة أخرى.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      index={0}
      snapPoints={["65%"]}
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
        <View className="mt-2 mb-6 flex-row items-center justify-between">
          <Text className="text-[21px] font-bold text-light-text dark:text-dark-text">
            تعديل الملف الشخصي
          </Text>

          <TouchableOpacity
            onPress={() => bottomSheetRef.current?.dismiss()}
            style={innerFieldGlass(isDark)}
            className="h-[38px] w-[38px] items-center justify-center rounded-xl border"
          >
            <X size={20} color={themeTextColor} />
          </TouchableOpacity>
        </View>

        {/* Profile Image */}
        <View className="mb-7 items-center">
          <View className="relative">
            <View
              style={innerFieldGlass(isDark)}
              className="h-[112px] w-[112px] items-center justify-center overflow-hidden rounded-full border-2"
            >
              {imageDraft ? (
                <Image
                  source={{ uri: imageDraft }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              ) : (
                <UserRound
                  size={48}
                  color={isDark ? "#E6C27A" : "#7C5618"}
                />
              )}
            </View>

            <TouchableOpacity
              onPress={pickImage}
              activeOpacity={0.8}
              className="absolute bottom-0 right-0 h-10 w-10 items-center justify-center rounded-full border-2 border-light-bg bg-brand-gold-deep dark:border-dark-bg dark:bg-brand-gold"
            >
              <Camera
                size={18}
                color={isDark ? "#12220D" : "#F5F8F4"}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={pickImage} className="mt-3">
            <Text className="text-sm font-semibold text-light-accent dark:text-brand-gold">
              تغيير الصورة الشخصية
            </Text>
          </TouchableOpacity>

          {imageDraft && (
            <TouchableOpacity
              onPress={() => setImageDraft(null)}
              className="mt-3 flex-row items-center gap-1.5"
            >
              <Trash2 size={14} color="#C65B50" />
              <Text className="text-xs text-red-500">
                إزالة الصورة
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Display Name */}
        <View className="mb-6">
          <Text className="mb-2 text-sm font-semibold text-light-text dark:text-dark-text">
            الاسم
          </Text>

          <BottomSheetTextInput
            value={nameDraft}
            onChangeText={setNameDraft}
            placeholder="اكتب اسمك"
            placeholderTextColor={themeMutedColor}
            maxLength={32}
            returnKeyType="done"
            style={[
              innerFieldGlass(isDark),
              {
                color: themeTextColor,
                textAlign: "right",
              },
            ]}
            className="rounded-xl border px-4 py-3 text-sm"
          />

          <Text className="mt-2 text-[11px] text-light-muted dark:text-dark-muted">
            يمكنك استخدام اسم مستعار أو اسمك الحقيقي.
          </Text>
        </View>

        {/* Save */}
        <TouchableOpacity
          onPress={handleSave}
          disabled={isSaving}
          activeOpacity={0.8}
          className={`min-h-[50px] flex-row items-center justify-center gap-2 rounded-xl bg-brand-gold-deep dark:bg-brand-gold ${
            isSaving ? "opacity-60" : ""
          }`}
        >
          <Check
            size={19}
            color={isDark ? "#12220D" : "#F5F8F4"}
          />
          <Text className="text-sm font-bold text-[#F5F8F4] dark:text-[#12220D]">
            {isSaving ? "جارٍ الحفظ..." : "حفظ التغييرات"}
          </Text>
        </TouchableOpacity>
      </View>
    </BottomSheetModal>
  );
});

EditProfileSheet.displayName = "EditProfileSheet";

export default EditProfileSheet;