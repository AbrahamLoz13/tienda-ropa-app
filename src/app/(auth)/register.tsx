import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BrandLogo } from "@/components/brand-logo";
import { aviso } from "@/components/dialogo";
import { PrimaryButton } from "@/components/primary-button";
import { TecladoSeguro } from "@/components/teclado-seguro";
import { TextField } from "@/components/text-field";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { FontFamily, Spacing } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { register, type ValidationError } from "@/services/auth";

// Revisión rápida en el teléfono: la contraseña no debe contener el usuario ni el
// inicio del correo (o al revés). El backend hace una revisión más completa.
function pareceDato(password: string, datos: string[]): boolean {
  const limpiar = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, "");
  const p = limpiar(password);
  return datos.some((d) => {
    const x = limpiar(d);
    return x.length >= 3 && (p.includes(x) || x.includes(p));
  });
}

export default function RegisterScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validar = () => {
    const e: Record<string, string> = {};
    const usuario = username.trim();
    if (!usuario) e.username = "Ingresa un nombre de usuario.";
    else if (usuario.length < 3)
      e.username = "El usuario debe tener al menos 3 caracteres.";
    else if (usuario.length > 20)
      e.username = "El usuario no puede tener más de 20 caracteres.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      e.email = "Ingresa un correo válido.";
    if (password.length < 8) e.password = "Mínimo 8 caracteres.";
    else if (pareceDato(password, [usuario, email.trim().split("@")[0]]))
      e.password = "La contraseña se parece demasiado a tu usuario o correo.";
    if (confirm !== password) e.confirm = "Las contraseñas no coinciden.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validar()) return;
    try {
      setLoading(true);
      const token = await register(username.trim(), email.trim(), password);
      await signIn(token);
    } catch (err) {
      if (err instanceof Error && err.message === "VALIDACION") {
        setErrors((err as ValidationError).fields);
      } else {
        aviso("Error", "No se pudo conectar con el servidor.", undefined, "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <TecladoSeguro>
          <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.brand}>
              <BrandLogo variant="stacked" size={110} />
            </View>

            <View style={styles.encabezado}>
              <ThemedText type="subtitle" style={styles.title}>
                Crear cuenta
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Regístrate para guardar tus favoritos y comprar más rápido.
              </ThemedText>
            </View>

            <TextField
              label="Usuario"
              icon="person-outline"
              placeholder="Tu nombre de usuario"
              value={username}
              onChangeText={setUsername}
              maxLength={20}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
              error={errors.username}
            />
            <TextField
              label="Correo"
              icon="mail-outline"
              placeholder="tucorreo@ejemplo.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              editable={!loading}
              error={errors.email}
            />
            <TextField
              label="Contraseña"
              icon="lock-closed-outline"
              placeholder="Mínimo 8 caracteres"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!loading}
              error={errors.password}
            />
            <TextField
              label="Confirmar contraseña"
              icon="lock-closed-outline"
              placeholder="Repite tu contraseña"
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
              editable={!loading}
              error={errors.confirm}
            />

            <PrimaryButton
              title="Registrarme"
              onPress={handleRegister}
              loading={loading}
              style={styles.boton}
            />

            <View style={styles.footer}>
              <ThemedText type="small" themeColor="textSecondary">
                ¿Ya tienes cuenta?
              </ThemedText>
              <Pressable onPress={() => router.replace("/login")} hitSlop={8}>
                <ThemedText type="small" style={styles.footerLink}>
                  Inicia sesión
                </ThemedText>
              </Pressable>
            </View>
          </ScrollView>
        </TecladoSeguro>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
    gap: Spacing.three,
    maxWidth: 520,
    width: "100%",
    alignSelf: "center",
  },
  brand: { alignItems: "center", marginBottom: Spacing.two },
  encabezado: { gap: Spacing.one, marginBottom: Spacing.one },
  title: { fontSize: 28, lineHeight: 36 },
  boton: { marginTop: Spacing.two },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.one + 2,
    marginTop: Spacing.one,
  },
  footerLink: { fontFamily: FontFamily.semibold, textDecorationLine: "underline" },
});