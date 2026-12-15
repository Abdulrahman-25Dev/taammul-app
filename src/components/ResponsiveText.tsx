import {
  StyleSheet,
  Text as NativeText,
  TextInput as NativeTextInput,
  useWindowDimensions,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
} from "react-native";
import { getResponsiveScale } from "../constants/responsive";

export type ResponsiveTextSize =
  | "micro"
  | "overline"
  | "caption"
  | "small"
  | "body"
  | "large"
  | "quote"
  | "title"
  | "heading"
  | "brand";

type SizeMetrics = {
  fontSize: number;
  lineHeight?: number;
};

const sizeMetrics: Record<ResponsiveTextSize, SizeMetrics> = {
  micro: { fontSize: 10 },
  overline: { fontSize: 11 },
  caption: { fontSize: 12 },
  small: { fontSize: 14 },
  body: { fontSize: 16 },
  large: { fontSize: 18 },
  quote: { fontSize: 20 },
  title: { fontSize: 24 },
  heading: { fontSize: 30, lineHeight: 42 },
  brand: { fontSize: 40 },
};

type ResponsiveProps = {
  className?: string;
  lineHeight?: number;
  size: ResponsiveTextSize;
};

type ResponsiveTextProps = TextProps & ResponsiveProps;
type ResponsiveTextInputProps = TextInputProps & ResponsiveProps;

function getResponsiveStyle(
  size: ResponsiveTextSize,
  lineHeight: number | undefined,
  style: StyleProp<TextStyle>,
  scale: number,
): TextStyle | undefined {
  const metrics = sizeMetrics[size];
  const customStyle = StyleSheet.flatten(style);
  const resolvedLineHeight =
    customStyle?.lineHeight ??
    lineHeight ??
    (scale > 1 ? metrics.lineHeight : undefined);

  return {
    fontSize: (customStyle?.fontSize ?? metrics.fontSize) * scale,
    ...(resolvedLineHeight === undefined
      ? {}
      : { lineHeight: resolvedLineHeight * scale }),
  };
}

export function ResponsiveText({
  className,
  lineHeight,
  size,
  style,
  ...props
}: ResponsiveTextProps) {
  const { width } = useWindowDimensions();
  const responsiveStyle = getResponsiveStyle(
    size,
    lineHeight,
    style,
    getResponsiveScale(width),
  );

  return (
    <NativeText
      {...props}
      className={className}
      style={[style, responsiveStyle]}
    />
  );
}

export function ResponsiveTextInput({
  className,
  lineHeight,
  size,
  style,
  ...props
}: ResponsiveTextInputProps) {
  const { width } = useWindowDimensions();
  const responsiveStyle = getResponsiveStyle(
    size,
    lineHeight,
    style,
    getResponsiveScale(width),
  );

  return (
    <NativeTextInput
      {...props}
      className={className}
      style={[style, responsiveStyle]}
    />
  );
}
