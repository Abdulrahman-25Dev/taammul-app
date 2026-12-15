import { useCallback, useRef, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  View,
  type FlatListProps,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AmbientBackground } from "./AmbientBackground";
import { storage } from "../lib/db";
import { Feather, ShieldCheck } from "lucide-react-native";
import { ResponsiveText as Text } from "./ResponsiveText";
import { useResponsive } from "../constants/responsive";

const ONBOARDING_KEY = "@taammul:has_seen_onboarding";
const AUTH_MODE_KEY = "@taammul:auth_mode";
const splashIcon = require("../../assets/images/SplashIcon.png");
const viewabilityConfig = { itemVisiblePercentThreshold: 60 };

const slides = [
  {
    id: "welcome",
    title: "مساحتك الهادئة لتدبّر الآيات",
    description:
      "مرحباً بك في تأمل.. واحة هادئة لقراءة كتاب الله وتأمّله بعيداً عن الضوضاء بواجهة مريحة للعين تمنحك صفاء الذهن.",
    icon: "logo",
  },
  {
    id: "notes",
    title: "دوّن خواطرك وارجع لها وقت ما تشاء",
    description:
      "اربط تأملاتك بالآيات والسور، واحفظ خواطرك في مكان آمن يسهل عليك الرجوع إليه ومراجعتها في أي وقت.",
    icon: "feather",
  },
  {
    id: "privacy",
    title: "خصوصيتك أولاً.. ابدأ فوراً",
    description:
      "تأملاتك وخواطرك محفوظة لك وحدك بشكل آمن وخاص. يمكنك البدء كضيف مباشرة أو إنشاء حساب للمزامنة.",
    icon: "shield",
  },
] as const;

type OnboardingSlide = (typeof slides)[number];

type OnboardingProps = {
  onComplete: (destination: "login" | "guest") => void;
};

export function Onboarding({ onComplete }: OnboardingProps) {
  const responsive = useResponsive();
  const { width } = responsive;
  const slideWidth = width - 48;
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const onViewableItemsChanged = useCallback<
    NonNullable<FlatListProps<OnboardingSlide>["onViewableItemsChanged"]>
  >(
    ({ viewableItems }) => {
      const visibleIndex = viewableItems.find((item) => item.isViewable)?.index;
      if (visibleIndex != null) {
        setActiveIndex(visibleIndex);
      }
    },
    [],
  );

  const completeOnboarding = (destination: "login" | "guest") => {
    storage.set(ONBOARDING_KEY, "true");
    if (destination === "guest") {
      storage.set(AUTH_MODE_KEY, "guest");
    }
    onComplete(destination);
  };

  const advance = () => {
    if (activeIndex === slides.length - 1) {
      completeOnboarding("login");
      return;
    }
    listRef.current?.scrollToIndex({
      index: activeIndex + 1,
      animated: true,
    });
  };

  const renderSlide = ({ item }: { item: OnboardingSlide }) => (
    <View
      style={{ width: slideWidth }}
      className="flex-1 items-center justify-center px-8"
    >
      <View
        style={{
          width: responsive.scaled(190),
          height: responsive.scaled(190),
          marginBottom: responsive.scaled(36),
        }}
        className="mb-9 h-[190px] w-[190px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#F8D299]/45 bg-[#F8D299]/[0.06]"
      >
        {item.icon === "logo" ? (
          <Image
            source={splashIcon}
            resizeMode="contain"
            style={{
              width: responsive.scaled(234),
              height: responsive.scaled(234),
            }}
            className="h-[234px] w-[234px]"
          />
        ) : item.icon === "feather" ? (
          <>
            <Feather size={responsive.scaled(96)} color="#F8D299"
            />
            <View className="absolute right-10 top-10 h-1.5 w-1.5 rounded-full bg-[#F8D299]" />
            <View className="absolute left-9 top-16 h-1 w-1 rounded-full bg-[#E7B973]" />
            <View className="absolute bottom-10 right-14 h-1 w-1 rounded-full bg-[#E7B973]" />
          </>
        ) : (
          <ShieldCheck size={responsive.scaled(96)} color="#F8D299"
          />
        )}
      </View>

      <Text size="title" lineHeight={40} className="mb-4 text-center font-plex-bold text-2xl leading-10 text-light-accent dark:text-[#F8D299]">
        {item.title}
      </Text>
      <Text
        size="body"
        lineHeight={32}
        style={{ maxWidth: responsive.scaled(420) }}
        className="max-w-[420px] text-center font-plex text-base leading-8 text-light-muted dark:text-dark-muted"
      >
        {item.description}
      </Text>
    </View>
  );

  return (
    <View className="flex-1">
      <AmbientBackground />
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <View className="flex-1 px-6 pb-5">
          <View className="min-h-12 flex-row items-center justify-between">
            {activeIndex < slides.length - 1 ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => completeOnboarding("guest")}
                className="min-h-11 justify-center px-2"
              >
                <Text size="small" className="font-plex-medium text-sm text-light-muted dark:text-dark-muted">
                  تخطي
                </Text>
              </Pressable>
            ) : (
              <View className="w-12" />
            )}

            <View className="ml-5 flex-1 gap-2">
              <View className="flex-row gap-2">
                {[...slides.entries()].reverse().map(([index, slide]) => (
                  <View
                    key={slide.id}
                    className={`h-1 flex-1 rounded-full ${
                      index <= activeIndex
                        ? "bg-[#F8D299]"
                        : "bg-light-border/50 dark:bg-white/15"
                    }`}
                  />
                ))}
              </View>
            </View>
          </View>

          <FlatList
            ref={listRef}
            data={slides}
            renderItem={renderSlide}
            keyExtractor={(item) => item.id}
            horizontal
            pagingEnabled
            scrollEnabled={false}
            showsHorizontalScrollIndicator={false}
            inverted
            getItemLayout={(_, index) => ({
              length: slideWidth,
              offset: slideWidth * index,
              index,
            })}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={viewabilityConfig}
            className="flex-1"
          />

          <View className="items-center pt-2">
            <View className="mb-6 flex-row items-center gap-2">
              {[...slides.entries()].reverse().map(([index, slide]) => (
                <View
                  key={slide.id}
                  className={`h-2 rounded-full ${
                    index === activeIndex
                      ? "w-6 bg-[#F8D299]"
                      : "w-2 bg-light-border/60 dark:bg-white/25"
                  }`}
                />
              ))}
            </View>

            <View className="w-full flex-row gap-3">
              <Pressable
                accessibilityRole="button"
                onPress={advance}
                className="min-h-14 flex-1 items-center justify-center rounded-2xl bg-[#F8D299] px-6"
              >
                <Text size="body" className="font-plex-bold text-base text-[#12230B]">
                  {activeIndex === slides.length - 1 ? "ابدأ رحلتك" : "التالي"}
                </Text>
              </Pressable>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => completeOnboarding("guest")}
              className="mt-2 min-h-12 items-center justify-center px-5"
            >
              <Text size="small" className="font-plex-medium text-sm text-light-muted dark:text-dark-muted">
                ابدأ كضيف مباشرة
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}