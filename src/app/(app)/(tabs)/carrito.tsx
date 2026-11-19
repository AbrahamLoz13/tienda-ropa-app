import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ColorDot } from "@/components/color-dot";
import { aviso } from "@/components/dialogo";
import { PrimaryButton } from "@/components/primary-button";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { EmptyState, LogoBar, ScreenTitle } from "@/components/ui-closetly";
import { FontFamily, Radius, Shadow, Spacing, formatoPrecio } from "@/constants/theme";
import { useCart } from "@/context/CartContext";
import { useCatalogo } from "@/context/CatalogoContext";
import { useTheme } from "@/hooks/use-theme";
import {
  cambiarCantidad,
  comprar,
  getCarrito,
  quitarDelCarrito,
  vaciarCarrito,
} from "@/services/carrito";
import { textoTalla } from "@/services/tallas";
import type { Carrito } from "@/types/carrito";

export default function CarritoScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { setPiezas } = useCart();

  const [carrito, setCarrito] = useState<Carrito | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [ocupado, setOcupado] = useState<number | null>(null);
  const [comprando, setComprando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError(false);
      const c = await getCarrito();
      setCarrito(c);
      setPiezas(c.cantidad_total);
    } catch {
      setError(true);
    }
  }, [setPiezas]);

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

  const cambiar = async (id: number, cantidad: number) => {
    try {
      setOcupado(id);
      await cambiarCantidad(id, cantidad);
    } catch (e) {
      aviso(
        "Aviso",
        e instanceof Error ? e.message : "Intenta de nuevo.",
        undefined,
        "error",
      );
    } finally {
      await cargar();
      setOcupado(null);
    }
  };

  const quitar = async (id: number) => {
    try {
      setOcupado(id);
      await quitarDelCarrito(id);
    } catch {
      aviso("Error", "No se pudo quitar la prenda.", undefined, "error");
    } finally {
      await cargar();
      setOcupado(null);
    }
  };

  const confirmarVaciar = () => {
    aviso("Vaciar carrito", "¿Quitar todas las prendas del carrito?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Vaciar",
        style: "destructive",
        onPress: async () => {
          try {
            await vaciarCarrito();
          } catch {
            aviso("Error", "No se pudo vaciar el carrito.", undefined, "error");
          }
          await cargar();
        },
      },
    ]);
  };

  const confirmarCompra = () => {
    if (!carrito) return;
    aviso(
      "Confirmar compra",
      `${carrito.cantidad_total} ${carrito.cantidad_total === 1 ? "pieza" : "piezas"} por ${formatoPrecio(carrito.total)}.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Comprar",
          onPress: async () => {
            try {
              setComprando(true);
              const pedido = await comprar();
              aviso(
                "¡Compra realizada!",
                `Tu pedido #${pedido.id} por ${formatoPrecio(pedido.total)} quedó confirmado.`,
                [
                  { text: "Seguir comprando", style: "cancel" },
                  {
                    text: "Ver pedido",
                    onPress: () =>
                      router.push({
                        pathname: "/pedidos/[id]",
                        params: { id: String(pedido.id) },
                      }),
                  },
                ],
                "exito",
              );
            } catch (e) {
              aviso(
                "No se pudo completar la compra",
                e instanceof Error ? e.message : "Intenta de nuevo.",
                undefined,
                "error",
              );
            } finally {
              await cargar();
              setComprando(false);
            }
          },
        },
      ],
      "pregunta",
    );
  };

  const items = carrito?.items ?? [];

  // Solo lectura: nombre y muestra del color para mostrar en cada prenda.
  const { colorPorValor, colores } = useCatalogo();
  const piezasTxt = `${carrito?.cantidad_total ?? 0} ${carrito?.cantidad_total === 1 ? "pieza" : "piezas"}`;

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={["top"]}>
        <LogoBar />
        <ScreenTitle
          title="Carrito"
          right={
            items.length > 0 ? (
              <Pressable
                onPress={confirmarVaciar}
                hitSlop={8}
                accessibilityRole="button"
                style={styles.vaciar}
              >
                <Ionicons name="trash-outline" size={16} color={theme.textSecondary} />
                <ThemedText type="small" themeColor="textSecondary">
                  Vaciar
                </ThemedText>
              </Pressable>
            ) : undefined
          }
        />

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={theme.text} />
          </View>
        ) : error && !carrito ? (
          <EmptyState
            icon="cloud-offline-outline"
            title="No se pudo cargar el carrito."
            message="Revisa tu conexión e intenta de nuevo."
            actionLabel="Reintentar"
            onAction={() => {
              setLoading(true);
              cargar().finally(() => setLoading(false));
            }}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon="bag-handle-outline"
            title="Tu carrito está vacío."
            message="Agrega prendas desde el catálogo y aparecerán aquí."
            actionLabel="Ir al catálogo"
            onAction={() => router.push("/catalogo")}
          />
        ) : (
          <>
            <FlatList
              data={items}
              keyExtractor={(i) => String(i.id)}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={
                <ThemedText type="small" themeColor="textSecondary">
                  {piezasTxt} en tu carrito
                </ThemedText>
              }
              renderItem={({ item }) => {
                const bloqueado = ocupado === item.id || comprando;
                // El carrito manda el nombre del color ("Blanco"); se busca por valor o por nombre.
                const color =
                  colorPorValor(item.color) ??
                  colores.find((c) => c.nombre.toLowerCase() === item.color.toLowerCase());
                return (
                  <View
                    style={[
                      styles.fila,
                      { backgroundColor: theme.card, borderColor: theme.border },
                      bloqueado && styles.filaOcupada,
                    ]}
                  >
                    <View style={[styles.foto, { backgroundColor: theme.backgroundElement }]}>
                      {item.imagen ? (
                        <Image
                          source={{ uri: item.imagen }}
                          style={StyleSheet.absoluteFill}
                          contentFit="cover"
                        />
                      ) : (
                        <View style={styles.sinFoto}>
                          <Ionicons
                            name="image-outline"
                            size={22}
                            color={theme.textSecondary}
                          />
                        </View>
                      )}
                    </View>

                    <View style={styles.datos}>
                      <View style={styles.datosTop}>
                        <ThemedText type="smallBold" numberOfLines={2} style={styles.flex}>
                          {item.prenda_nombre}
                        </ThemedText>
                        <Pressable
                          onPress={() => quitar(item.id)}
                          disabled={bloqueado}
                          hitSlop={10}
                          accessibilityLabel="Quitar del carrito"
                        >
                          <Ionicons
                            name="trash-outline"
                            size={20}
                            color={theme.textSecondary}
                          />
                        </Pressable>
                      </View>

                      <View style={styles.variante}>
                        <View style={[styles.tag, { backgroundColor: theme.backgroundElement }]}>
                          <ThemedText type="caption">
                            {textoTalla(item.talla_nombre ?? item.talla)}
                          </ThemedText>
                        </View>
                        {item.publico === "infantil" ? (
                          <View style={[styles.tag, { backgroundColor: theme.backgroundElement }]}>
                            <ThemedText type="caption">Infantil</ThemedText>
                          </View>
                        ) : null}
                        <View style={[styles.tag, { backgroundColor: theme.backgroundElement }]}>
                          <ColorDot
                            hex={color?.hex ?? "#bdbdbd"}
                            multicolor={item.color === "multicolor"}
                            size={10}
                          />
                          <ThemedText type="caption">{color?.nombre ?? item.color}</ThemedText>
                        </View>
                      </View>

                      <View style={styles.datosBottom}>
                        <View>
                          <ThemedText style={styles.precio}>
                            {formatoPrecio(item.subtotal)}
                          </ThemedText>
                          {item.cantidad > 1 && (
                            <ThemedText type="caption" themeColor="textSecondary">
                              {formatoPrecio(item.precio)} c/u
                            </ThemedText>
                          )}
                        </View>
                        <View style={[styles.stepper, { backgroundColor: theme.backgroundElement }]}>
                          <Pressable
                            onPress={() => cambiar(item.id, item.cantidad - 1)}
                            disabled={bloqueado || item.cantidad <= 1}
                            hitSlop={6}
                            accessibilityLabel="Quitar una pieza"
                            style={[
                              styles.boton,
                              (bloqueado || item.cantidad <= 1) && styles.botonOff,
                            ]}
                          >
                            <Ionicons name="remove" size={16} color={theme.text} />
                          </Pressable>
                          {ocupado === item.id ? (
                            <ActivityIndicator size="small" color={theme.text} style={styles.cantidad} />
                          ) : (
                            <ThemedText type="smallBold" style={styles.cantidad}>
                              {item.cantidad}
                            </ThemedText>
                          )}
                          <Pressable
                            onPress={() => cambiar(item.id, item.cantidad + 1)}
                            disabled={bloqueado || item.cantidad >= item.stock}
                            hitSlop={6}
                            accessibilityLabel="Agregar una pieza"
                            style={[
                              styles.boton,
                              (bloqueado || item.cantidad >= item.stock) && styles.botonOff,
                            ]}
                          >
                            <Ionicons name="add" size={16} color={theme.text} />
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  </View>
                );
              }}
            />

            <View
              style={[
                styles.resumen,
                { backgroundColor: theme.card, borderColor: theme.border },
                Shadow.float,
              ]}
            >
              <View style={styles.totalFila}>
                <ThemedText type="small" themeColor="textSecondary">
                  Subtotal ({piezasTxt})
                </ThemedText>
                <ThemedText type="small">{formatoPrecio(carrito?.total ?? 0)}</ThemedText>
              </View>
              <View style={[styles.divisor, { backgroundColor: theme.border }]} />
              <View style={styles.totalFila}>
                <ThemedText type="heading">Total</ThemedText>
                <ThemedText style={styles.total}>{formatoPrecio(carrito?.total ?? 0)}</ThemedText>
              </View>
              <PrimaryButton
                title="Confirmar compra"
                icon="lock-closed-outline"
                onPress={confirmarCompra}
                loading={comprando}
              />
            </View>
          </>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  vaciar: { flexDirection: "row", alignItems: "center", gap: 4 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  list: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.one,
    paddingBottom: Spacing.four,
    gap: Spacing.three,
  },
  fila: {
    flexDirection: "row",
    gap: Spacing.three,
    padding: Spacing.two + 2,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  filaOcupada: { opacity: 0.6 },
  foto: {
    width: 92,
    height: 112,
    borderRadius: Radius.md,
    overflow: "hidden",
  },
  sinFoto: { flex: 1, alignItems: "center", justifyContent: "center" },
  datos: { flex: 1, justifyContent: "space-between", gap: Spacing.one },
  datosTop: { flexDirection: "row", gap: Spacing.two, alignItems: "flex-start" },
  variante: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.one + 2 },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
  },
  datosBottom: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  precio: { fontFamily: FontFamily.bold, fontSize: 15, lineHeight: 22 },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: Radius.pill,
    padding: 3,
  },
  boton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  botonOff: { opacity: 0.3 },
  cantidad: { minWidth: 26, textAlign: "center" },
  resumen: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.three,
    gap: Spacing.two + 2,
    borderTopLeftRadius: Radius.xl + 4,
    borderTopRightRadius: Radius.xl + 4,
    borderWidth: 1,
    borderBottomWidth: 0,
  },
  totalFila: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  divisor: { height: 1 },
  total: { fontFamily: FontFamily.bold, fontSize: 22, lineHeight: 30 },
});