import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useEffect, useRef, useState } from "react";
import {
    FlatList,
    Modal,
    Pressable,
    StatusBar,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
    type NativeScrollEvent,
    type NativeSyntheticEvent,
} from "react-native";
import {
    Gesture,
    GestureDetector,
    GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { FontFamily } from "@/constants/theme";

const ZOOM_MAX = 4;
const ZOOM_DOBLE_TOQUE = 2.5;

type Props = {
  fotos: string[];
  visible: boolean;
  indiceInicial: number;
  /** Recibe la foto que se estaba viendo, para dejar la galería en la misma. */
  onClose: (indice: number) => void;
};

/**
 * Visor de fotos a pantalla completa.
 * - Deslizar a los lados: cambia de foto (solo sin zoom).
 * - Pellizcar: acerca o aleja.
 * - Doble toque: acerca en ese punto o regresa al tamaño normal.
 * - Con zoom, un dedo mueve la foto.
 */
export function VisorFotos({ fotos, visible, indiceInicial, onClose }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const lista = useRef<FlatList<string>>(null);
  const [indice, setIndice] = useState(indiceInicial);
  const [conZoom, setConZoom] = useState(false);

  // Cada vez que se abre, empieza en la foto que tocó el usuario.
  useEffect(() => {
    if (visible) {
      setIndice(indiceInicial);
      setConZoom(false);
    }
  }, [visible, indiceInicial]);

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndice(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      onRequestClose={() => onClose(indice)}
      statusBarTranslucent
      navigationBarTranslucent
      supportedOrientations={["portrait", "landscape"]}
    >
      <StatusBar barStyle="light-content" />
      <GestureHandlerRootView style={styles.fondo}>
        <FlatList
          ref={lista}
          data={fotos}
          keyExtractor={(uri, i) => `${i}-${uri}`}
          horizontal
          pagingEnabled
          scrollEnabled={!conZoom}
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={Math.min(indiceInicial, Math.max(fotos.length - 1, 0))}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          onMomentumScrollEnd={onScrollEnd}
          renderItem={({ item, index }) => (
            <FotoConZoom
              uri={item}
              ancho={width}
              alto={height}
              activa={index === indice}
              onZoomChange={setConZoom}
            />
          )}
        />

        {/* Barra superior: cerrar y contador */}
        <View style={[styles.barra, { top: insets.top + 8 }]} pointerEvents="box-none">
          <Pressable
            onPress={() => onClose(indice)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Cerrar fotos"
            style={styles.botonCerrar}
          >
            <Ionicons name="close" size={26} color="#FFFFFF" />
          </Pressable>
          {fotos.length > 1 ? (
            <View style={styles.contador}>
              <Text style={styles.contadorTxt}>
                {indice + 1} / {fotos.length}
              </Text>
            </View>
          ) : null}
          <View style={styles.espacio} />
        </View>

        {!conZoom ? (
          <Text style={[styles.ayuda, { bottom: insets.bottom + 20 }]}>
            Pellizca o toca dos veces para acercar
          </Text>
        ) : null}
      </GestureHandlerRootView>
    </Modal>
  );
}

type FotoProps = {
  uri: string;
  ancho: number;
  alto: number;
  activa: boolean;
  onZoomChange: (conZoom: boolean) => void;
};

function FotoConZoom({ uri, ancho, alto, activa, onZoomChange }: FotoProps) {
  const escala = useSharedValue(1);
  const escalaGuardada = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const xGuardada = useSharedValue(0);
  const yGuardada = useSharedValue(0);
  const [conZoom, setConZoom] = useState(false);

  const avisar = (valor: boolean) => {
    setConZoom(valor);
    onZoomChange(valor);
  };

  // Al pasar a otra foto, la anterior regresa a su tamaño normal.
  useEffect(() => {
    if (!activa) {
      escala.value = 1;
      escalaGuardada.value = 1;
      x.value = 0;
      y.value = 0;
      xGuardada.value = 0;
      yGuardada.value = 0;
      setConZoom(false);
    }
  }, [activa, escala, escalaGuardada, x, y, xGuardada, yGuardada]);

  const limite = (valor: number, s: number, lado: number) => {
    "worklet";
    const max = (lado * (s - 1)) / 2;
    return Math.min(Math.max(valor, -max), max);
  };

  const restablecer = () => {
    "worklet";
    escala.value = withTiming(1);
    escalaGuardada.value = 1;
    x.value = withTiming(0);
    y.value = withTiming(0);
    xGuardada.value = 0;
    yGuardada.value = 0;
    scheduleOnRN(avisar, false);
  };

  const pellizco = Gesture.Pinch()
    .onUpdate((e) => {
      escala.value = Math.min(Math.max(escalaGuardada.value * e.scale, 0.8), ZOOM_MAX);
    })
    .onEnd(() => {
      if (escala.value <= 1.05) {
        restablecer();
        return;
      }
      escalaGuardada.value = escala.value;
      x.value = withTiming(limite(x.value, escala.value, ancho));
      y.value = withTiming(limite(y.value, escala.value, alto));
      xGuardada.value = limite(x.value, escala.value, ancho);
      yGuardada.value = limite(y.value, escala.value, alto);
      scheduleOnRN(avisar, true);
    });

  // Mover la foto solo tiene sentido con zoom; sin zoom el dedo cambia de foto.
  const arrastre = Gesture.Pan()
    .enabled(conZoom)
    .averageTouches(true)
    .onUpdate((e) => {
      x.value = limite(xGuardada.value + e.translationX, escala.value, ancho);
      y.value = limite(yGuardada.value + e.translationY, escala.value, alto);
    })
    .onEnd(() => {
      xGuardada.value = x.value;
      yGuardada.value = y.value;
    });

  const dobleToque = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd((e) => {
      if (escala.value > 1) {
        restablecer();
        return;
      }
      // Acerca hacia el punto tocado.
      const s = ZOOM_DOBLE_TOQUE;
      const nx = limite((ancho / 2 - e.x) * (s - 1), s, ancho);
      const ny = limite((alto / 2 - e.y) * (s - 1), s, alto);
      escala.value = withTiming(s);
      escalaGuardada.value = s;
      x.value = withTiming(nx);
      y.value = withTiming(ny);
      xGuardada.value = nx;
      yGuardada.value = ny;
      scheduleOnRN(avisar, true);
    });

  const gestos = Gesture.Race(dobleToque, Gesture.Simultaneous(pellizco, arrastre));

  const estilo = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { scale: escala.value },
    ],
  }));

  return (
    <GestureDetector gesture={gestos}>
      <View style={{ width: ancho, height: alto }} collapsable={false}>
        <Animated.View style={[styles.flex, estilo]}>
          <Image
            source={{ uri }}
            style={styles.flex}
            contentFit="contain"
            transition={150}
          />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fondo: { flex: 1, backgroundColor: "#000000" },
  barra: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  botonCerrar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  espacio: { width: 44, height: 44 },
  contador: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  contadorTxt: {
    color: "#FFFFFF",
    fontFamily: FontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
  },
  ayuda: {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    color: "rgba(255,255,255,0.7)",
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
});