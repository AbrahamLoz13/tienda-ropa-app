import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { FontFamily, Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  /** primary: negro · secondary: gris claro · outline: contorno · danger: rojo discreto */
  variant?: "primary" | "secondary" | "outline" | "danger";
  icon?: ComponentProps<typeof Ionicons>["name"];
  /** Icono a la derecha (p. ej. flecha) en vez de a la izquierda */
  iconRight?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary",
  icon,
  iconRight = false,
  style,
}: Props) {
  const theme = useTheme();
  const inactive = loading || disabled;

  const fondo = {
    primary: theme.primary,
    secondary: theme.backgroundElement,
    outline: "transparent",
    danger: theme.dangerSoft,
  }[variant];

  const texto = {
    primary: theme.onPrimary,
    secondary: theme.text,
    outline: theme.text,
    danger: theme.danger,
  }[variant];

  const iconoEl = icon ? (
    <Ionicons name={icon} size={20} color={texto} />
  ) : null;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: fondo },
        variant === "outline" && {
          borderWidth: 1.5,
          borderColor: theme.text,
        },
        inactive && styles.dim,
        pressed && !inactive && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={texto} />
      ) : (
        <View style={styles.contenido}>
          {!iconRight && iconoEl}
          <ThemedText style={[styles.text, { color: texto }]}>{title}</ThemedText>
          {iconRight && iconoEl}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: Radius.pill,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.four,
  },
  contenido: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  dim: { opacity: 0.45 },
  pressed: { opacity: 0.8, transform: [{ scale: 0.99 }] },
  text: { fontFamily: FontFamily.semibold, fontSize: 15, lineHeight: 20 },
});