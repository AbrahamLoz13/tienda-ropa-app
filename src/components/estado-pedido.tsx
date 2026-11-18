import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { FontFamily, Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { infoEstado } from "@/services/pedidos";

/** Etiqueta con el estado del pedido (Confirmado, Enviado, etc.). */
export function EstadoPedido({ estado }: { estado: string }) {
  const theme = useTheme();
  const { texto, tono } = infoEstado(estado);

  const fondo =
    tono === "ok" ? theme.primary : tono === "malo" ? theme.dangerSoft : theme.backgroundElement;
  const color =
    tono === "ok" ? theme.onPrimary : tono === "malo" ? theme.danger : theme.text;
  const icono =
    tono === "ok" ? "checkmark-circle" : tono === "malo" ? "close-circle" : "time-outline";

  return (
    <View style={[styles.pill, { backgroundColor: fondo }]}>
      <Ionicons name={icono} size={13} color={color} />
      <ThemedText type="caption" style={[styles.txt, { color }]}>
        {texto}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  txt: { fontFamily: FontFamily.medium },
});