import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Stack, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { aviso } from "@/components/dialogo";
import { PrimaryButton } from "@/components/primary-button";
import { TecladoSeguro } from "@/components/teclado-seguro";
import { TextField } from "@/components/text-field";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { FontFamily, Radius, Spacing } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/hooks/use-theme";
import {
  actualizarCategoria,
  crearCategoria,
  eliminarCategoria,
  getCategorias,
  type CategoriaError,
} from "@/services/categorias";
import { TIPOS_TALLA } from "@/services/tallas";
import type { Categoria } from "@/types/categoria";
import type { TipoTalla } from "@/types/talla";

export default function PanelCategorias() {
  const theme = useTheme();
  const { isStaff } = useAuth();

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState<Categoria | null>(null);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [tipoTalla, setTipoTalla] = useState<TipoTalla>("ropa");
  const [imagenUri, setImagenUri] = useState<string | null>(null);
  const [imagenActual, setImagenActual] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError(false);
      setCategorias(await getCategorias());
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

  const abrirNueva = () => {
    setEditando(null);
    setNombre("");
    setDescripcion("");
    setTipoTalla("ropa");
    setImagenUri(null);
    setImagenActual(null);
    setErrors({});
    setModal(true);
  };

  const abrirEditar = (c: Categoria) => {
    setEditando(c);
    setNombre(c.nombre); 
    setDescripcion(c.descripcion ?? "");
    setTipoTalla(c.tipo_talla ?? "ropa");
    setImagenUri(null);
    setImagenActual(c.imagen ?? null);
    setErrors({});
    setModal(true);
  };

  const elegirImagen = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
    });
    if (!res.canceled) setImagenUri(res.assets[0].uri);
  };

  const guardar = async () => {
    if (nombre.trim().length < 2) {
      setErrors({ nombre: "Mínimo 2 caracteres." });
      return;
    }
    try {
      setSaving(true);
      setErrors({});
      const datos = {
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        tipo_talla: tipoTalla,
        imagenUri,
      };
      if (editando) await actualizarCategoria(editando.id, datos);
      else await crearCategoria(datos);
      setModal(false);
      await cargar();
    } catch (e) {
      if (e instanceof Error && e.message === "VALIDACION") {
        setErrors((e as CategoriaError).fields);
      } else {
        aviso(
          "Error",
          `No se pudo guardar.\n${e instanceof Error ? e.message : ""}`,
          undefined,
          "error",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const confirmarEliminar = () => {
    if (!editando) return;
    aviso(
      "Eliminar categoría",
      `¿Eliminar "${editando.nombre}"? No se puede deshacer.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await eliminarCategoria(editando.id);
              setModal(false);
              await cargar();
            } catch (e) {
              aviso(
                "No se pudo eliminar",
                e instanceof Error ? e.message : "Intenta de nuevo.",
                undefined,
                "error",
              );
            }
          },
        },
      ],
    );
  };

  if (!isStaff) {
    return (
      <ThemedView style={styles.center}>
        <Stack.Screen
          options={{
            headerShown: true,
            title: "Categorías",
            headerShadowVisible: false,
            headerBackButtonDisplayMode: "minimal",
            headerTintColor: theme.text,
            headerTitleStyle: { fontFamily: FontFamily.semibold },
          }}
        />
        <ThemedText>Solo los administradores pueden ver esto.</ThemedText>
      </ThemedView>
    );
  }

  const preview = imagenUri ?? imagenActual;

  return (
    <ThemedView style={styles.flex}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Administrar categorías",
          headerShadowVisible: false,
          headerBackButtonDisplayMode: "minimal",
          headerTintColor: theme.text,
          headerTitleStyle: { fontFamily: FontFamily.semibold },
          headerRight: () => (
            <Pressable
              onPress={abrirNueva}
              hitSlop={10}
              accessibilityLabel="Nueva categoría"
            >
              <Ionicons name="add-circle-outline" size={28} color={theme.text} />
            </Pressable>
          ),
        }}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.text} />
        </View>
      ) : error && categorias.length === 0 ? (
        <View style={styles.center}>
          <ThemedText>No se pudieron cargar las categorías.</ThemedText>
          <View style={styles.retry}>
            <PrimaryButton
              title="Reintentar"
              onPress={() => {
                setLoading(true);
                cargar().finally(() => setLoading(false));
              }}
            />
          </View>
        </View>
      ) : (
        <FlatList
          data={categorias}
          keyExtractor={(c) => String(c.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => abrirEditar(item)}
              accessibilityRole="button"
            >
              <ThemedView
                type="backgroundElement"
                style={[
                  styles.fila,
                  { backgroundColor: theme.card, borderColor: theme.border },
                ]}
              >
                {item.imagen ? (
                  <Image
                    source={{ uri: item.imagen }}
                    style={[styles.miniatura, { backgroundColor: theme.backgroundElement }]}
                    contentFit="cover"
                  />
                ) : (
                  <View
                    style={[
                      styles.miniatura,
                      styles.sinFoto,
                      { backgroundColor: theme.backgroundElement },
                    ]}
                  >
                    <Ionicons
                      name="image-outline"
                      size={20}
                      color={theme.textSecondary}
                    />
                  </View>
                )}
                <View style={styles.datos}>
                  <ThemedText type="smallBold">{item.nombre}</ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary">
                    Tallas: {TIPOS_TALLA.find((t) => t.valor === item.tipo_talla)?.nombre ?? "Ropa"}
                  </ThemedText>
                  {item.descripcion ? (
                    <ThemedText
                      type="small"
                      themeColor="textSecondary"
                      numberOfLines={1}
                    >
                      {item.descripcion}
                    </ThemedText>
                  ) : null}
                </View>
                <View style={[styles.editar, { backgroundColor: theme.backgroundElement }]}>
                  <Ionicons name="create-outline" size={18} color={theme.text} />
                </View>
              </ThemedView>
            </Pressable>
          )}
          ListEmptyComponent={
            <ThemedText themeColor="textSecondary" style={styles.empty}>
              Todavía no hay categorías. Toca el + para crear una.
            </ThemedText>
          }
        />
      )}

      <Modal
        visible={modal}
        animationType="slide"
        transparent
        onRequestClose={() => setModal(false)}
      >
        <TecladoSeguro offset={0}>
          <View style={styles.backdrop}>
            <Pressable style={styles.flex} onPress={() => setModal(false)} />
            <View style={[styles.sheet, { backgroundColor: theme.background }]}>
              <View style={[styles.asa, { backgroundColor: theme.borderStrong }]} />
              <ScrollView
                contentContainerStyle={styles.sheetContent}
                keyboardShouldPersistTaps="handled"
              >
                <ThemedText type="subtitle">
                  {editando ? "Editar categoría" : "Nueva categoría"}
                </ThemedText>

                <View style={styles.block}>
                  <ThemedText type="smallBold">Foto de la categoría</ThemedText>
                  <Pressable
                    onPress={elegirImagen}
                    accessibilityRole="button"
                    accessibilityLabel="Elegir foto"
                  >
                    <ThemedView
                      type="backgroundElement"
                      style={[
                        styles.photo,
                        !preview && { borderWidth: 1.5, borderStyle: "dashed", borderColor: theme.borderStrong },
                      ]}
                    >
                      {preview ? (
                        <Image
                          source={{ uri: preview }}
                          style={StyleSheet.absoluteFill}
                          contentFit="cover"
                        />
                      ) : (
                        <View style={styles.photoEmpty}>
                          <Ionicons
                            name="camera-outline"
                            size={32}
                            color={theme.textSecondary}
                          />
                          <ThemedText type="small" themeColor="textSecondary">
                            Elegir de la galería
                          </ThemedText>
                        </View>
                      )}
                    </ThemedView>
                  </Pressable>
                  {preview ? (
                    <ThemedText type="small" themeColor="textSecondary">
                      Toca la foto para cambiarla.
                    </ThemedText>
                  ) : null}
                  {errors.imagen ? (
                    <ThemedText type="small" style={[styles.error, { color: theme.danger }]}>
                      {errors.imagen}
                    </ThemedText>
                  ) : null}
                </View>

                <TextField
                  label="Nombre"
                  value={nombre}
                  onChangeText={setNombre}
                  editable={!saving}
                  error={errors.nombre}
                />
                <TextField
                  label="Descripción (opcional)"
                  value={descripcion}
                  onChangeText={setDescripcion}
                  editable={!saving}
                  error={errors.descripcion}
                />

                <View style={styles.block}>
                  <ThemedText type="smallBold">Tipo de talla</ThemedText>
                  {TIPOS_TALLA.map((t) => {
                    const activo = tipoTalla === t.valor;
                    return (
                      <Pressable
                        key={t.valor}
                        onPress={() => setTipoTalla(t.valor)}
                        disabled={saving}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: activo }}
                        style={[
                          styles.opcion,
                          {
                            borderColor: activo ? theme.text : theme.border,
                            backgroundColor: activo ? theme.backgroundElement : "transparent",
                          },
                        ]}
                      >
                        <Ionicons
                          name={activo ? "radio-button-on" : "radio-button-off"}
                          size={20}
                          color={theme.text}
                        />
                        <View style={styles.datos}>
                          <ThemedText type="smallBold">{t.nombre}</ThemedText>
                          <ThemedText type="caption" themeColor="textSecondary">
                            {t.ayuda}
                          </ThemedText>
                        </View>
                      </Pressable>
                    );
                  })}
                  {editando && editando.tipo_talla !== tipoTalla ? (
                    <ThemedText type="small" style={{ color: theme.danger }}>
                      Las prendas que ya tiene esta categoría conservan su talla; si ya no aplica, tendrás que editarlas.
                    </ThemedText>
                  ) : null}
                  {errors.tipo_talla ? (
                    <ThemedText type="small" style={[styles.error, { color: theme.danger }]}>
                      {errors.tipo_talla}
                    </ThemedText>
                  ) : null}
                </View>
                {errors.non_field_errors ? (
                  <ThemedText type="small" style={[styles.error, { color: theme.danger }]}>
                    {errors.non_field_errors}
                  </ThemedText>
                ) : null}

                <PrimaryButton
                  title={editando ? "Guardar cambios" : "Crear categoría"}
                  onPress={guardar}
                  loading={saving}
                />
                {editando && (
                  <Pressable
                    onPress={confirmarEliminar}
                    disabled={saving}
                    style={[styles.delete, { backgroundColor: theme.dangerSoft }]}
                    accessibilityRole="button"
                  >
                    <Ionicons name="trash-outline" size={18} color={theme.danger} />
                    <ThemedText style={[styles.deleteText, { color: theme.danger }]}>
                      Eliminar categoría
                    </ThemedText>
                  </Pressable>
                )}
              </ScrollView>
            </View>
          </View>
        </TecladoSeguro>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.three,
  },
  retry: { width: 180 },
  list: { padding: Spacing.three, gap: Spacing.two },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    padding: Spacing.two + 2,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  miniatura: { width: 64, height: 64, borderRadius: Radius.md },
  editar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  sinFoto: { alignItems: "center", justifyContent: "center" },
  datos: { flex: 1, gap: 2 },
  empty: { textAlign: "center", marginTop: Spacing.five },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)" },
  sheet: {
    maxHeight: "90%",
    borderTopLeftRadius: Radius.xl + 4,
    borderTopRightRadius: Radius.xl + 4,
    paddingTop: Spacing.two,
  },
  asa: {
    alignSelf: "center",
    width: 40,
    height: 5,
    borderRadius: 3,
  },
  sheetContent: {
    padding: Spacing.three,
    paddingBottom: Spacing.five,
    gap: Spacing.three,
  },
  block: { gap: Spacing.two },
  opcion: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  photo: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: Radius.lg,
    overflow: "hidden",
  },
  photoEmpty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
  },
  error: {},
  delete: {
    height: 52,
    borderRadius: Radius.pill,
    flexDirection: "row",
    gap: Spacing.two,
    justifyContent: "center",
    alignItems: "center",
  },
  deleteText: { fontFamily: FontFamily.semibold, fontSize: 15, lineHeight: 20 },
});