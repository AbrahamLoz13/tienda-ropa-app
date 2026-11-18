
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps, ReactNode } from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { BrandLogo } from "@/components/brand-logo";
import { PrimaryButton } from "@/components/primary-button";
import { ThemedText } from "@/components/themed-text";
import { Radius, Shadow, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type IconName = ComponentProps<typeof Ionicons>["name"];

/** Barra superior con el logo centrado y acciones opcionales a los lados. */
export function LogoBar({ left, right }: { left?: ReactNode; right?: ReactNode }) {
  return (
    <View style={styles.logoBar}>
      <View style={styles.lado}>{left}</View>
      <BrandLogo />
      <View style={[styles.lado, styles.ladoDer]}>{right}</View>
    </View>
  );
}

/** Botón de icono redondo (acciones de encabezado). */
export function IconButton({
  name,
  onPress,
  label,
  size = 24,
}: {
  name: IconName;
  onPress: () => void;
  label: string;
  size?: number;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
    >
      <Ionicons name={name} size={size} color={theme.text} />
    </Pressable>
  );
}

/** Título de pantalla grande con acción opcional a la derecha. */
export function ScreenTitle({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={styles.screenTitle}>
      <ThemedText type="subtitle">{title}</ThemedText>
      {right}
    </View>
  );
}

/** Buscador visual: al tocarlo abre la pantalla de búsqueda existente. */
export function SearchBarButton({
  onPress,
  placeholder = "Buscar y filtrar prendas",
  style,
}: {
  onPress: () => void;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="search"
      accessibilityLabel={placeholder}
      style={({ pressed }) => [
        styles.search,
        { backgroundColor: theme.card, borderColor: theme.border },
        Shadow.card,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Ionicons name="search-outline" size={20} color={theme.text} />
      <ThemedText type="small" themeColor="textSecondary" style={styles.flex}>
        {placeholder}
      </ThemedText>
      <View style={[styles.searchDiv, { backgroundColor: theme.border }]} />
      <Ionicons name="options-outline" size={20} color={theme.text} />
    </Pressable>
  );
}

/** Encabezado de sección: "Novedades ...... Ver todas >" */
export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.section}>
      <ThemedText type="heading">{title}</ThemedText>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8} style={styles.sectionAction}>
          <ThemedText type="small" style={{ color: theme.text }}>
            {actionLabel}
          </ThemedText>
          <Ionicons name="chevron-forward" size={14} color={theme.text} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** Estado vacío o de error con icono, texto y botón opcional. */
export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon: IconName;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: theme.backgroundElement }]}>
        <Ionicons name={icon} size={36} color={theme.text} />
      </View>
      <ThemedText type="heading" style={styles.center}>
        {title}
      </ThemedText>
      {message ? (
        <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
          {message}
        </ThemedText>
      ) : null}
      {actionLabel && onAction ? (
        <PrimaryButton title={actionLabel} onPress={onAction} style={styles.emptyBtn} />
      ) : null}
    </View>
  );
}

/** Fila de menú con icono, texto y flecha (Perfil, Ajustes). */
export function MenuRow({
  icon,
  label,
  onPress,
  last = false,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  last?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.menuRow,
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.borderStrong },
        pressed && styles.pressed,
      ]}
    >
      <Ionicons name={icon} size={22} color={theme.text} />
      <ThemedText type="small" style={styles.flex}>
        {label}
      </ThemedText>
      <Ionicons name="chevron-forward" size={18} color={theme.text} />
    </Pressable>
  );
}

/** Contenedor de grupo de filas de menú. */
export function MenuGroup({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={[styles.menuGroup, { backgroundColor: theme.card, borderColor: theme.border }]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: "center" },
  pressed: { opacity: 0.6 },
  logoBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
  },
  lado: { width: 44, alignItems: "flex-start" },
  ladoDer: { alignItems: "flex-end" },
  iconBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  screenTitle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
  },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two + 2,
    height: 52,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  searchDiv: { width: 1, height: 22 },
  section: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.three,
  },
  sectionAction: { flexDirection: "row", alignItems: "center", gap: 2 },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
    paddingHorizontal: Spacing.five,
    paddingVertical: Spacing.six,
  },
  emptyIcon: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.two,
  },
  emptyBtn: { marginTop: Spacing.three, alignSelf: "stretch" },
  menuGroup: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    paddingVertical: Spacing.three,
  },
});