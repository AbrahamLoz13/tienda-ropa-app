import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrendaCard } from "@/components/prenda-card";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import {
  EmptyState,
  IconButton,
  LogoBar,
  ScreenTitle,
} from "@/components/ui-closetly";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { getFavoritos } from "@/services/prendas";
import type { Prenda } from "@/types/prenda";

export default function Favoritos() {
  const router = useRouter();
  const [prendas, setPrendas] = useState<Prenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError(false);
      setPrendas(await getFavoritos());
    } catch {
      setError(true);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar().finally(() => setLoading(false));
    }, [cargar]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await cargar();
    setRefreshing(false);
  };

  const reintentar = () => {
    setLoading(true);
    cargar().finally(() => setLoading(false));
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
          title="No se pudieron cargar tus favoritos."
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
        ListHeaderComponent={
          prendas.length > 0 ? (
            <ThemedText type="small" themeColor="textSecondary">
              {prendas.length} {prendas.length === 1 ? "prenda guardada" : "prendas guardadas"}
            </ThemedText>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            icon="heart-outline"
            title="Aún no tienes favoritos"
            message="Toca el corazón en una prenda para guardarla aquí."
            actionLabel="Explorar catálogo"
            onAction={() => router.push("/catalogo")}
          />
        }
      />
    );
  };

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={["top"]}>
        <LogoBar />
        <ScreenTitle
          title="Favoritos"
          right={
            <IconButton
              name="search-outline"
              label="Buscar prendas"
              onPress={() => router.push("/buscar")}
            />
          }
        />
        {renderBody()}
      </SafeAreaView>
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
    paddingTop: Spacing.one,
    paddingBottom: Spacing.five,
    gap: Spacing.four,
  },
  listVacia: { flexGrow: 1 },
  row: { gap: Spacing.three },
});