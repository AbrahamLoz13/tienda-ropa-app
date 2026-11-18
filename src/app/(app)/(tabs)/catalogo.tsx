import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CategoriaCard } from "@/components/categoria-card";
import { PrimaryButton } from "@/components/primary-button";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import {
  EmptyState,
  LogoBar,
  ScreenTitle,
  SearchBarButton,
} from "@/components/ui-closetly";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { getCategorias } from "@/services/categorias";
import type { Categoria } from "@/types/categoria";

export default function Catalogo() {
  const router = useRouter();
  const theme = useTheme();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError(false);
      setCategorias(await getCategorias());
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    cargar().finally(() => setLoading(false));
  }, [cargar]);

  const reintentar = () => {
    setLoading(true);
    cargar().finally(() => setLoading(false));
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await cargar();
    setRefreshing(false);
  };

  const abrir = (id: string, nombre: string) =>
    router.push({ pathname: "/categoria/[id]", params: { id, nombre } });

  const renderBody = () => {
    if (loading) {
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.text} />
        </View>
      );
    }

    if (error && categorias.length === 0) {
      return (
        <EmptyState
          icon="cloud-offline-outline"
          title="No se pudieron cargar las categorías."
          message="Revisa tu conexión e intenta de nuevo."
          actionLabel="Reintentar"
          onAction={reintentar}
        />
      );
    }

    return (
      <FlatList
        data={categorias}
        keyExtractor={(c) => String(c.id)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <CategoriaCard
            categoria={item}
            onPress={() => abrir(String(item.id), item.nombre)}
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
          <ThemedText type="small" themeColor="textSecondary">
            Explora por categoría
          </ThemedText>
        }
        ListFooterComponent={
          <PrimaryButton
            title="Todas las prendas"
            icon="arrow-forward"
            iconRight
            onPress={() => abrir("todas", "Todas las prendas")}
            style={styles.todas}
          />
        }
        ListEmptyComponent={
          <ThemedText themeColor="textSecondary" style={styles.empty}>
            Todavía no hay categorías.
          </ThemedText>
        }
      />
    );
  };

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={["top"]}>
        <LogoBar />
        <ScreenTitle title="Catálogo" />
        <SearchBarButton
          onPress={() => router.push("/buscar")}
          style={styles.search}
        />
        {renderBody()}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  search: { marginHorizontal: Spacing.three, marginBottom: Spacing.two },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  list: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.five,
    gap: Spacing.three,
  },
  row: { gap: Spacing.three },
  todas: { marginTop: Spacing.two },
  empty: { textAlign: "center", marginTop: Spacing.five },
});