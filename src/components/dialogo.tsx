import { Ionicons } from "@expo/vector-icons";
import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type ComponentProps,
    type ReactNode,
} from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";

import { PrimaryButton } from "@/components/primary-button";
import { ThemedText } from "@/components/themed-text";
import { Radius, Shadow, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

/** Igual que los botones de Alert.alert. */
export type BotonDialogo = {
  text: string;
  style?: "default" | "cancel" | "destructive";
  onPress?: () => void;
};

/** Define el ícono y su color. */
export type TipoDialogo =
  | "info"
  | "exito"
  | "carrito"
  | "pregunta"
  | "error"
  | "peligro";

type Dialogo = {
  titulo: string;
  mensaje?: string;
  botones: BotonDialogo[];
  tipo: TipoDialogo;
};

const ICONOS: Record<TipoDialogo, ComponentProps<typeof Ionicons>["name"]> = {
  info: "information-circle-outline",
  exito: "checkmark-circle",
  carrito: "bag-check-outline",
  pregunta: "help-circle-outline",
  error: "alert-circle-outline",
  peligro: "trash-outline",
};

// --- Acceso desde cualquier archivo, igual que Alert.alert ---
let mostrarGlobal: ((d: Dialogo) => void) | null = null;

/**
 * Muestra un aviso con el diseño de Closetly.
 * Recibe lo mismo que Alert.alert(titulo, mensaje, botones) y, opcionalmente,
 * el tipo de aviso para elegir el ícono.
 */
export function aviso(
  titulo: string,
  mensaje?: string,
  botones?: BotonDialogo[],
  tipo?: TipoDialogo,
) {
  const d: Dialogo = {
    titulo,
    mensaje,
    botones: botones && botones.length > 0 ? botones : [{ text: "Entendido" }],
    tipo: tipo ?? (botones?.some((b) => b.style === "destructive") ? "peligro" : "info"),
  };
  if (mostrarGlobal) mostrarGlobal(d);
  else console.warn("DialogoProvider no está montado:", titulo);
}

/** Va en el _layout principal, una sola vez, alrededor de toda la app. */
export function DialogoProvider({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const [actual, setActual] = useState<Dialogo | null>(null);
  const actualRef = useRef<Dialogo | null>(null);
  // El último aviso mostrado se sigue dibujando mientras se desvanece al cerrar.
  const ultimo = useRef<Dialogo | null>(null);
  if (actual) ultimo.current = actual;
  const visible = actual ?? ultimo.current;
  const cola = useRef<Dialogo[]>([]);

  const mostrar = useCallback((d: Dialogo) => {
    // Si ya hay uno abierto, el nuevo espera su turno.
    if (actualRef.current) {
      cola.current.push(d);
      return;
    }
    actualRef.current = d;
    setActual(d);
  }, []);

  useEffect(() => {
    mostrarGlobal = mostrar;
    return () => {
      if (mostrarGlobal === mostrar) mostrarGlobal = null;
    };
  }, [mostrar]);

  // Cierra el aviso actual, pasa al siguiente de la cola y luego ejecuta el botón.
  // (Así, si el botón abre otro aviso, ese aparece enseguida.)
  const elegir = (boton?: BotonDialogo) => {
    const siguiente = cola.current.shift() ?? null;
    actualRef.current = siguiente;
    setActual(siguiente);
    boton?.onPress?.();
  };

  // Botón "atrás" de Android: equivale a Cancelar (o al único botón que haya).
  const alCerrar = () => {
    if (!actual) return;
    const cancelar = actual.botones.find((b) => b.style === "cancel");
    if (cancelar) elegir(cancelar);
    else if (actual.botones.length === 1) elegir(actual.botones[0]);
  };

  // Acciones primero y "Cancelar" hasta abajo.
  const ordenados = visible
    ? [
        ...visible.botones.filter((b) => b.style !== "cancel"),
        ...visible.botones.filter((b) => b.style === "cancel"),
      ]
    : [];

  const rojo = visible?.tipo === "error" || visible?.tipo === "peligro";
  const colorIcono = rojo ? theme.danger : theme.text;
  const fondoIcono = rojo ? theme.dangerSoft : theme.backgroundElement;

  return (
    <>
      {children}
      <Modal
        visible={actual !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={alCerrar}
      >
        <View style={styles.fondo}>
          {/* Tocar fuera no cierra: igual que un aviso del sistema, hay que elegir. */}
          <Pressable style={StyleSheet.absoluteFill} onPress={() => {}} accessible={false} />
          {visible ? (
            <View
              style={[
                styles.tarjeta,
                { backgroundColor: theme.card, borderColor: theme.border },
                Shadow.float,
              ]}
              accessibilityViewIsModal
              accessibilityRole="alert"
            >
              <View style={[styles.icono, { backgroundColor: fondoIcono }]}>
                <Ionicons name={ICONOS[visible.tipo]} size={30} color={colorIcono} />
              </View>

              <ThemedText type="heading" style={styles.titulo}>
                {visible.titulo}
              </ThemedText>
              {visible.mensaje ? (
                <ThemedText type="small" themeColor="textSecondary" style={styles.mensaje}>
                  {visible.mensaje}
                </ThemedText>
              ) : null}

              <View style={styles.botones}>
                {ordenados.map((b, i) => (
                  <PrimaryButton
                    key={`${i}-${b.text}`}
                    title={b.text}
                    onPress={() => actual && elegir(b)}
                    variant={
                      b.style === "destructive"
                        ? "danger"
                        : b.style === "cancel"
                          ? "outline"
                          : i === 0
                            ? "primary"
                            : "secondary"
                    }
                    style={styles.boton}
                  />
                ))}
              </View>
            </View>
          ) : null}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.four,
  },
  tarjeta: {
    width: "100%",
    maxWidth: 380,
    borderRadius: Radius.xl + 4,
    borderWidth: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.three,
    alignItems: "center",
  },
  icono: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.three,
  },
  titulo: { textAlign: "center" },
  mensaje: { textAlign: "center", marginTop: Spacing.one, lineHeight: 21 },
  botones: { alignSelf: "stretch", gap: Spacing.two, marginTop: Spacing.four },
  boton: { height: 50 },
});