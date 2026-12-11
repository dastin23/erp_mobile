/**
 * Design tokens for Membahana.
 *
 * Colors are packed as 0xRRGGBBAA so they can be passed straight to NitroUI
 * view styles and Text colors.
 */

export const colors = {
  // Brand
  navyDeep: 0x081c30ff,
  navy: 0x0e2a47ff,
  steel: 0x3e5c76ff,
  accent: 0xf2682aff,
  accentStrong: 0xc0491aff,

  // Surfaces
  canvas: 0xf4f6f8ff,
  surface: 0xffffffff,
  input: 0xf7f9faff,

  // Lines
  border: 0xdce3e9ff,
  borderStrong: 0xc9d3dcff,

  // Text
  textPrimary: 0x10202eff,
  textSecondary: 0x5b6b7aff,
  textInverse: 0xffffffff,
  textOnNavyMuted: 0xb9c7d6ff,

  // Feedback
  success: 0x1e8e5aff,
  successBg: 0xe8f6efff,
  danger: 0xc0392bff,
  dangerBg: 0xfdeceaff,
  info: 0x2d7ff9ff,
  infoBg: 0xeaf2feff,

  // Translucent overlays for dark panels
  white08: 0xffffff14,
  white16: 0xffffff29,
  transparent: 0x00000000,
} as const

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const

export const fontSize = {
  overline: 11,
  caption: 13,
  body: 15,
  h2: 20,
  h1: 26,
  display: 32,
} as const
