import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BrandLogo } from "@/components/brand-logo";
import { AuthPalette } from "@/constants/auth-palette";
import { Colors, FontFamily, Radius, Spacing } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { login } from "@/services/auth";

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const c = AuthPalette[useColorScheme() === "dark" ? "dark" : "light"];

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [verPass, setVerPass] = useState(false);
  const [foco, setFoco] = useState<"user" | "pass" | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const passRef = useRef<ComponentRef<typeof TextInput>>(null);

  const handleLogin = async () => {
    if (loading) return;
    if (!username.trim() || !password) {
      setError("Ingresa tu usuario y contraseña.");
      return;
    }
    try {
      setError("");
      setLoading(true);
      const token = await login(username.trim(), password);
      await signIn(token);
    } catch (e) {
      const credenciales = e instanceof Error && e.message === "CREDENCIALES";
      setError(
        credenciales
          ? "Usuario o contraseña incorrectos."
          : "No se pudo conectar con el servidor.",
      );
    } finally {
      setLoading(false);
    }
  };

  const esquema = useColorScheme() === "dark" ? "dark" : "light";
  const fondo = Colors[esquema].background;

  const borde = (campo: "user" | "pass") => ({
    borderColor: foco === campo ? c.borderFocus : c.border,
    backgroundColor: c.field,
  });

  return (
    <View style={[styles.flex, { backgroundColor: fondo }]}>
      <SafeAreaView style={styles.flex}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.brand}>
              <BrandLogo variant="stacked" size={150} />
            </View>

            <View style={styles.encabezado}>
              <Text style={[styles.title, { color: c.text }]}>Iniciar sesión</Text>
              <Text style={[styles.desc, { color: c.muted }]}>
                Accede a tu cuenta y disfruta de una experiencia personalizada
              </Text>
            </View>

            <View style={styles.form}>
              <View style={[styles.campo, borde("user")]}>
                <Ionicons
                  name="person-outline"
                  size={20}
                  color={foco === "user" ? c.text : c.muted}
                />
                <TextInput
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                  returnKeyType="next"
                  onSubmitEditing={() => passRef.current?.focus()}
                  onFocus={() => setFoco("user")}
                  onBlur={() => setFoco(null)}
                  placeholder="Usuario"
                  placeholderTextColor={c.muted}
                  style={[styles.input, { color: c.text }]}
                />
              </View>

              <View style={[styles.campo, borde("pass")]}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={foco === "pass" ? c.text : c.muted}
                />
                <TextInput
                  ref={passRef}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!verPass}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                  returnKeyType="go"
                  onSubmitEditing={handleLogin}
                  onFocus={() => setFoco("pass")}
                  onBlur={() => setFoco(null)}
                  placeholder="Contraseña"
                  placeholderTextColor={c.muted}
                  style={[styles.input, { color: c.text }]}
                />
                <Pressable
                  onPress={() => setVerPass((v) => !v)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={
                    verPass ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                >
                  <Ionicons
                    name={verPass ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={c.muted}
                  />
                </Pressable>
              </View>

              {error ? (
                <View style={[styles.errorBox, { backgroundColor: c.errorBg }]}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={18}
                    color={c.error}
                  />
                  <Text style={[styles.errorText, { color: c.error }]}>
                    {error}
                  </Text>
                </View>
              ) : null}

              <Pressable
                onPress={handleLogin}
                disabled={loading}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.button,
                  { backgroundColor: c.button },
                  (pressed || loading) && styles.dim,
                ]}
              >
                {loading ? (
                  <ActivityIndicator color={c.buttonText} />
                ) : (
                  <Text style={[styles.buttonText, { color: c.buttonText }]}>
                    Iniciar sesión
                  </Text>
                )}
              </Pressable>

              <View style={styles.divisor}>
                <View style={[styles.linea, { backgroundColor: c.border }]} />
                <Text style={[styles.divisorTxt, { color: c.muted }]}>
                  ¿Aún no tienes cuenta?
                </Text>
                <View style={[styles.linea, { backgroundColor: c.border }]} />
              </View>

              <Pressable
                onPress={() => router.push("/register")}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.button,
                  styles.outline,
                  { borderColor: c.text },
                  pressed && styles.dim,
                ]}
              >
                <Text style={[styles.buttonText, { color: c.text }]}>
                  Registrarme
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
    maxWidth: 520,
    width: "100%",
    alignSelf: "center",
  },
  brand: { alignItems: "center", marginBottom: Spacing.four },
  encabezado: { gap: Spacing.one, marginBottom: Spacing.four },
  title: { fontFamily: FontFamily.bold, fontSize: 28, lineHeight: 36, letterSpacing: -0.5 },
  desc: { fontFamily: FontFamily.regular, fontSize: 15, lineHeight: 22 },
  form: { gap: Spacing.three },
  campo: {
    height: 54,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two + 2,
  },
  input: { flex: 1, minWidth: 0, height: 52, fontFamily: FontFamily.regular, fontSize: 15 },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    padding: Spacing.three - 4,
    borderRadius: Radius.md,
  },
  errorText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18 },
  button: {
    height: 54,
    borderRadius: Radius.pill,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.one,
  },
  outline: { borderWidth: 1.5, marginTop: 0 },
  buttonText: { fontFamily: FontFamily.semibold, fontSize: 16, lineHeight: 22 },
  dim: { opacity: 0.65 },
  divisor: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    marginTop: Spacing.three,
  },
  linea: { flex: 1, height: 1 },
  divisorTxt: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18 },
});