import { Tabs } from "expo-router";
import { View, TouchableOpacity, useColorScheme } from "react-native";
import { Search, Library, Plus } from "lucide-react-native";

export default function TabsLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: isDark ? "#F8D299" : "#9C6D24",
        tabBarInactiveTintColor: isDark ? "#B8C6B3" : "#4E5C48",
        tabBarLabelStyle: {
          fontFamily: "IBMPlexSansArabic-Medium",
          fontSize: 12,
        },
        tabBarStyle: {
          backgroundColor: isDark ? "#243D16" : "#FFFFFF",
          borderTopColor: isDark ? "#335522" : "#DCE5D8",
          height: 64,
        //   paddingTop: 6,
          paddingBottom: 6,
        },
      }}
    >
      {/* التبويب الأول: الرئيسية / تأمل */}
      <Tabs.Screen
        name="index"
        options={{
          title: "تأمل",
          tabBarIcon: ({ color, size }) => (
            <Library color={color} size={size ?? 22} />
          ),
        }}
      />

      {/* زر إضافة تأمل جديد في المنتصف */}
      <Tabs.Screen
        name="Add"
        options={{
          title: "",
          tabBarButton: (props) => (
            <View className="items-center justify-center -mt-5">
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={props.onPress}
                style={{ elevation: 6 }}
                className="w-20 h-20 rounded-full bg-brand-gold items-center justify-center border-2 border-dark-bg"
              >
                <Plus color="#1B2E10" size={26} strokeWidth={2.5} />
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      {/* التبويب الثالث: البحث */}
      <Tabs.Screen
        name="Search"
        options={{
          title: "البحث",
          tabBarIcon: ({ color, size }) => (
            <Search color={color} size={size ?? 22} />
          ),
        }}
      />
    </Tabs>
  );
}