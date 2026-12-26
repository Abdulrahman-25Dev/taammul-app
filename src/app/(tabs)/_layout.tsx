import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Tabs } from "expo-router";
import {
  Platform,
  StyleSheet,
  View,
  TouchableOpacity,
  useColorScheme,
} from "react-native";
import { Search, Library, Plus } from "lucide-react-native";
import { useResponsive } from "../../constants/responsive";

const TAB_BAR_RADIUS = 30;

/** Frosted glass background for the floating bottom tab bar. */
function TabBarGlass({ isDark }: { isDark: boolean }) {
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          borderRadius: TAB_BAR_RADIUS,
          overflow: "hidden",
          backgroundColor:
            Platform.OS === "ios"
              ? "transparent"
              : isDark
                ? "rgba(22, 42, 24, 0.72)"
                : "rgba(255, 255, 255, 0.68)",
          borderWidth: 1,
          borderColor: isDark
            ? "rgba(255, 255, 255, 0.14)"
            : "rgba(255, 255, 255, 0.60)",
          borderTopColor: isDark
            ? "rgba(255, 255, 255, 0.28)"
            : "rgba(255, 255, 255, 0.90)",
        },
      ]}
    >
      {Platform.OS === "ios" && (
        <BlurView
          tint={isDark ? "dark" : "light"}
          intensity={35}
          style={StyleSheet.absoluteFill}
        />
      )}
    </View>
  );
}

export default function TabsLayout() {
  const responsive = useResponsive();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const activeColor = isDark ? "#F8D299" : "#9C6D24";
  const inactiveColor = isDark ? "#B8C6B3" : "#4E5C48";

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: inactiveColor,
        tabBarLabelStyle: {
          fontFamily: "IBMPlexSansArabic-Medium",
          fontSize: responsive.scaled(11),
          marginTop: 3,
        },
        // Floating frosted glass capsule
        tabBarBackground: () => <TabBarGlass isDark={isDark} />,
        tabBarStyle: {
          position: "absolute",
          bottom: 20,
          left: 20,
          right: 20,
          height: responsive.scaled(76),
          borderRadius: TAB_BAR_RADIUS,
          backgroundColor: "transparent",
          borderTopWidth: 0,
          borderWidth: 0,
          paddingTop: 8,
          paddingBottom: 8,
          elevation: 15,
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: isDark ? 0.4 : 0.15,
          shadowRadius: 20,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "تأملاتي",
          tabBarIcon: ({ color, focused }) => (
            <View
              style={{
                width: responsive.scaled(48),
                height: responsive.scaled(30),
                borderRadius: responsive.scaled(16),
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: focused
                  ? isDark
                    ? "rgba(255, 255, 255, 0.10)"
                    : "rgba(255, 255, 255, 0.60)"
                  : "transparent",
              }}
            >
              <Library
                color={color}
                size={responsive.scaled(21)}
                strokeWidth={focused ? 2.4 : 2}
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="Add"
        options={{
          title: "",
          tabBarStyle: { display: "none" },
          tabBarButton: (props) => (
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={props.onPress}
              accessibilityRole="button"
              accessibilityLabel="إضافة تأمل"
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                overflow: "visible",
              }}
            >
              <LinearGradient
                colors={["#F8D299", "#E7B973"]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={{
                  width: responsive.scaled(58),
                  height: responsive.scaled(58),
                  borderRadius: responsive.scaled(29),
                  marginTop: -responsive.scaled(25),
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 1,
                  borderColor: "rgba(255, 255, 255, 0.45)",
                  elevation: 12,
                  shadowColor: "#E7B973",
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.45,
                  shadowRadius: 16,
                }}
              >
                <Plus
                  color="#1B2E10"
                  size={responsive.scaled(30)}
                  strokeWidth={2.6}
                />
              </LinearGradient>
            </TouchableOpacity>
          ),
        }}
      />

      <Tabs.Screen
        name="Search"
        options={{
          title: "البحث",
          tabBarIcon: ({ color, focused }) => (
            <View
              style={{
                width: responsive.scaled(48),
                height: responsive.scaled(30),
                borderRadius: responsive.scaled(16),
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: focused
                  ? isDark
                    ? "rgba(255, 255, 255, 0.10)"
                    : "rgba(255, 255, 255, 0.60)"
                  : "transparent",
              }}
            >
              <Search
                color={color}
                size={responsive.scaled(21)}
                strokeWidth={focused ? 2.4 : 2}
              />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
