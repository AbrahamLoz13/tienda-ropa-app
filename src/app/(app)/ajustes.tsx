import { Ionicons } from "@expo/vector-icons";
import { Stack } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { FontFamily, Radius, Spacing } from "@/constants/theme";
import { PAGE_SIZES, useSettings } from "@/context/SettingsContext";
import { useTheme } from "@/hooks/use-theme";

export default function Ajustes() {
  const { pageSize, setPageSize } = useSettings();

  const theme = useTheme();

  return (
    <ThemedView style={styles.flex}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Configuración",
          headerShadowVisible: false,
          headerBackButtonDisplayMode: "minimal",
          headerTintColor: theme.text,
          headerTitleStyle: { fontFamily: FontFamily.semibold },
        }}
      />
      <ScrollView contentContainerStyle={styles.container}>
        <ThemedText type="caption" themeColor="textSecondary" style={styles.grupo}>
          CATÁLOGO
        </ThemedText>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.cardTitulo}>
            <Ionicons name="grid-outline" size={20} color={theme.text} />
            <ThemedText type="smallBold">Prendas por página</ThemedText>
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            Cuántas prendas se cargan cada vez en el catálogo y en los resultados
            de búsqueda. Un número menor carga más rápido; uno mayor necesita
            menos desplazamiento.
          </ThemedText>

          <View style={[styles.segmento, { backgroundColor: theme.backgroundElement }]}>
            {PAGE_SIZES.map((n) => {
              const activo = n === pageSize;
              return (
                <Pressable
                  key={n}
                  onPress={() => setPageSize(n)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: activo }}
                  style={[
                    styles.opcion,
                    activo && { backgroundColor: theme.primary },
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.opcionTxt,
                      { color: activo ? theme.onPrimary : theme.text },
                    ]}
                  >
                    {n}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <ThemedText type="caption" themeColor="textSecondary" style={styles.grupo}>
          APARIENCIA
        </ThemedText>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.cardTitulo}>
            <Ionicons name="contrast-outline" size={20} color={theme.text} />
            <ThemedText type="smallBold">Tema claro y oscuro</ThemedText>
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            Closetly usa automáticamente el tema que tengas configurado en tu
            teléfono.
          </ThemedText>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: Spacing.three, gap: Spacing.two },
  grupo: { letterSpacing: 1, paddingHorizontal: Spacing.one, marginTop: Spacing.two },
  card: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  cardTitulo: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  segmento: {
    flexDirection: "row",
    borderRadius: Radius.pill,
    padding: 4,
    marginTop: Spacing.two,
  },
  opcion: {
    flex: 1,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  opcionTxt: { fontFamily: FontFamily.semibold, fontSize: 15, lineHeight: 20 },
});