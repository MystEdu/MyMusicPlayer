export const COLORS = {
  bg: '#0d0d14',
  bgCard: '#13131f',
  bgElevated: '#1a1a2e',
  accent: '#a78bfa',
  accentDim: 'rgba(167,139,250,0.2)',
  accentBorder: 'rgba(167,139,250,0.35)',
  textPrimary: '#f1f0ff',
  textSecondary: '#8b8aa8',
  textMuted: '#44445a',
  border: 'rgba(255,255,255,0.06)',
  borderHover: 'rgba(255,255,255,0.12)',
  white: '#ffffff',
};

export const FONTS = {
  light: 'SpaceGrotesk_300Light',
  regular: 'SpaceGrotesk_400Regular',
  medium: 'SpaceGrotesk_500Medium',
  semibold: 'SpaceGrotesk_600SemiBold',
  bold: 'SpaceGrotesk_700Bold',
};

export const ARTWORK_GRADIENTS = [
  ['#3730a3', '#7c3aed'],
  ['#0f766e', '#0891b2'],
  ['#be185d', '#9333ea'],
  ['#b45309', '#d97706'],
  ['#1e3a5f', '#334155'],
  ['#7c2d12', '#c2410c'],
  ['#713f12', '#ca8a04'],
  ['#065f46', '#0d9488'],
  ['#4c1d95', '#6d28d9'],
  ['#1e1b4b', '#312e81'],
];

export function getGradientForSong(filename: string): [string, string] {
  let hash = 0;
  for (let i = 0; i < filename.length; i++) {
    hash = filename.charCodeAt(i) + ((hash << 5) - hash);
  }
  return ARTWORK_GRADIENTS[Math.abs(hash) % ARTWORK_GRADIENTS.length];
}
