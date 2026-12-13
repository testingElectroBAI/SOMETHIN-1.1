import { TextStyle } from 'react-native';

export const colors = {
  background: '#090909',
  surface: '#111111',
  elevated: '#181818',
  text: '#F2F0EC',
  onPrimary: '#090909',
  secondary: '#858585',
  border: '#292929',
  borderStrong: '#3D3D3D',
  overlay: 'rgba(9,9,9,0.8)',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, page: 16 } as const;
export const radius = { sm: 2, base: 4, md: 6 } as const;

export const fonts = {
  sans: 'InstrumentSans_400Regular',
  sansMedium: 'InstrumentSans_500Medium',
  sansSemi: 'InstrumentSans_600SemiBold',
  mono: 'DMMono_400Regular',
} as const;

// Sizes, line heights and tracking (em converted to px) come straight from the supplied design tokens.
export const type = {
  headline: { fontFamily: fonts.sansSemi, fontSize: 20, lineHeight: 26, letterSpacing: -0.5 },
  title: { fontFamily: fonts.sansMedium, fontSize: 15, lineHeight: 20, letterSpacing: -0.15 },
  body: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20 },
  bodySm: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.sansMedium, fontSize: 12, lineHeight: 16, letterSpacing: 0.12 },
  labelSm: { fontFamily: fonts.sansMedium, fontSize: 12, lineHeight: 16, letterSpacing: 0.48 },
  monoXl: { fontFamily: fonts.mono, fontSize: 32, lineHeight: 36, letterSpacing: -0.64, fontVariant: ['tabular-nums'] },
  monoMd: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 18, fontVariant: ['tabular-nums'] },
  mono: { fontFamily: fonts.mono, fontSize: 12, lineHeight: 16, letterSpacing: 0.24, fontVariant: ['tabular-nums'] },
  section: { fontFamily: fonts.mono, fontSize: 12, lineHeight: 16, letterSpacing: 0.6, fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;
export type ColorKey = 'text' | 'secondary' | 'onPrimary';

export const BAR_HEIGHT = 64;
/** Scroll padding that keeps the last row clear of the bottom bar and the floating add button. */
export const FAB_CLEARANCE = 140;
export const RIPPLE = { color: 'rgba(242,240,236,0.10)' } as const;
