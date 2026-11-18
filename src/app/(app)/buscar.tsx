import { Ionicons } from "@expo/vector-icons";
import {
  Stack,
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import {
  FILTROS_VACIOS,
  FiltrosModal,
  type FiltrosState,
} from "@/components/filtros-modal";
import { PrendaCard } from "@/components/prenda-card";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { EmptyState } from "@/components/ui-closetly";
import { FontFamily, Radius, Spacing } from "@/constants/theme";
import { useSettings } from "@/context/SettingsContext";
import { useTheme } from "@/hooks/use-theme";
import { getPrendas } from "@/services/prendas";
import type { Prenda } from "@/types/prenda";

export default function Buscar() {
  const router = useRouter();
  const theme = useTheme();
  const { pageSize } = useSettings();
  const { q } = useLocalSearchParams<{ q?: string }>();

  const [texto, setTexto] = useState(q ?? "");
  const [busqueda, setBusqueda] = useState(q ?? "");
  const [filtros, setFiltros] = useState<FiltrosState>(FILTROS_VACIOS);
  const [modal, setModal] = useState(false);

  const [prendas, setPrendas] = useState<Prenda[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);

  // espera 400 ms después de dejar de escribir antes de buscar
  useEffect(() => {
    const t = setTimeout(() => setBusqueda(texto.trim()), 400);
    return () => clearTimeout(t);
  }, [texto]);

  const cargar = useCallback(
    async (p: number, reemplazar: boolean) => {
      try {
        setError(false);
        const data = await getPrendas(p, pageSize, {
          search: busqueda,
          publico: filtros.publico,
          talla: filtros.tallas.join(","),
          color: filtros.colores.join(","),
          precio_min: filtros.precioMin,
          precio_max: filtros.precioMax,
          ordering: filtros.orden,
        });
        setPrendas((prev) =>
          reemplazar ? data.results : [...prev, ...data.results],
        );
        setPage(p);
        setHasMore(data.next !== null);
      } catch {
        setError(true);
      }
    },
    [busqueda, filtros, pageSize],
  );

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

  const activos =
    (filtros.publico ? 1 : 0) +
    filtros.tallas.length +
    filtros.colores.length +
    (filtros.precioMin ? 1 : 0) +
    (filtros.precioMax ? 1 : 0) +
    (filtros.orden !== FILTROS_VACIOS.orden ? 1 : 0);

  const [enfocado, setEnfocado] = useState(false);

  return (
    <ThemedView style={styles.flex}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Buscar",
          headerShadowVisible: false,
          headerBackButtonDisplayMode: "minimal",
          headerTintColor: theme.text,
          headerTitleStyle: { fontFamily: FontFamily.semibold },
        }}
      />

      <View style={styles.bar}>
        <View
          style={[
            styles.search,
            {
              backgroundColor: theme.card,
              borderColor: enfocado ? theme.text : theme.borderStrong,
            },
          ]}
        >
          <Ionicons name="search-outline" size={20} color={theme.text} />
          <TextInput
            value={texto}
            onChangeText={setTexto}
            placeholder="Buscar prendas, marcas, colores"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text }]}
            returnKeyType="search"
            autoFocus={!q}
            onFocus={() => setEnfocado(true)}
            onBlur={() => setEnfocado(false)}
          />
          {texto.length > 0 && (
            <Pressable onPress={() => setTexto("")} hitSlop={8}>
              <Ionicons
                name="close-circle"
                size={18}
                color={theme.textSecondary}
              />
            </Pressable>
          )}
        </View>

        <Pressable
          onPress={() => setModal(true)}
          accessibilityLabel="Filtros"
          style={({ pressed }) => pressed && styles.pressed}
        >
          <View
            style={[
              styles.filterBtn,
              activos > 0
                ? { backgroundColor: theme.primary, borderColor: theme.primary }
                : { backgroundColor: theme.card, borderColor: theme.borderStrong },
            ]}
          >
            <Ionicons
              name="options-outline"
              size={22}
              color={activos > 0 ? theme.onPrimary : theme.text}
            />
            {activos > 0 && (
              <View
                style={[
                  styles.badge,
                  { backgroundColor: theme.card, borderColor: theme.primary },
                ]}
              >
                <ThemedText style={styles.badgeText}>{activos}</ThemedText>
              </View>
            )}
          </View>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.text} />
        </View>
      ) : error && prendas.length === 0 ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="No se pudieron cargar las prendas."
          message="Revisa tu conexión e intenta de nuevo."
          actionLabel="Reintentar"
          onAction={() => {
            setLoading(true);
            cargar(1, true).finally(() => setLoading(false));
          }}
        />
      ) : (
        <FlatList
          data={prendas}
          keyExtractor={(p) => String(p.id)}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={[styles.list, prendas.length === 0 && styles.listVacia]}
          keyboardShouldPersistTaps="handled"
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
              icon="search-outline"
              title="Sin resultados"
              message="No se encontraron prendas con esos criterios. Prueba con otra búsqueda o ajusta los filtros."
            />
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator style={styles.footer} color={theme.text} />
            ) : undefined
          }
        />
      )}

      <FiltrosModal
        visible={modal}
        inicial={filtros}
        onClose={() => setModal(false)}
        onApply={(f) => {
          setFiltros(f);
          setModal(false);
        }}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  bar: {
    flexDirection: "row",
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.three,
    alignItems: "center",
  },
  search: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    height: 50,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  input: { flex: 1, minWidth: 0, height: 48, fontFamily: FontFamily.regular, fontSize: 15 },
  filterBtn: {
    width: 50,
    height: 50,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -6,
    right: -6,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: { fontFamily: FontFamily.bold, fontSize: 11, lineHeight: 14 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  list: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.five,
    gap: Spacing.four,
  },
  listVacia: { flexGrow: 1 },
  row: { gap: Spacing.three },
  footer: { padding: Spacing.three },
});