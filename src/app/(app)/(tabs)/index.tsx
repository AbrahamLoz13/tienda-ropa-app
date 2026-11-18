import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import {
  EmptyState,
  LogoBar,
  SearchBarButton,
  SectionHeader,
} from "@/components/ui-closetly";
import { FontFamily, Radius, Spacing, formatoPrecio } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/hooks/use-theme";
import { getCategorias } from "@/services/categorias";
import { getPrendas } from "@/services/prendas";
import type { Categoria } from "@/types/categoria";
import type { Prenda } from "@/types/prenda";

export default function Inicio() {
  const router = useRouter();
  const theme = useTheme();
  const { user } = useAuth();

  const [novedades, setNovedades] = useState<Prenda[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError(false);
      const [prendas, cats] = await Promise.all([
        getPrendas(1, 8, { ordering: "-creado" }),
        getCategorias(),
      ]);
      setNovedades(prendas.results);
      setCategorias(cats);
    } catch {
      setError(true);
    }
  }, []);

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

  const abrirPrenda = (id: number) =>
    router.push({ pathname: "/prenda/[id]", params: { id: String(id) } });

  const abrirCategoria = (id: string, nombre: string) =>
    router.push({ pathname: "/categoria/[id]", params: { id, nombre } });

  const portada = novedades.find((p) => p.imagen)?.imagen ?? null;

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={["top"]}>
        <LogoBar />
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.text}
            />
          }
        >
          <View style={styles.header}>
            <ThemedText type="default" style={styles.saludo}>
              Hola{user ? `, ${user.username}` : ""}, bienvenido a
            </ThemedText>
            <ThemedText type="title">Closetly</ThemedText>
            <ThemedText type="small" themeColor="muted">
              Moda urbana para tu estilo
            </ThemedText>
          </View>

          <SearchBarButton
            onPress={() => router.push("/buscar")}
            style={styles.search}
          />

          {loading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color={theme.text} />
            </View>
          ) : error && novedades.length === 0 ? (
            <EmptyState
              icon="cloud-offline-outline"
              title="No se pudo cargar el inicio."
              message="Revisa tu conexión e intenta de nuevo."
              actionLabel="Reintentar"
              onAction={() => {
                setLoading(true);
                cargar().finally(() => setLoading(false));
              }}
            />
          ) : (
            <>
              {/* Banner principal: usa la foto real de la prenda más reciente */}
              <Pressable
                onPress={() => abrirCategoria("todas", "Todas las prendas")}
                accessibilityRole="button"
                accessibilityLabel="Ver la nueva colección"
                style={({ pressed }) => [
                  styles.banner,
                  { backgroundColor: theme.backgroundSelected },
                  pressed && styles.pressed,
                ]}
              >
                {portada ? (
                  <Image
                    source={{ uri: portada }}
                    style={styles.bannerFoto}
                    contentFit="contain"
                    transition={250}
                  />
                ) : (
                  <View style={[styles.bannerFoto, styles.sinFoto]}>
                    <Ionicons name="shirt-outline" size={64} color={theme.textSecondary} />
                  </View>
                )}
                <View style={styles.bannerTexto}>
                  <ThemedText style={styles.bannerTitulo}>
                    {"Nueva\nColección"}
                  </ThemedText>
                  <View style={[styles.bannerBoton, { backgroundColor: theme.primary }]}>
                    <ThemedText style={[styles.bannerBotonTxt, { color: theme.onPrimary }]}>
                      Ver ahora
                    </ThemedText>
                    <Ionicons name="arrow-forward" size={16} color={theme.onPrimary} />
                  </View>
                </View>
              </Pressable>

              <View style={styles.seccion}>
                <SectionHeader
                  title="Novedades"
                  actionLabel="Ver todas"
                  onAction={() => abrirCategoria("todas", "Todas las prendas")}
                />

                {novedades.length === 0 ? (
                  <ThemedText type="small" themeColor="textSecondary" style={styles.vacio}>
                    Todavía no hay prendas.
                  </ThemedText>
                ) : (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.carrusel}
                  >
                    {novedades.map((p) => (
                      <Pressable
                        key={p.id}
                        onPress={() => abrirPrenda(p.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`Ver ${p.nombre}`}
                        style={({ pressed }) => [styles.tarjeta, pressed && styles.pressed]}
                      >
                        <View
                          style={[
                            styles.tarjetaFoto,
                            { backgroundColor: theme.backgroundElement },
                          ]}
                        >
                          {p.imagen ? (
                            <Image
                              source={{ uri: p.imagen }}
                              style={StyleSheet.absoluteFill}
                              contentFit="cover"
                              transition={200}
                            />
                          ) : (
                            <View style={styles.sinFoto}>
                              <Ionicons
                                name="image-outline"
                                size={28}
                                color={theme.textSecondary}
                              />
                            </View>
                          )}
                          <View style={[styles.corazon, { backgroundColor: theme.card }]}>
                            <Ionicons
                              name={p.es_favorito ? "heart" : "heart-outline"}
                              size={15}
                              color={theme.text}
                            />
                          </View>
                        </View>
                        <ThemedText type="small" numberOfLines={1} style={styles.tarjetaNombre}>
                          {p.nombre}
                        </ThemedText>
                        <ThemedText style={styles.precio}>
                          {formatoPrecio(p.precio)}
                        </ThemedText>
                      </Pressable>
                    ))}
                  </ScrollView>
                )}
              </View>

              <View style={styles.seccion}>
                <SectionHeader
                  title="Categorías"
                  actionLabel="Ver catálogo"
                  onAction={() => router.push("/catalogo")}
                />
                {categorias.length === 0 ? (
                  <ThemedText type="small" themeColor="textSecondary" style={styles.vacio}>
                    Todavía no hay categorías.
                  </ThemedText>
                ) : (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.carrusel}
                  >
                    {categorias.map((c) => (
                      <Pressable
                        key={c.id}
                        onPress={() => abrirCategoria(String(c.id), c.nombre)}
                        accessibilityRole="button"
                        accessibilityLabel={`Ver ${c.nombre}`}
                        style={({ pressed }) => [
                          styles.cat,
                          { backgroundColor: theme.backgroundElement },
                          pressed && styles.pressed,
                        ]}
                      >
                        {c.imagen ? (
                          <Image
                            source={{ uri: c.imagen }}
                            style={StyleSheet.absoluteFill}
                            contentFit="cover"
                            transition={200}
                          />
                        ) : (
                          <View style={styles.sinFoto}>
                            <Ionicons
                              name="shirt-outline"
                              size={30}
                              color={theme.textSecondary}
                            />
                          </View>
                        )}
                        <View style={[styles.catPill, { backgroundColor: theme.card }]}>
                          <ThemedText numberOfLines={1} style={styles.catNombre}>
                            {c.nombre}
                          </ThemedText>
                        </View>
                      </Pressable>
                    ))}
                  </ScrollView>
                )}
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: Spacing.five },
  header: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
  },
  saludo: { fontFamily: FontFamily.semibold, fontSize: 17 },
  search: { marginHorizontal: Spacing.three, marginTop: Spacing.three },
  center: { paddingVertical: Spacing.six, alignItems: "center" },
  pressed: { opacity: 0.8 },
  banner: {
    marginHorizontal: Spacing.three,
    marginTop: Spacing.four,
    height: 190,
    borderRadius: Radius.xl,
    overflow: "hidden",
    justifyContent: "center",
  },
  bannerFoto: {
    position: "absolute",
    top: Spacing.three,
    bottom: Spacing.three,
    right: Spacing.two,
    width: "52%",
  },
  bannerTexto: { paddingHorizontal: Spacing.four, gap: Spacing.three, width: "55%" },
  bannerTitulo: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  bannerBoton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: Spacing.two,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  bannerBotonTxt: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    lineHeight: 20,
  },
  seccion: { gap: Spacing.three, marginTop: Spacing.four },
  vacio: { paddingHorizontal: Spacing.three },
  carrusel: { paddingHorizontal: Spacing.three, gap: Spacing.three },
  tarjeta: { width: 150 },
  tarjetaFoto: {
    width: 150,
    height: 186,
    borderRadius: Radius.lg,
    overflow: "hidden",
  },
  sinFoto: { flex: 1, alignItems: "center", justifyContent: "center" },
  corazon: {
    position: "absolute",
    top: Spacing.two,
    right: Spacing.two,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  tarjetaNombre: { marginTop: Spacing.two },
  precio: { fontFamily: FontFamily.bold, fontSize: 15, lineHeight: 22 },
  cat: {
    width: 128,
    height: 150,
    borderRadius: Radius.lg,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  catPill: {
    alignSelf: "flex-start",
    maxWidth: "90%",
    margin: Spacing.two,
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
  },
  catNombre: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    lineHeight: 18,
  },
});