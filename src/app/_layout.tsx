import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { useColorScheme } from "react-native";

import { DialogoProvider } from "@/components/dialogo";
import { Colors, FontFamily } from "@/constants/theme";
import { AuthProvider } from "@/context/AuthContext";
import { SettingsProvider } from "@/context/SettingsContext";

// Colores de navegación (encabezados nativos) alineados con la paleta de Closetly.
const ClaroCloset = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.light.primary,
    background: Colors.light.background,
    card: Colors.light.background,
    text: Colors.light.text,
    border: Colors.light.border,
  },
};

const OscuroCloset = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.dark.primary,
    background: Colors.dark.background,
    card: Colors.dark.background,
    text: Colors.dark.text,
    border: Colors.dark.border,
  },
};

export default function RootLayout() {
  const scheme = useColorScheme();

  // Solo presentación: tipografía de la marca. Si falla, se usa la del sistema.
  const [fuentesListas, errorFuentes] = useFonts({
    [FontFamily.regular]: require("../../assets/fonts/Poppins-Regular.ttf"),
    [FontFamily.medium]: require("../../assets/fonts/Poppins-Medium.ttf"),
    [FontFamily.semibold]: require("../../assets/fonts/Poppins-SemiBold.ttf"),
    [FontFamily.bold]: require("../../assets/fonts/Poppins-Bold.ttf"),
  });

  if (!fuentesListas && !errorFuentes) return null;

  return (
    <ThemeProvider value={scheme === "dark" ? OscuroCloset : ClaroCloset}>
      <AuthProvider>
        <SettingsProvider>
          {/* Avisos con el diseño de Closetly (reemplazan a Alert.alert) */}
          <DialogoProvider>
            <Stack screenOptions={{ headerShown: false }} />
          </DialogoProvider>
        </SettingsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}