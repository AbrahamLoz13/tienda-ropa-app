import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { FontFamily, Radius, Spacing, formatoPrecio } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { textoTalla } from "@/services/tallas";
import type { Prenda } from "@/types/prenda";

type Props = { prenda: Prenda; onPress?: () => void };

export function PrendaCard({ prenda, onPress }: Props) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver ${prenda.nombre}`}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
    >
      <View style={[styles.foto, { backgroundColor: theme.backgroundElement }]}>
        {prenda.imagen ? (
          <Image
            source={{ uri: prenda.imagen }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View style={styles.placeholder}>
            <Ionicons name="image-outline" size={30} color={theme.textSecondary} />
            <ThemedText type="caption" themeColor="textSecondary">
              Sin foto
            </ThemedText>
          </View>
        )}
        {/* Indicador de favorito (lleno si ya está en favoritos) */}
        <View
          style={[styles.heart, { backgroundColor: theme.card }]}
          accessibilityLabel={prenda.es_favorito ? "En favoritos" : "No está en favoritos"}
        >
          <Ionicons
            name={prenda.es_favorito ? "heart" : "heart-outline"}
            size={16}
            color={theme.text}
          />
        </View>
        {prenda.stock <= 0 && (
          <View style={styles.agotado}>
            <ThemedText type="caption" style={styles.agotadoTxt}>
              Agotado
            </ThemedText>
          </View>
        )}
      </View>
      <View style={styles.info}>
        <ThemedText type="small" numberOfLines={1}>
          {prenda.nombre}
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
          {prenda.categoria_nombre} · {textoTalla(prenda.talla_nombre ?? prenda.talla)}
          {prenda.publico === "infantil" ? " · Infantil" : ""}
        </ThemedText>
        <ThemedText style={styles.precio}>{formatoPrecio(prenda.precio)}</ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: { flex: 1, maxWidth: "50%" },
  pressed: { opacity: 0.75 },
  foto: {
    width: "100%",
    aspectRatio: 4 / 5,
    borderRadius: Radius.lg,
    overflow: "hidden",
  },
  placeholder: { flex: 1, alignItems: "center", justifyContent: "center", gap: 4 },
  heart: {
    position: "absolute",
    top: Spacing.two,
    right: Spacing.two,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  agotado: {
    position: "absolute",
    left: Spacing.two,
    bottom: Spacing.two,
    backgroundColor: "rgba(0,0,0,0.75)",
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
  },
  agotadoTxt: { color: "#FFFFFF", fontFamily: FontFamily.medium },
  info: { paddingTop: Spacing.two, paddingHorizontal: 2, gap: 0 },
  precio: { fontFamily: FontFamily.bold, fontSize: 15, lineHeight: 22 },
});