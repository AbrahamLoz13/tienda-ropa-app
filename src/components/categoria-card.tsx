import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { FontFamily, Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type { Categoria } from "@/types/categoria";

type Props = { categoria: Categoria; onPress: () => void };

export function CategoriaCard({ categoria, onPress }: Props) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver ${categoria.nombre}`}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
    >
      <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
        {categoria.imagen ? (
          <Image
            source={{ uri: categoria.imagen }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View style={styles.placeholder}>
            <Ionicons name="shirt-outline" size={44} color={theme.textSecondary} />
          </View>
        )}
        {/* Etiqueta tipo píldora: legible sobre cualquier foto */}
        <View style={[styles.label, { backgroundColor: theme.card }]}>
          <ThemedText numberOfLines={1} style={styles.nombre}>
            {categoria.nombre}
          </ThemedText>
          <Ionicons name="arrow-forward" size={14} color={theme.text} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: { flex: 1, maxWidth: "50%" },
  pressed: { opacity: 0.8 },
  card: {
    width: "100%",
    aspectRatio: 1.05,
    borderRadius: Radius.lg,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  placeholder: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center" },
  label: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    maxWidth: "88%",
    gap: Spacing.one + 2,
    margin: Spacing.two + 2,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
    borderRadius: Radius.pill,
  },
  nombre: {
    flexShrink: 1,
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    lineHeight: 20,
  },
});