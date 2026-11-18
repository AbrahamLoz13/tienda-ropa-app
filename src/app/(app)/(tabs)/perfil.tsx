import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "@/components/primary-button";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { LogoBar, MenuGroup, MenuRow } from "@/components/ui-closetly";
import { FontFamily, Radius, Shadow, Spacing } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/hooks/use-theme";

export default function Perfil() {
  const router = useRouter();
  const theme = useTheme();
  const { user, isStaff, signOut } = useAuth();

  const inicial = user?.username?.charAt(0).toUpperCase() ?? "?";

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={["top"]}>
        <LogoBar />
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {user && (
            <View
              style={[
                styles.card,
                { backgroundColor: theme.card, borderColor: theme.border },
                Shadow.card,
              ]}
            >
              <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
                <ThemedText style={[styles.avatarTxt, { color: theme.onPrimary }]}>
                  {inicial}
                </ThemedText>
              </View>
              <View style={styles.cardDatos}>
                <ThemedText type="heading" numberOfLines={1}>
                  {user.username}
                </ThemedText>
                <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
                  {user.email || "Sin correo registrado"}
                </ThemedText>
                <View style={[styles.rol, { backgroundColor: theme.backgroundElement }]}>
                  <Ionicons
                    name={isStaff ? "shield-checkmark-outline" : "person-outline"}
                    size={12}
                    color={theme.text}
                  />
                  <ThemedText type="caption" style={styles.rolTxt}>
                    {isStaff ? "Administrador" : "Cliente"}
                  </ThemedText>
                </View>
              </View>
            </View>
          )}

          <View style={styles.grupo}>
            <ThemedText type="caption" themeColor="textSecondary" style={styles.grupoTitulo}>
              MI CUENTA
            </ThemedText>
            <MenuGroup>
              <MenuRow
                icon="receipt-outline"
                label="Mis pedidos"
                onPress={() => router.push("/pedidos")}
              />
              <MenuRow
                icon="heart-outline"
                label="Mis favoritos"
                onPress={() => router.push("/favoritos")}
              />
              <MenuRow
                icon="settings-outline"
                label="Configuración"
                onPress={() => router.push("/ajustes")}
                last
              />
            </MenuGroup>
          </View>

          {isStaff && (
            <View style={styles.grupo}>
              <ThemedText type="caption" themeColor="textSecondary" style={styles.grupoTitulo}>
                ADMINISTRACIÓN
              </ThemedText>
              <MenuGroup>
                <MenuRow
                  icon="list-outline"
                  label="Administrar prendas"
                  onPress={() => router.push("/admin/prendas")}
                />
                <MenuRow
                  icon="albums-outline"
                  label="Administrar categorías"
                  onPress={() => router.push("/admin/categorias")}
                />
                <MenuRow
                  icon="add-circle-outline"
                  label="Nueva prenda"
                  onPress={() => router.push("/admin/prenda-form")}
                  last
                />
              </MenuGroup>
            </View>
          )}

          <PrimaryButton
            title="Cerrar sesión"
            icon="log-out-outline"
            variant="secondary"
            onPress={signOut}
            style={styles.salir}
          />
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    padding: Spacing.three,
    paddingBottom: Spacing.five,
    gap: Spacing.four,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.xl,
    borderWidth: 1,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarTxt: { fontFamily: FontFamily.bold, fontSize: 28, lineHeight: 34 },
  cardDatos: { flex: 1, gap: 2 },
  rol: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: 2,
    marginTop: Spacing.one,
  },
  rolTxt: { fontFamily: FontFamily.medium },
  grupo: { gap: Spacing.two },
  grupoTitulo: { letterSpacing: 1, paddingHorizontal: Spacing.one },
  salir: { marginHorizontal: Spacing.five },
});