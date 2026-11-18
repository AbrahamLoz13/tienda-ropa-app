import { Pressable, StyleSheet } from "react-native";

import { ColorDot } from "@/components/color-dot";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { FontFamily, Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type { ColorOpcion } from "@/types/color";

export function ColorChip({
  color,
  activo,
  onPress,
}: {
  color: ColorOpcion;
  activo: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: activo }}
      accessibilityLabel={color.nombre}
    >
      <ThemedView
        type="backgroundElement"
        style={[
          styles.chip,
          activo && { borderColor: theme.text, backgroundColor: theme.card },
        ]}
      >
        <ColorDot hex={color.hex} multicolor={color.valor === "multicolor"} />
        <ThemedText
          type="small"
          style={activo ? styles.textoActivo : undefined}
        >
          {color.nombre}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  textoActivo: { fontFamily: FontFamily.semibold },
});