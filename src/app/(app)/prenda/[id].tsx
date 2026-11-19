import { BrandLogo } from "@/components/brand-logo";
import { ColorDot } from "@/components/color-dot";
import { aviso } from "@/components/dialogo";
import { useCatalogo } from "@/context/CatalogoContext";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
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
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";

import { PrimaryButton } from "@/components/primary-button";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { EmptyState } from "@/components/ui-closetly";
import { VisorFotos } from "@/components/visor-fotos";
import { FontFamily, Radius, Spacing, formatoPrecio } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useTheme } from "@/hooks/use-theme";
import { agregarAlCarrito } from "@/services/carrito";
import { eliminarPrenda, getPrenda, toggleFavorito } from "@/services/prendas";
import { textoTalla } from "@/services/tallas";
import type { Prenda } from "@/types/prenda";

export default function DetallePrenda() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { isStaff } = useAuth();
  const { refresh: refrescarCarrito, enCarrito } = useCart();
  const { width } = useWindowDimensions();
  const [prenda, setPrenda] = useState<Prenda | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [indice, setIndice] = useState(0);
  const [borrando, setBorrando] = useState(false);
  const [cantidad, setCantidad] = useState(1);
  const [agregando, setAgregando] = useState(false);
  const [visorAbierto, setVisorAbierto] = useState(false);
  const { colorPorValor } = useCatalogo();

  const cargar = useCallback(() => {
    setError(false);
    return getPrenda(id)
      .then(setPrenda)
      .catch(() => setError(true));
  }, [id]);

  const primeraVez = useRef(true);
  useFocusEffect(
    useCallback(() => {
      refrescarCarrito();
      if (primeraVez.current) {
        primeraVez.current = false;
        setLoading(true);
        cargar().finally(() => setLoading(false));
      } else {
        cargar();
      }
    }, [cargar, refrescarCarrito]),
  );

  const onFavorito = async () => {
    if (!prenda) return;
    const anterior = prenda.es_favorito;
    setPrenda({ ...prenda, es_favorito: !anterior });
    try {
      const real = await toggleFavorito(prenda.id);
      setPrenda((p) => (p ? { ...p, es_favorito: real } : p));
    } catch {
      setPrenda((p) => (p ? { ...p, es_favorito: anterior } : p));
    }
  };

  const agregar = async () => {
    if (!prenda) return;
    try {
      setAgregando(true);
      await agregarAlCarrito(prenda.id, cantidad);
      await refrescarCarrito();
      aviso(
        "Añadido al carrito",
        `${cantidad} × ${prenda.nombre}`,
        [
          { text: "Seguir viendo", style: "cancel" },
          { text: "Ver carrito", onPress: () => router.push("/carrito") },
        ],
        "carrito",
      );
      setCantidad(1);
    } catch (e) {
      aviso(
        "No se pudo añadir",
        e instanceof Error ? e.message : "Intenta de nuevo.",
        undefined,
        "error",
      );
    } finally {
      setAgregando(false);
    }
  };

  const editar = () => {
    if (!prenda) return;
    router.push({
      pathname: "/admin/prenda-form",
      params: { id: String(prenda.id) },
    });
  };

  const confirmarEliminar = () => {
    if (!prenda) return;
    aviso(
      "Eliminar prenda",
      `¿Seguro que quieres eliminar "${prenda.nombre}"? No se puede deshacer.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              setBorrando(true);
              await eliminarPrenda(prenda.id);
              router.back();
            } catch {
              aviso("Error", "No se pudo eliminar. Intenta de nuevo.", undefined, "error");
            } finally {
              setBorrando(false);
            }
          },
        },
      ],
    );
  };

  // --- Presentación ---
  // La galería tiene márgenes laterales; el índice se calcula con su ancho real.
  const anchoGaleria = width - Spacing.three * 2;
  const galeria = useRef<FlatList<string>>(null);

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndice(Math.round(e.nativeEvent.contentOffset.x / anchoGaleria));
  };

  const irAFoto = (i: number) => {
    galeria.current?.scrollToOffset({ offset: i * anchoGaleria, animated: true });
    setIndice(i);
  };

  const fotos = prenda
    ? ([prenda.imagen, ...prenda.imagenes.map((i) => i.imagen)].filter(
        Boolean,
      ) as string[])
    : [];

  const corazon = prenda ? (
    <Pressable
      onPress={onFavorito}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel="Marcar como favorito"
    >
      <Ionicons
        name={prenda.es_favorito ? "heart" : "heart-outline"}
        size={26}
        color={theme.text}
      />
    </Pressable>
  ) : null;

  const opcionesHeader = {
    headerShown: true,
    headerTitle: () => <BrandLogo size={26} />,
    headerTitleAlign: "center" as const,
    headerShadowVisible: false,
    headerBackButtonDisplayMode: "minimal" as const,
    headerTintColor: theme.text,
  };

  if (loading) {
    return (
      <ThemedView style={styles.center}>
        <Stack.Screen options={opcionesHeader} />
        <ActivityIndicator size="large" color={theme.text} />
      </ThemedView>
    );
  }

  if (error && !prenda) {
    return (
      <ThemedView style={styles.flex}>
        <Stack.Screen options={opcionesHeader} />
        <EmptyState
          icon="cloud-offline-outline"
          title="No se pudo cargar la prenda."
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

  if (!prenda) return null;

  const hayStock = prenda.stock > 0;
  // Piezas que todavía se pueden añadir: stock menos las que ya están en el carrito.
  const yaEnCarrito = enCarrito[prenda.id] ?? 0;
  const porAnadir = Math.max(prenda.stock - yaEnCarrito, 0);
  const puedeAnadir = porAnadir > 0;
  const cant = Math.min(cantidad, Math.max(porAnadir, 1));
  const colorHex = colorPorValor(prenda.color)?.hex ?? "#bdbdbd";

  return (
    <ThemedView style={styles.flex}>
      <Stack.Screen
        options={{ ...opcionesHeader, headerRight: () => corazon }}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Galería principal */}
        {fotos.length > 0 ? (
          <View>
            <View
              style={[
                styles.galeria,
                {
                  width: anchoGaleria,
                  height: anchoGaleria * 1.05,
                  backgroundColor: theme.backgroundElement,
                },
              ]}
            >
              <FlatList
                ref={galeria}
                data={fotos}
                keyExtractor={(uri, i) => `${i}-${uri}`}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={onScrollEnd}
                renderItem={({ item, index }) => (
                  <Pressable
                    onPress={() => {
                      setIndice(index);
                      setVisorAbierto(true);
                    }}
                    accessibilityRole="imagebutton"
                    accessibilityLabel="Ampliar foto"
                  >
                    <Image
                      source={{ uri: item }}
                      style={{ width: anchoGaleria, height: anchoGaleria * 1.05 }}
                      contentFit="cover"
                      transition={200}
                    />
                  </Pressable>
                )}
              />
              {/* Indica que la foto se puede ampliar */}
              <View
                pointerEvents="none"
                style={[styles.ampliar, { backgroundColor: theme.background }]}
              >
                <Ionicons name="expand-outline" size={18} color={theme.text} />
              </View>
            </View>
            {fotos.length > 1 && (
              <>
                <View style={styles.dots}>
                  {fotos.map((_, i) => (
                    <View
                      key={i}
                      style={[
                        styles.dot,
                        { backgroundColor: theme.backgroundSelected },
                        i === indice && [styles.dotActive, { backgroundColor: theme.text }],
                      ]}
                    />
                  ))}
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.miniaturas}
                >
                  {fotos.map((uri, i) => (
                    <Pressable
                      key={`${i}-${uri}`}
                      onPress={() => irAFoto(i)}
                      accessibilityRole="button"
                      accessibilityLabel={`Ver foto ${i + 1}`}
                      style={[
                        styles.miniatura,
                        {
                          borderColor: i === indice ? theme.text : "transparent",
                          backgroundColor: theme.backgroundElement,
                        },
                      ]}
                    >
                      <Image
                        source={{ uri }}
                        style={styles.miniaturaImg}
                        contentFit="cover"
                      />
                    </Pressable>
                  ))}
                </ScrollView>
              </>
            )}
          </View>
        ) : (
          <View
            style={[
              styles.galeria,
              styles.noPhoto,
              {
                width: anchoGaleria,
                height: anchoGaleria * 1.05,
                backgroundColor: theme.backgroundElement,
              },
            ]}
          >
            <Ionicons name="image-outline" size={48} color={theme.textSecondary} />
            <ThemedText themeColor="textSecondary">Sin fotos</ThemedText>
          </View>
        )}

        <View style={styles.info}>
          {/* Nombre, categoría | marca y precio */}
          <View style={styles.bloqueTitulo}>
            <ThemedText type="subtitle">{prenda.nombre}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {prenda.categoria_nombre}
              {prenda.marca ? `  |  ${prenda.marca}` : ""}
            </ThemedText>
            <ThemedText style={styles.precio}>{formatoPrecio(prenda.precio)}</ThemedText>
          </View>

          {/* Disponibilidad */}
          <View
            style={[
              styles.stock,
              { backgroundColor: hayStock ? theme.backgroundElement : theme.dangerSoft },
            ]}
          >
            <View
              style={[
                styles.stockDot,
                { backgroundColor: hayStock ? theme.text : theme.danger },
              ]}
            />
            <ThemedText
              type="caption"
              style={[styles.stockTxt, { color: hayStock ? theme.text : theme.danger }]}
            >
              {hayStock
                ? `${prenda.stock} disponibles${yaEnCarrito > 0 ? ` · ${yaEnCarrito} en tu carrito` : ""}`
                : "Agotado"}
            </ThemedText>
          </View>

          {/* Talla real de la prenda y para quién es */}
          <View style={styles.opcion}>
            <ThemedText type="smallBold">
              {prenda.categoria_tipo_talla === "calzado" ? "Talla (calzado MX)" : "Talla"}
            </ThemedText>
            <View style={styles.fila}>
              <View
                style={[styles.tallaChip, { backgroundColor: theme.primary }]}
                accessibilityLabel={textoTalla(prenda.talla_nombre ?? prenda.talla)}
                accessibilityState={{ selected: true }}
              >
                <ThemedText style={[styles.tallaTxt, { color: theme.onPrimary }]}>
                  {prenda.talla_nombre ?? prenda.talla}
                </ThemedText>
              </View>
              <View
                style={[styles.tallaChip, styles.publicoChip, { borderColor: theme.borderStrong }]}
                accessibilityLabel={prenda.publico === "infantil" ? "Para niños" : "Para adulto"}
              >
                <Ionicons
                  name={prenda.publico === "infantil" ? "happy-outline" : "person-outline"}
                  size={15}
                  color={theme.text}
                />
                <ThemedText style={styles.tallaTxt}>
                  {prenda.publico === "infantil" ? "Infantil" : "Adulto"}
                </ThemedText>
              </View>
            </View>
          </View>

          {/* Color real de la prenda */}
          <View style={styles.opcion}>
            <ThemedText type="smallBold">Color</ThemedText>
            <View style={styles.fila}>
              <View
                style={[styles.colorAro, { borderColor: theme.text }]}
                accessibilityLabel={`Color ${prenda.color_nombre}`}
                accessibilityState={{ selected: true }}
              >
                <ColorDot
                  hex={colorHex}
                  multicolor={prenda.color === "multicolor"}
                  size={28}
                />
              </View>
              <ThemedText type="small" themeColor="muted">
                {prenda.color_nombre}
              </ThemedText>
            </View>
          </View>

          {prenda.descripcion ? (
            <View style={styles.desc}>
              <ThemedText type="smallBold">Descripción</ThemedText>
              <ThemedText type="small" themeColor="muted" style={styles.descTxt}>
                {prenda.descripcion}
              </ThemedText>
            </View>
          ) : null}

          <View style={[styles.compra, { borderTopColor: theme.border }]}>
            {puedeAnadir && (
              <View style={styles.stepperFila}>
                <ThemedText type="smallBold">Cantidad</ThemedText>
                <View style={[styles.stepper, { backgroundColor: theme.backgroundElement }]}>
                  <Pressable
                    onPress={() => setCantidad(Math.max(1, cant - 1))}
                    disabled={cant <= 1 || agregando}
                    hitSlop={6}
                    accessibilityLabel="Menos"
                    style={[styles.boton, cant <= 1 && styles.botonOff]}
                  >
                    <Ionicons name="remove" size={18} color={theme.text} />
                  </Pressable>
                  <ThemedText type="smallBold" style={styles.cantidad}>
                    {cant}
                  </ThemedText>
                  <Pressable
                    onPress={() =>
                      setCantidad(Math.min(porAnadir, cant + 1))
                    }
                    disabled={cant >= porAnadir || agregando}
                    hitSlop={6}
                    accessibilityLabel="Más"
                    style={[
                      styles.boton,
                      cant >= porAnadir && styles.botonOff,
                    ]}
                  >
                    <Ionicons name="add" size={18} color={theme.text} />
                  </Pressable>
                </View>
              </View>
            )}
            <PrimaryButton
              title={
                !hayStock
                  ? "Agotado"
                  : puedeAnadir
                    ? "Agregar al carrito"
                    : "Ya tienes todas en tu carrito"
              }
              icon={puedeAnadir ? "cart-outline" : undefined}
              onPress={agregar}
              loading={agregando}
              disabled={!puedeAnadir}
            />
            <PrimaryButton
              title={prenda.es_favorito ? "Quitar de favoritos" : "Agregar a favoritos"}
              icon={prenda.es_favorito ? "heart" : "heart-outline"}
              variant="outline"
              onPress={onFavorito}
            />
          </View>

          {isStaff && (
            <View style={[styles.admin, { borderColor: theme.border }]}>
              <View style={styles.adminTitulo}>
                <Ionicons name="shield-checkmark-outline" size={18} color={theme.text} />
                <ThemedText type="smallBold">Administración</ThemedText>
              </View>
              <PrimaryButton
                title="Editar prenda"
                icon="create-outline"
                variant="secondary"
                onPress={editar}
              />
              <PrimaryButton
                title="Eliminar prenda"
                icon="trash-outline"
                variant="danger"
                onPress={confirmarEliminar}
                loading={borrando}
              />
            </View>
          )}
        </View>
      </ScrollView>

      <VisorFotos
        fotos={fotos}
        visible={visorAbierto}
        indiceInicial={indice}
        onClose={(i) => {
          setVisorAbierto(false);
          if (i !== indice) irAFoto(i);
        }}
      />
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
  content: { paddingTop: Spacing.two, paddingBottom: Spacing.six },
  galeria: {
    alignSelf: "center",
    borderRadius: Radius.xl,
    overflow: "hidden",
  },
  ampliar: {
    position: "absolute",
    right: Spacing.three,
    bottom: Spacing.three,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.9,
  },
  noPhoto: { alignItems: "center", justifyContent: "center", gap: Spacing.two },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: Spacing.three,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  dotActive: { width: 18 },
  miniaturas: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    gap: Spacing.two,
  },
  miniatura: {
    width: 62,
    height: 62,
    borderRadius: Radius.md,
    borderWidth: 2,
    padding: 2,
  },
  miniaturaImg: { flex: 1, borderRadius: Radius.sm },
  info: { paddingHorizontal: Spacing.three, paddingTop: Spacing.four, gap: Spacing.four },
  bloqueTitulo: { gap: 2 },
  precio: {
    fontFamily: FontFamily.bold,
    fontSize: 26,
    lineHeight: 34,
    marginTop: Spacing.one,
  },
  stock: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    marginTop: -Spacing.two,
  },
  stockDot: { width: 7, height: 7, borderRadius: 4 },
  stockTxt: { fontFamily: FontFamily.medium },
  opcion: { gap: Spacing.two },
  fila: { flexDirection: "row", alignItems: "center", gap: Spacing.three },
  tallaChip: {
    minWidth: 56,
    height: 36,
    borderRadius: Radius.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.three,
  },
  tallaTxt: { fontFamily: FontFamily.semibold, fontSize: 14, lineHeight: 20 },
  publicoChip: { flexDirection: "row", gap: 6, borderWidth: 1 },
  colorAro: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  desc: { gap: Spacing.one },
  descTxt: { lineHeight: 22 },
  compra: {
    gap: Spacing.three,
    paddingTop: Spacing.four,
    borderTopWidth: 1,
  },
  stepperFila: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    borderRadius: Radius.pill,
    padding: 4,
  },
  boton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  botonOff: { opacity: 0.3 },
  cantidad: { minWidth: 24, textAlign: "center" },
  admin: {
    gap: Spacing.three,
    padding: Spacing.three,
    borderWidth: 1,
    borderRadius: Radius.lg,
  },
  adminTitulo: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
});