/**
 * Identidad visual de Closetly.
 * Paleta base: negro #000000, blanco #FFFFFF, gris claro #F5F5F5,
 * gris intermedio #D9D9D9 y gris oscuro #333333.
 * Las claves originales (text, background, backgroundElement,
 * backgroundSelected, textSecondary) se conservan para no romper las pantallas.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#FFFFFF',
    backgroundElement: '#F5F5F5',
    backgroundSelected: '#D9D9D9',
    textSecondary: '#6B6B6B',
    // Nuevos
    card: '#FFFFFF',
    border: '#E6E6E6',
    borderStrong: '#D9D9D9',
    primary: '#000000',
    onPrimary: '#FFFFFF',
    muted: '#333333',
    danger: '#B42318',
    dangerSoft: '#FDECEA',
    overlay: 'rgba(0,0,0,0.38)',
    shadow: '#000000',
  },
  dark: {
    text: '#FFFFFF',
    background: '#000000',
    backgroundElement: '#161616',
    backgroundSelected: '#333333',
    textSecondary: '#A3A3A3',
    // Nuevos
    card: '#111111',
    border: '#262626',
    borderStrong: '#333333',
    primary: '#FFFFFF',
    onPrimary: '#000000',
    muted: '#D9D9D9',
    danger: '#F97066',
    dangerSoft: '#2A1412',
    overlay: 'rgba(0,0,0,0.45)',
    shadow: '#000000',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** Familias de Poppins cargadas en src/app/_layout.tsx */
export const FontFamily = {
  regular: 'Poppins-Regular',
  medium: 'Poppins-Medium',
  semibold: 'Poppins-SemiBold',
  bold: 'Poppins-Bold',
} as const;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

/** Sombra suave para tarjetas (iOS usa shadow*, Android usa elevation). */
export const Shadow = {
  card: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOpacity: 0.06,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
    },
    android: { elevation: 2 },
    default: {},
  }),
  float: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOpacity: 0.1,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: -2 },
    },
    android: { elevation: 8 },
    default: {},
  }),
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

/** Formato de precio en pesos mexicanos: "1500.00" -> "$1,500 MXN". Solo presentación. */
export function formatoPrecio(valor: string | number): string {
  const n = Number(valor);
  if (!Number.isFinite(n)) return `$${valor} MXN`;
  const tieneCentavos = Math.round(n * 100) % 100 !== 0;
  const [entero, dec] = n.toFixed(2).split('.');
  const miles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `$${miles}${tieneCentavos ? `.${dec}` : ''} MXN`;
}