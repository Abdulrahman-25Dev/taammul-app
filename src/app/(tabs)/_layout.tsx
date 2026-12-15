import { Tabs } from "expo-router";
import { View, TouchableOpacity, useColorScheme } from "react-native";
import { Search, Library, Plus } from "lucide-react-native";
import { useResponsive } from "../../constants/responsive";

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
        // هنا السر: نخلي الشريط عائم (Floating)
        tabBarStyle: {
          position: 'absolute', // يخليه يطفو فوق المحتوى
          bottom: 20, // بعيد عن الحافة السفلية
          left: 20, // بعيد عن اليمين (في RTL بيقلب)
          right: 20, // بعيد عن الشمال
          height: responsive.scaled(76),
          borderRadius: 30, // زوايا دائرية عشان يبقى كبسولة
          backgroundColor: isDark ? "rgba(27, 46, 16, 0.95)" : "rgba(255, 255, 255, 0.95)", // خلفية شبه شفافة
          borderTopWidth: 0, // شلنا الحد العلوي
          borderWidth: 1, // حد خفيف حوالين الكبسولة
          borderColor: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
          paddingTop: 8,
          paddingBottom: 8,
          elevation: 15, // ظل قوي للعومان
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 10 }, // ظل لتحت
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
                    ? "#335522"
                    : "#F4EADB"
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
              <View
                style={{
                  width: responsive.scaled(58),
                  height: responsive.scaled(58),
                  borderRadius: responsive.scaled(29),
                  marginTop: -responsive.scaled(25), // يخليه يطفو فوق الشريط
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#F8D299",
                  elevation: 10,
                  shadowColor: "#000000",
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                }}
              >
                <Plus
                  color="#1B2E10"
                  size={responsive.scaled(30)}
                  strokeWidth={2.6}
                />
              </View>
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
                    ? "#335522"
                    : "#F4EADB"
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