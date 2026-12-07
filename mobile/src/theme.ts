// Design tokens — claymorphism for kids: soft candy colors, chunky radii,
// double shadows, rounded type (Baloo 2 headings + Nunito body).

export const colors = {
  background: '#F4EEFF',
  backgroundTop: '#FFE9F4',
  surface: '#FFFFFF',
  ink: '#2A1B5C', // primary text — 13.9:1 on white
  inkSoft: '#5B4D8A', // secondary text — 7.4:1 on white
  primary: '#7C3AED',
  primaryDark: '#5B21B6',
  pink: '#FF4F9A',
  pinkDark: '#D92E78',
  sun: '#FFC83D',
  sunDark: '#E8A20C',
  mint: '#22C993',
  mintDark: '#11A275',
  sky: '#3BA3FF',
  skyDark: '#1F7FDA',
  coral: '#FF7A59',
  white: '#FFFFFF',
  shadow: '#4B2A99',
} as const;

// One cheerful color per number so kids link a color to each value.
export const numberColors: Record<number, { base: string; dark: string }> = {
  0: { base: '#9AA5C4', dark: '#6F7AA0' },
  1: { base: '#FF4F9A', dark: '#D92E78' },
  2: { base: '#FF7A59', dark: '#DA5634' },
  3: { base: '#FFB020', dark: '#D98A00' },
  4: { base: '#22C993', dark: '#11A275' },
  5: { base: '#3BA3FF', dark: '#1F7FDA' },
  6: { base: '#7C3AED', dark: '#5B21B6' },
  7: { base: '#E14EDB', dark: '#B42EAE' },
  8: { base: '#14B8C4', dark: '#0B8F99' },
  9: { base: '#F25C54', dark: '#C93D36' },
  10: { base: '#8B5CF6', dark: '#6D3FDB' },
};

export const fonts = {
  display: 'Baloo2_800ExtraBold',
  displayBold: 'Baloo2_700Bold',
  body: 'Nunito_700Bold',
  bodyBlack: 'Nunito_900Black',
} as const;

export const radius = { sm: 16, md: 24, lg: 32, xl: 44, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

// Shared motion tokens so everything moves with the same bouncy rhythm.
export const motion = {
  springPop: { damping: 9, stiffness: 220, mass: 0.7 },
  springSoft: { damping: 14, stiffness: 160 },
  pressScale: 0.94,
  enterMs: 420,
  exitMs: 260,
} as const;

export const clayShadow = (color: string = colors.shadow) => ({
  shadowColor: color,
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.22,
  shadowRadius: 18,
  elevation: 10,
});

// A fun buddy for every number (used on chips and the number word).
export const numberEmoji = ['🥚', '🐞', '🦋', '🐸', '🐢', '🐠', '🦄', '🌈', '🐙', '🦒', '🦁'] as const;
