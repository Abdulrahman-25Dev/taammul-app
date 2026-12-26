import {
  Modal,
  Pressable,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import { AlertTriangle, Info, Trash2 } from "lucide-react-native";
import { GlassCard } from "./GlassCard";
import { ResponsiveText as Text } from "./ResponsiveText";
import { useResponsive } from "../constants/responsive";

type CustomAlertProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "default" | "destructive";
  onConfirm: () => void;
  onCancel: () => void;
};

const innerFieldGlass = (isDark: boolean) => ({
  backgroundColor: isDark
    ? "rgba(255, 255, 255, 0.06)"
    : "rgba(255, 255, 255, 0.45)",
  borderColor: isDark
    ? "rgba(255, 255, 255, 0.14)"
    : "rgba(255, 255, 255, 0.70)",
});

export function CustomAlert({
  visible,
  title,
  message,
  confirmText = "حسناً",
  cancelText = "إلغاء",
  variant = "default",
  onConfirm,
  onCancel,
}: CustomAlertProps) {
  const responsive = useResponsive();
  const isDark = useColorScheme() === "dark";
  const isDestructive = variant === "destructive";
  const Icon = isDestructive ? Trash2 : isDark ? Info : AlertTriangle;
  const iconColor = isDestructive ? "#B85842" : isDark ? "#F8D299" : "#9C6D24";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable
        onPress={onCancel}
        className="flex-1 justify-center bg-black/55 px-6"
      >
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={{ maxWidth: responsive.scaled(420) }}
          className="w-full max-w-[420px] self-center"
        >
          <GlassCard radius={24} className="p-5">
            <View
              style={
                !isDestructive ? innerFieldGlass(isDark) : undefined
              }
              className={`mb-4 h-11 w-11 self-center items-center justify-center rounded-full ${
                isDestructive ? "bg-[#B85842]/15" : "border"
              }`}
            >
              <Icon size={20} color={iconColor} strokeWidth={2} />
            </View>

            <Text
              size="large"
              className="mb-2 text-center font-plex-bold text-lg text-light-text dark:text-dark-text"
            >
              {title}
            </Text>
            <Text
              size="small"
              lineHeight={24}
              className="mb-6 text-center font-plex text-sm leading-6 text-light-muted dark:text-dark-muted"
            >
              {message}
            </Text>

            <View className="flex-row gap-2">
              {cancelText ? (
                <TouchableOpacity
                  onPress={onCancel}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  style={innerFieldGlass(isDark)}
                  className="flex-1 items-center rounded-xl border px-4 py-3"
                >
                  <Text
                    size="small"
                    className="font-plex-semibold text-sm text-light-text dark:text-dark-text"
                  >
                    {cancelText}
                  </Text>
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                onPress={onConfirm}
                activeOpacity={0.8}
                accessibilityRole="button"
                className={`flex-1 items-center rounded-xl px-4 py-3 ${
                  isDestructive ? "bg-[#B85842]" : "bg-[#E6C27A]"
                }`}
              >
                <Text
                  size="small"
                  className={`font-plex-bold text-sm ${
                    isDestructive ? "text-white" : "text-[#12220D]"
                  }`}
                >
                  {confirmText}
                </Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </Pressable>
      </Pressable>
    </Modal>
  );
}