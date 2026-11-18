import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { ColorChip } from "@/components/color-chip";
import { PrimaryButton } from "@/components/primary-button";
import { TecladoSeguro } from "@/components/teclado-seguro";
import { TextField } from "@/components/text-field";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { FontFamily, Radius, Spacing } from "@/constants/theme";
import { useCatalogo } from "@/context/CatalogoContext";
import { useTheme } from "@/hooks/use-theme";
import { PUBLICOS } from "@/services/tallas";
import type { GrupoTallas, Publico, TallaOpcion } from "@/types/talla";

export type FiltrosState = {
  /** "" = todos. */
  publico: Publico | "";
  /** Cada talla va como "tipo:valor" ("ropa:M", "calzado:26") para no confundir "12 años" con "12 MX". */
  tallas: string[];
  colores: string[];
  precioMin: string;
  precioMax: string;
  orden: string;
};

export const FILTROS_VACIOS: FiltrosState = {
  publico: "",
  tallas: [],
  colores: [],
  precioMin: "",
  precioMax: "",
  orden: "-creado",
};

// Tallas de un grupo según el público elegido (sin repetir; "" = adulto e infantil).
function opcionesDe(grupo: GrupoTallas, publico: Publico | ""): TallaOpcion[] {
  const lista = publico
    ? grupo.publicos[publico]
    : [...grupo.publicos.adulto, ...grupo.publicos.infantil];
  return lista.filter((o, i) => lista.findIndex((x) => x.valor === o.valor) === i);
}
const ORDENES = [
  { label: "Más recientes", value: "-creado" },
  { label: "Precio: menor a mayor", value: "precio" },
  { label: "Precio: mayor a menor", value: "-precio" },
  { label: "Nombre A-Z", value: "nombre" },
];

// Deja solo números y un punto decimal (máx. 2 decimales). Las comas se ignoran:
// "1,500" -> "1500", ",," -> "", "1.5.5" -> "1.55".
function limpiarPrecio(texto: string): string {
  const s = texto.replace(/[^0-9.]/g, "");
  const [entero, ...resto] = s.split(".");
  const ent = entero.slice(0, 7);
  return resto.length ? `${ent}.${resto.join("").slice(0, 2)}` : ent;
}

// Al aplicar, quita un punto suelto al final ("15." -> "15", "." -> "").
function normalizarPrecio(texto: string): string {
  const s = texto.replace(/\.$/, "");
  return s === "" || s === "." ? "" : s;
}

type Props = {
  visible: boolean;
  inicial: FiltrosState;
  onClose: () => void;
  onApply: (f: FiltrosState) => void;
};

function Chip({
  label,
  activo,
  onPress,
}: {
  label: string;
  activo: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: activo }}
    >
      <ThemedView
        type="backgroundElement"
        style={[styles.chip, activo && { backgroundColor: theme.primary }]}
      >
        <ThemedText
          type="small"
          style={
            activo
              ? [styles.chipTextoActivo, { color: theme.onPrimary }]
              : undefined
          }
        >
          {label}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

export function FiltrosModal({ visible, inicial, onClose, onApply }: Props) {
  const theme = useTheme();
  const { colores, tallas } = useCatalogo();
  const [f, setF] = useState<FiltrosState>(inicial);

  // Al cambiar el público se quitan las tallas que ya no aplican.
  const cambiarPublico = (publico: Publico | "") =>
    setF((p) => {
      const permitidas = new Set(
        tallas.flatMap((g) => opcionesDe(g, publico).map((o) => `${g.tipo}:${o.valor}`)),
      );
      return { ...p, publico, tallas: p.tallas.filter((t) => permitidas.has(t)) };
    });

  const toggleTalla = (t: string) =>
    setF((p) => ({
      ...p,
      tallas: p.tallas.includes(t)
        ? p.tallas.filter((x) => x !== t)
        : [...p.tallas, t],
    }));

  const min = normalizarPrecio(f.precioMin);
  const max = normalizarPrecio(f.precioMax);
  const errorPrecio =
    min !== "" && max !== "" && Number(min) > Number(max)
      ? "El mínimo no puede ser mayor que el máximo."
      : undefined;

  const aplicar = () => {
    if (errorPrecio) return;
    onApply({ ...f, precioMin: min, precioMax: max });
  };

  const toggleColor = (c: string) =>
    setF((p) => ({
      ...p,
      colores: p.colores.includes(c)
        ? p.colores.filter((x) => x !== c)
        : [...p.colores, c],
    }));

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
      onShow={() => setF(inicial)}
    >
      <TecladoSeguro offset={0}>
        <View style={styles.backdrop}>
          <Pressable style={styles.flex} onPress={onClose} />
          <View style={[styles.sheet, { backgroundColor: theme.background }]}>
            <View style={[styles.asa, { backgroundColor: theme.borderStrong }]} />
            <View style={styles.header}>
              <ThemedText type="subtitle">Filtros</ThemedText>
              <Pressable onPress={() => setF(FILTROS_VACIOS)} hitSlop={8}>
                <ThemedText type="small" style={styles.limpiar}>
                  Limpiar
                </ThemedText>
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={styles.body}
              keyboardShouldPersistTaps="handled"
            >
              <ThemedText type="smallBold">¿Para quién?</ThemedText>
              <View style={styles.row}>
                <Chip
                  label="Todos"
                  activo={f.publico === ""}
                  onPress={() => cambiarPublico("")}
                />
                {PUBLICOS.map((p) => (
                  <Chip
                    key={p.valor}
                    label={p.nombre}
                    activo={f.publico === p.valor}
                    onPress={() => cambiarPublico(p.valor)}
                  />
                ))}
              </View>

              {tallas.map((grupo) => {
                const opciones = opcionesDe(grupo, f.publico);
                if (opciones.length === 0) return null;
                return (
                  <View key={grupo.tipo} style={styles.grupo}>
                    <ThemedText type="smallBold">
                      {grupo.tipo === "unitalla" ? "Otros" : `Talla de ${grupo.nombre.toLowerCase()}`}
                    </ThemedText>
                    <View style={styles.row}>
                      {opciones.map((o) => {
                        const clave = `${grupo.tipo}:${o.valor}`;
                        return (
                          <Chip
                            key={clave}
                            label={o.nombre}
                            activo={f.tallas.includes(clave)}
                            onPress={() => toggleTalla(clave)}
                          />
                        );
                      })}
                    </View>
                  </View>
                );
              })}

              <ThemedText type="smallBold">Color</ThemedText>
              <View style={styles.row}>
                {colores.map((c) => (
                  <ColorChip
                    key={c.valor}
                    color={c}
                    activo={f.colores.includes(c.valor)}
                    onPress={() => toggleColor(c.valor)}
                  />
                ))}
              </View>

              <ThemedText type="smallBold">Precio</ThemedText>
              <View style={styles.row}>
                <View style={styles.flex}>
                  <TextField
                    label="Mínimo"
                    value={f.precioMin}
                    onChangeText={(t) =>
                      setF((p) => ({ ...p, precioMin: limpiarPrecio(t) }))
                    }
                    keyboardType="decimal-pad"
                    maxLength={10}
                    placeholder="0"
                  />
                </View>
                <View style={styles.flex}>
                  <TextField
                    label="Máximo"
                    value={f.precioMax}
                    onChangeText={(t) =>
                      setF((p) => ({ ...p, precioMax: limpiarPrecio(t) }))
                    }
                    keyboardType="decimal-pad"
                    maxLength={10}
                    placeholder="1000"
                    error={errorPrecio}
                  />
                </View>
              </View>

              <ThemedText type="smallBold">Ordenar por</ThemedText>
              <View style={styles.row}>
                {ORDENES.map((o) => (
                  <Chip
                    key={o.value}
                    label={o.label}
                    activo={f.orden === o.value}
                    onPress={() => setF((p) => ({ ...p, orden: o.value }))}
                  />
                ))}
              </View>
            </ScrollView>

            <View style={[styles.footer, { borderTopColor: theme.border }]}>
              <PrimaryButton
                title="Aplicar filtros"
                onPress={aplicar}
                disabled={!!errorPrecio}
              />
            </View>
          </View>
        </View>
      </TecladoSeguro>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)" },
  sheet: {
    maxHeight: "85%",
    borderTopLeftRadius: Radius.xl + 4,
    borderTopRightRadius: Radius.xl + 4,
    paddingTop: Spacing.two,
  },
  asa: {
    alignSelf: "center",
    width: 40,
    height: 5,
    borderRadius: 3,
    marginBottom: Spacing.two,
  },
  limpiar: { fontFamily: FontFamily.semibold, textDecorationLine: "underline" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.three,
  },
  body: { padding: Spacing.three, gap: Spacing.three },
  row: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.two },
  grupo: { gap: Spacing.two },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
  },
  chipTextoActivo: { fontFamily: FontFamily.semibold },
  footer: { padding: Spacing.three, borderTopWidth: 1 },
});