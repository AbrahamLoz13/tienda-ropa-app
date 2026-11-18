import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Stack, useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    View,
} from "react-native";

import { EstadoPedido } from "@/components/estado-pedido";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { EmptyState } from "@/components/ui-closetly";
import { FontFamily, Radius, Shadow, Spacing, formatoPrecio } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { formatoFecha, getPedidos } from "@/services/pedidos";
import type { Pedido } from "@/types/pedido";

const MAX_MINIATURAS = 3;

export default function MisPedidos() {
  const router = useRouter();
  const theme = useTheme();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError(false);
      setPedidos(await getPedidos());
    } catch {
      setError(true);
    }
  }, []);

  // Se recarga cada vez que se entra, por si se acaba de hacer una compra.
  const primeraVez = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (primeraVez.current) {
        primeraVez.current = false;
        cargar().finally(() => setLoading(false));
      } else {
        cargar();
      }
    }, [cargar]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await cargar();
    setRefreshing(false);
  };

  const opcionesHeader = {
    headerShown: true,
    title: "Mis pedidos",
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

  if (error && pedidos.length === 0) {
    return (
      <ThemedView style={styles.flex}>
        <Stack.Screen options={opcionesHeader} />
        <EmptyState
          icon="cloud-offline-outline"
          title="No se pudieron cargar tus pedidos."
          message="Revisa tu conexión e intenta de nuevo."
          actionLabel="Reintentar"
          onAction={() => {
            setLoading(true);
            cargar().finally(() => setLoading(false));
          }}
        />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.flex}>
      <Stack.Screen options={opcionesHeader} />
      <FlatList
        data={pedidos}
        keyExtractor={(p) => String(p.id)}
        contentContainerStyle={[
          styles.lista,
          pedidos.length === 0 && styles.listaVacia,
        ]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.text} />
        }
        ListHeaderComponent={
          pedidos.length > 0 ? (
            <ThemedText type="small" themeColor="textSecondary">
              {pedidos.length} {pedidos.length === 1 ? "compra realizada" : "compras realizadas"}
            </ThemedText>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            icon="bag-handle-outline"
            title="Aún no tienes compras"
            message="Cuando compres algo, aquí verás tus pedidos con lo que pagaste."
            actionLabel="Ir al catálogo"
            onAction={() => router.push("/catalogo")}
          />
        }
        renderItem={({ item }) => {
          const fotos = item.items.slice(0, MAX_MINIATURAS);
          const resto = item.items.length - fotos.length;
          return (
            <Pressable
              onPress={() =>
                router.push({ pathname: "/pedidos/[id]", params: { id: String(item.id) } })
              }
              accessibilityRole="button"
              accessibilityLabel={`Pedido ${item.id}, total ${formatoPrecio(item.total)}`}
              style={({ pressed }) => [
                styles.card,
                { backgroundColor: theme.card, borderColor: theme.border },
                Shadow.card,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.cardArriba}>
                <View style={styles.flex}>
                  <ThemedText type="smallBold">Pedido #{item.id}</ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary">
                    {formatoFecha(item.creado)}
                  </ThemedText>
                </View>
                <EstadoPedido estado={item.estado} />
              </View>

              <View style={styles.miniaturas}>
                {fotos.map((it) => (
                  <View
                    key={it.id}
                    style={[styles.miniatura, { backgroundColor: theme.backgroundElement }]}
                  >
                    {it.imagen ? (
                      <Image source={{ uri: it.imagen }} style={styles.miniaturaImg} contentFit="cover" />
                    ) : (
                      <Ionicons name="shirt-outline" size={22} color={theme.textSecondary} />
                    )}
                  </View>
                ))}
                {resto > 0 ? (
                  <View style={[styles.miniatura, { backgroundColor: theme.backgroundElement }]}>
                    <ThemedText type="smallBold">+{resto}</ThemedText>
                  </View>
                ) : null}
              </View>

              <View style={[styles.cardAbajo, { borderTopColor: theme.border }]}>
                <ThemedText type="small" themeColor="textSecondary">
                  {item.piezas} {item.piezas === 1 ? "pieza" : "piezas"}
                </ThemedText>
                <View style={styles.totalFila}>
                  <ThemedText type="smallBold">{formatoPrecio(item.total)}</ThemedText>
                  <Ionicons name="chevron-forward" size={18} color={theme.text} />
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  lista: { padding: Spacing.three, gap: Spacing.three, paddingBottom: Spacing.five },
  listaVacia: { flexGrow: 1, justifyContent: "center" },
  card: {
    borderWidth: 1,
    borderRadius: Radius.xl,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  pressed: { opacity: 0.7 },
  cardArriba: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.two },
  miniaturas: { flexDirection: "row", gap: Spacing.two },
  miniatura: {
    width: 56,
    height: 64,
    borderRadius: Radius.md,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  miniaturaImg: { width: "100%", height: "100%" },
  cardAbajo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.two + 2,
  },
  totalFila: { flexDirection: "row", alignItems: "center", gap: Spacing.one },
});