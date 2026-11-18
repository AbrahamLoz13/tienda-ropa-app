import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    View,
} from "react-native";

import { ColorDot } from "@/components/color-dot";
import { EstadoPedido } from "@/components/estado-pedido";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { EmptyState } from "@/components/ui-closetly";
import { FontFamily, Radius, Shadow, Spacing, formatoPrecio } from "@/constants/theme";
import { useCatalogo } from "@/context/CatalogoContext";
import { useTheme } from "@/hooks/use-theme";
import { formatoFecha, getPedido } from "@/services/pedidos";
import { textoTalla } from "@/services/tallas";
import type { Pedido } from "@/types/pedido";

export default function DetallePedido() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { colores } = useCatalogo();
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<"" | "NO_ENCONTRADO" | "SERVIDOR">("");

  const cargar = useCallback(async () => {
    try {
      setError("");
      setPedido(await getPedido(id));
    } catch (e) {
      setError(e instanceof Error && e.message === "NO_ENCONTRADO" ? "NO_ENCONTRADO" : "SERVIDOR");
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    cargar().finally(() => setLoading(false));
  }, [cargar]);

  // El pedido guarda el nombre del color ("Negro"); se busca su muestra por nombre.
  const colorDe = (nombre: string) =>
    colores.find((c) => c.nombre.toLowerCase() === nombre.toLowerCase());

  const opcionesHeader = {
    headerShown: true,
    title: pedido ? `Pedido #${pedido.id}` : "Pedido",
    headerShadowVisible: false,
    headerBackButtonDisplayMode: "minimal" as const,
    headerTintColor: theme.text,
    headerTitleStyle: { fontFamily: FontFamily.semibold },
  };

  if (loading) {
    return (
      <ThemedView style={styles.center}>
        <Stack.Screen options={opcionesHeader} />
        <ActivityIndicator size="large" color={theme.text} />
      </ThemedView>
    );
  }

  if (!pedido) {
    return (
      <ThemedView style={styles.flex}>
        <Stack.Screen options={opcionesHeader} />
        {error === "NO_ENCONTRADO" ? (
          <EmptyState
            icon="receipt-outline"
            title="Pedido no encontrado"
            message="Este pedido no existe o no pertenece a tu cuenta."
            actionLabel="Ver mis pedidos"
            onAction={() => router.replace("/pedidos")}
          />
        ) : (
          <EmptyState
            icon="cloud-offline-outline"
            title="No se pudo cargar el pedido."
            message="Revisa tu conexión e intenta de nuevo."
            actionLabel="Reintentar"
            onAction={() => {
              setLoading(true);
              cargar().finally(() => setLoading(false));
            }}
          />
        )}
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.flex}>
      <Stack.Screen options={opcionesHeader} />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Resumen */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border },
            Shadow.card,
          ]}
        >
          <View style={styles.resumenArriba}>
            <View style={styles.flex}>
              <ThemedText type="caption" themeColor="textSecondary">
                Fecha de compra
              </ThemedText>
              <ThemedText type="smallBold">{formatoFecha(pedido.creado)}</ThemedText>
            </View>
            <EstadoPedido estado={pedido.estado} />
          </View>
          <View style={[styles.separador, { backgroundColor: theme.border }]} />
          <Fila etiqueta="Número de pedido" valor={`#${pedido.id}`} />
          <Fila
            etiqueta="Artículos"
            valor={`${pedido.piezas} ${pedido.piezas === 1 ? "pieza" : "piezas"}`}
          />
        </View>

        {/* Prendas compradas */}
        <ThemedText type="caption" themeColor="textSecondary" style={styles.seccion}>
          PRENDAS
        </ThemedText>
        <View
          style={[styles.card, styles.sinPadding, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          {pedido.items.map((it, i) => {
            const color = colorDe(it.color);
            const disponible = it.prenda !== null;
            return (
              <Pressable
                key={it.id}
                disabled={!disponible}
                onPress={() =>
                  router.push({ pathname: "/prenda/[id]", params: { id: String(it.prenda) } })
                }
                accessibilityRole={disponible ? "button" : undefined}
                accessibilityLabel={disponible ? `Ver ${it.nombre}` : it.nombre}
                style={({ pressed }) => [
                  styles.item,
                  i < pedido.items.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: theme.borderStrong,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <View style={[styles.foto, { backgroundColor: theme.backgroundElement }]}>
                  {it.imagen ? (
                    <Image source={{ uri: it.imagen }} style={styles.fotoImg} contentFit="cover" />
                  ) : (
                    <Ionicons name="shirt-outline" size={26} color={theme.textSecondary} />
                  )}
                </View>

                <View style={styles.itemDatos}>
                  <ThemedText type="smallBold" numberOfLines={2}>
                    {it.nombre}
                  </ThemedText>
                  <View style={styles.atributos}>
                    <ThemedText type="caption" themeColor="textSecondary">
                      {textoTalla(it.talla)}
                    </ThemedText>
                    <ThemedText type="caption" themeColor="textSecondary">
                      ·
                    </ThemedText>
                    <ColorDot
                      hex={color?.hex ?? "#bdbdbd"}
                      multicolor={color?.valor === "multicolor"}
                      size={12}
                    />
                    <ThemedText type="caption" themeColor="textSecondary">
                      {it.color}
                    </ThemedText>
                  </View>
                  <ThemedText type="caption" themeColor="textSecondary">
                    {it.cantidad} × {formatoPrecio(it.precio_unitario)}
                  </ThemedText>
                  {!disponible ? (
                    <ThemedText type="caption" style={{ color: theme.danger }}>
                      Ya no está disponible en la tienda
                    </ThemedText>
                  ) : null}
                </View>

                <View style={styles.itemDerecha}>
                  <ThemedText type="smallBold">{formatoPrecio(it.subtotal)}</ThemedText>
                  {disponible ? (
                    <Ionicons name="chevron-forward" size={16} color={theme.textSecondary} />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Total */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={styles.totalFila}>
            <ThemedText type="heading">Total pagado</ThemedText>
            <ThemedText type="heading">{formatoPrecio(pedido.total)}</ThemedText>
          </View>
          <ThemedText type="caption" themeColor="textSecondary">
            Los precios son los que tenían las prendas al momento de tu compra.
          </ThemedText>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <View style={styles.fila}>
      <ThemedText type="small" themeColor="textSecondary">
        {etiqueta}
      </ThemedText>
      <ThemedText type="small" style={styles.filaValor}>
        {valor}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { padding: Spacing.three, gap: Spacing.three, paddingBottom: Spacing.five },
  card: {
    borderWidth: 1,
    borderRadius: Radius.xl,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  sinPadding: { padding: 0, gap: 0, overflow: "hidden" },
  resumenArriba: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.two },
  separador: { height: StyleSheet.hairlineWidth, marginVertical: Spacing.one },
  fila: { flexDirection: "row", justifyContent: "space-between", gap: Spacing.two },
  filaValor: { fontFamily: FontFamily.medium },
  seccion: { letterSpacing: 1, paddingHorizontal: Spacing.one, marginBottom: -Spacing.one },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    padding: Spacing.three,
  },
  pressed: { opacity: 0.7 },
  foto: {
    width: 64,
    height: 76,
    borderRadius: Radius.md,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  fotoImg: { width: "100%", height: "100%" },
  itemDatos: { flex: 1, gap: 2 },
  atributos: { flexDirection: "row", alignItems: "center", gap: Spacing.one, flexWrap: "wrap" },
  itemDerecha: { alignItems: "flex-end", gap: Spacing.one },
  totalFila: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
});