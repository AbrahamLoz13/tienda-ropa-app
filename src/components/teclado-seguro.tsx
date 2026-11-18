import { HeaderHeightContext } from "expo-router/react-navigation";
import { useContext, type ReactNode } from "react";
import {
    KeyboardAvoidingView,
    StyleSheet,
    type StyleProp,
    type ViewStyle,
} from "react-native";

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /**
   * Espacio que hay arriba de este contenedor y que el teclado no debe contar.
   * Por defecto es la altura del encabezado de la pantalla (0 si no hay encabezado).
   * En ventanas Modal pasa 0, porque ocupan toda la pantalla.
   */
  offset?: number;
};

/**
 * Sube el contenido cuando aparece el teclado para que no tape los campos.
 * Con edge-to-edge (Android 15+ y Expo actual) el sistema ya no encoge la vista
 * por su cuenta, así que se usa "padding" en iOS y en Android.
 */
export function TecladoSeguro({ children, style, offset }: Props) {
  const alturaHeader = useContext(HeaderHeightContext) ?? 0;

  return (
    <KeyboardAvoidingView
      style={[styles.flex, style]}
      behavior="padding"
      keyboardVerticalOffset={offset ?? alturaHeader}
    >
      {children}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});