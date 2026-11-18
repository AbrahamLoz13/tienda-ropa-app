import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { Platform, useColorScheme, type ColorValue } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors, FontFamily } from "@/constants/theme";
import { useCart } from "@/context/CartContext";

type IconName = ComponentProps<typeof Ionicons>["name"];

function icon(activo: IconName, inactivo: IconName) {
  return ({
    color,
    size,
    focused,
  }: {
    color: ColorValue;
    size: number;
    focused: boolean;
  }) => (
    <Ionicons
      name={focused ? activo : inactivo}
      size={size - 1}
      color={color as string}
    />
  );
}

export default function TabsLayout() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === "dark" ? "dark" : "light"];
  const { piezas } = useCart();
  const insets = useSafeAreaInsets();
  // Altura de la barra: espacio para icono + etiqueta + área segura inferior del teléfono.
  const inferior = Math.max(insets.bottom, 10);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: {
          fontFamily: FontFamily.medium,
          fontSize: 11,
          lineHeight: 14,
        },
        tabBarBadgeStyle: {
          backgroundColor: colors.primary,
          color: colors.onPrimary,
          fontFamily: FontFamily.semibold,
          fontSize: 10,
          minWidth: 18,
          height: 18,
          lineHeight: Platform.OS === "ios" ? 18 : 17,
          borderWidth: 1.5,
          borderColor: colors.background,
        },
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          elevation: 0,
          height: 58 + inferior,
          paddingTop: 6,
          paddingBottom: inferior,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Inicio", tabBarIcon: icon("home", "home-outline") }}
      />
      <Tabs.Screen
        name="catalogo"
        options={{
          title: "Catálogo",
          tabBarIcon: icon("grid", "grid-outline"),
        }}
      />
      <Tabs.Screen
        name="carrito"
        options={{
          title: "Carrito",
          tabBarIcon: icon("bag-handle", "bag-handle-outline"),
          tabBarBadge: piezas > 0 ? piezas : undefined,
        }}
      />
      <Tabs.Screen
        name="favoritos"
        options={{
          title: "Favoritos",
          tabBarIcon: icon("heart", "heart-outline"),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: "Perfil",
          tabBarIcon: icon("person", "person-outline"),
        }}
      />
    </Tabs>
  );
}