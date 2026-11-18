import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { FontFamily } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

/** Símbolo de la "C" con gancho (sin texto). */
const SIMBOLO = require("../../assets/images/closetly-logo.png");
/** Logo oficial completo: símbolo + palabra "Closetly". */
const LOGO_COMPLETO = require("../../assets/images/closetly-logo-full.png");
const PROPORCION_COMPLETO = 756 / 718;

type Props = {
  /** inline: símbolo + nombre en fila (encabezados) · stacked: logo oficial completo (login/registro) */
  variant?: "inline" | "stacked";
  /** inline: alto del símbolo · stacked: alto total del logo */
  size?: number;
};

// Los PNG son negros con fondo transparente; tintColor los vuelve blancos en modo oscuro.
export function BrandLogo({ variant = "inline", size }: Props) {
  const theme = useTheme();

  if (variant === "stacked") {
    const alto = size ?? 150;
    return (
      <Image
        source={LOGO_COMPLETO}
        style={{ height: alto, width: alto * PROPORCION_COMPLETO }}
        tintColor={theme.text}
        contentFit="contain"
        accessibilityLabel="Closetly"
      />
    );
  }

  const s = size ?? 30;
  return (
    <View style={styles.inline} accessibilityRole="image" accessibilityLabel="Closetly">
      <Image source={SIMBOLO} style={{ width: s, height: s }} tintColor={theme.text} contentFit="contain" />
      <ThemedText style={[styles.palabra, { fontSize: s * 0.8, lineHeight: s * 1.05 }]}>
        Closetly
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  inline: { flexDirection: "row", alignItems: "center", gap: 6 },
  palabra: { fontFamily: FontFamily.bold, letterSpacing: -0.6 },
});