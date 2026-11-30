import { colors } from '@/src/theme/tokens';

// Colours that only the landing page uses: warm browns with an Amber accent.
// Text, accent and glow come from `src/theme/tokens` so the page matches the app's Amber mood.
export const land = {
  bg: '#1F140D',
  /** The hero's base, top to bottom. */
  heroTop: '#2A1A10',
  heroMid: '#3E2312',
  heroBottom: '#4A2A15',
  text: colors.textPrimary,
  textSoft: '#E2D1BF',
  muted: '#C2AD98',
  faint: '#A68E78',
  link: '#DCCBB9',
  /** Text on the cream button and the active tab. */
  ink: '#24160D',
  accent: colors.accent,
  /** Warm white for faint fills, and for hairline borders, used through `fade`. */
  wash: '#FFECD6',
  line: '#FFE2C4',
  windowBg: '#160E09',
  phoneBg: '#120B07',
  /** The orange in the window and phone shadows and the Android glow. */
  glow: colors.flame3,
} as const;
