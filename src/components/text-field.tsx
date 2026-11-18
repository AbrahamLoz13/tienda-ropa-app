import { Ionicons } from "@expo/vector-icons";
import { useState, type ComponentProps } from "react";
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { FontFamily, Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type Props = TextInputProps & {
  label: string;
  error?: string;
  icon?: ComponentProps<typeof Ionicons>["name"];
};

export function TextField({
  label,
  error,
  icon,
  style,
  onFocus,
  onBlur,
  multiline,
  secureTextEntry,
  ...props
}: Props) {
  const theme = useTheme();
  const [foco, setFoco] = useState(false);
  // Los campos de contraseña muestran un ojo para ver u ocultar lo escrito.
  const [verTexto, setVerTexto] = useState(false);

  const borde = error ? theme.danger : foco ? theme.text : theme.borderStrong;

  return (
    <View style={styles.wrapper}>
      <ThemedText type="smallBold">{label}</ThemedText>
      <View
        style={[
          styles.caja,
          multiline && styles.cajaMulti,
          { backgroundColor: theme.card, borderColor: borde },
        ]}
      >
        {icon ? (
          <Ionicons
            name={icon}
            size={20}
            color={foco ? theme.text : theme.textSecondary}
            style={multiline ? styles.iconoMulti : undefined}
          />
        ) : null}
        <TextInput
          placeholderTextColor={theme.textSecondary}
          multiline={multiline}
          secureTextEntry={secureTextEntry && !verTexto}
          {...props}
          onFocus={(e) => {
            setFoco(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFoco(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            multiline && styles.inputMulti,
            { color: theme.text },
            style,
          ]}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setVerTexto((v) => !v)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={verTexto ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            <Ionicons
              name={verTexto ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={theme.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View style={styles.errorFila}>
          <Ionicons name="alert-circle-outline" size={14} color={theme.danger} />
          <ThemedText type="caption" style={[styles.error, { color: theme.danger }]}>
            {error}
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: Spacing.two },
  caja: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    minHeight: 52,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    borderWidth: 1,
  },
  cajaMulti: { alignItems: "flex-start", paddingVertical: Spacing.two },
  iconoMulti: { marginTop: Spacing.two },
  input: {
    flex: 1,
    minWidth: 0,
    height: 50,
    fontFamily: FontFamily.regular,
    fontSize: 15,
  },
  inputMulti: { height: undefined, minHeight: 90, textAlignVertical: "top" },
  errorFila: { flexDirection: "row", alignItems: "center", gap: Spacing.one },
  error: { flex: 1 },
});