import { Ionicons } from "@expo/vector-icons";
import {
  Stack,
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";

import { PrendaCard } from "@/components/prenda-card";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { EmptyState } from "@/components/ui-closetly";
import { FontFamily, Spacing } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/hooks/use-theme";
import { getPrendas } from "@/services/prendas";
import type { Prenda } from "@/types/prenda";

const PAGE_SIZE = 10;

export default function PrendasPorCategoria() {
  const { id, nombre } = useLocalSearchParams<{
    id: string;
    nombre?: string;
  }>();
  const router = useRouter();
  const { isStaff } = useAuth();
  const categoriaId = id && id !== "todas" ? id : undefined;

  const [prendas, setPrendas] = useState<Prenda[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);

  const cargar = useCallback(
    async (p: number, reemplazar: boolean) => {
      try {
        setError(false);
        const data = await getPrendas(p, PAGE_SIZE, { categoria: categoriaId });
        setPrendas((prev) =>
          reemplazar ? data.results : [...prev, ...data.results],
        );
        setPage(p);
        setHasMore(data.next !== null);
      } catch {
        setError(true);
      }
    },
    [categoriaId],
  );

  // La primera vez muestra el indicador de carga; al volver a la pantalla
  // (por ejemplo tras editar o borrar una prenda) refresca en silencio.
  const primeraVez = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (primeraVez.current) {
        primeraVez.current = false;
        cargar(1, true).finally(() => setLoading(false));
      } else {
        cargar(1, true);
      }
    }, [cargar]),
  );

  const reintentar = () => {
    setLoading(true);
    cargar(1, true).finally(() => setLoading(false));
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await cargar(1, true);
    setRefreshing(false);
  };

  const cargarMas = async () => {
    setLoadingMore(true);
    await cargar(page + 1, false);
    setLoadingMore(false);
  };

  const onEndReached = () => {
    if (loading || refreshing || loadingMore || !hasMore || error) return;
    cargarMas();
  };

  const theme = useTheme();

  const renderBody = () => {
    if (loading) {
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.text} />
        </View>
      );
    }
    if (error && prendas.length === 0) {
      return (
        <EmptyState
          icon="cloud-offline-outline"
          title="No se pudieron cargar las prendas."
          message="Revisa tu conexión e intenta de nuevo."
          actionLabel="Reintentar"
          onAction={reintentar}
        />
      );
    }
    return (
      <FlatList
        data={prendas}
        keyExtractor={(p) => String(p.id)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[styles.list, prendas.length === 0 && styles.listVacia]}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <PrendaCard
            prenda={item}
            onPress={() =>
              router.push({
                pathname: "/prenda/[id]",
                params: { id: String(item.id) },
              })
            }
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.text}
          />
        }
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          <EmptyState
            icon="shirt-outline"
            title={
              categoriaId
                ? "No hay prendas en esta categoría."
                : "Todavía no hay prendas."
            }
          />
        }
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator style={styles.footer} color={theme.text} />
          ) : error ? (
            <Pressable onPress={cargarMas} style={styles.footer}>
              <ThemedText type="small" style={styles.footerLink}>
                No se pudo cargar más. Reintentar
              </ThemedText>
            </Pressable>
          ) : undefined
        }
      />
    );
  };

  return (
    <ThemedView style={styles.flex}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: nombre ?? "Prendas",
          headerShadowVisible: false,
          headerBackButtonDisplayMode: "minimal",
          headerTintColor: theme.text,
          headerTitleStyle: { fontFamily: FontFamily.semibold },
          headerRight: () =>
            isStaff ? (
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/admin/prenda-form",
                    params: categoriaId ? { categoria: categoriaId } : {},
                  })
                }
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel="Agregar prenda"
              >
                <Ionicons name="add-circle-outline" size={28} color={theme.text} />
              </Pressable>
            ) : null,
        }}
      />
      {renderBody()}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  list: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.five,
    gap: Spacing.four,
  },
  listVacia: { flexGrow: 1 },
  row: { gap: Spacing.three },
  footer: { padding: Spacing.three, alignItems: "center" },
  footerLink: { fontFamily: FontFamily.semibold, textDecorationLine: "underline" },
});