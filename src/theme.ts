// Solace design system — light + dark palettes.
// Warm terracotta & amber accents paired with deep twilight navy surfaces.
import { Platform } from 'react-native'

export const LIGHT = {
  forest: '#131B2E',    // headings / brand text (deep navy)
  hero: '#162038',      // hero card background (deep navy in both modes)
  primary: '#C85A32',   // buttons, active accents (terracotta)
  mid: '#B8532E',
  secondary: '#E07148', // warm coral-terracotta
  mint: '#F6C177',      // warm dawn amber (highlights on dark hero)
  lightmint: '#FBEAE2', // soft surface (chips, icon bg, tip cards)
  canvas: '#FDFBF8',    // warm ivory app background
  card: '#FFFFFF',      // card surface
  gold: '#FFD08A',
  warmgold: '#E07A5F',
  success: '#2A9D8F',
  error: '#E63946',
  ink: '#1C2436',       // primary text
  muted: '#6B7387',     // secondary text
  white: '#FFFFFF',     // always white (text on colored surfaces)
}

export type Palette = typeof LIGHT

export const DARK: Palette = {
  forest: '#F8E8D8',
  hero: '#1A2540',
  primary: '#E07148',
  mid: '#E88D67',
  secondary: '#F4A261',
  mint: '#F6C177',
  lightmint: '#232D45',
  canvas: '#0C1220',
  card: '#162036',
  gold: '#FFD08A',
  warmgold: '#E88D67',
  success: '#2A9D8F',
  error: '#EF5360',
  ink: '#F4F1EC',
  muted: '#98A3B8',
  white: '#FFFFFF',
}

// Reusable soft card shadow — boxShadow on web (avoids the deprecated shadow*
// warning), native shadow props on device.
export const cardShadow = Platform.select({
  web: { boxShadow: '0 4px 10px rgba(15,23,42,0.08)' },
  default: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
}) as object

export const ICON_CHOICES = ['🏃', '💧', '🧘', '📖', '😴', '🥗', '🏋️', '🚶', '✍️', '🧠', '🦷', '☀️']
export const CATEGORIES = ['Fitness', 'Health', 'Mental', 'Learning', 'General']

// Brand fonts (loaded via @expo-google-fonts in App.tsx)
export const FONT = {
  display: 'PlayfairDisplay_700Bold',
  displayXL: 'PlayfairDisplay_800ExtraBold',
  sans: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semibold: 'DMSans_600SemiBold',
  bold: 'DMSans_700Bold',
  mono: 'DMMono_500Medium',
} as const
