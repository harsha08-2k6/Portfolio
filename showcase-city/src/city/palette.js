// Pleasant Daytime Modern Miniature City Palette
export const PALETTE = {
  // Backdrop & Ground
  voidDark: '#071d17',
  voidDeep: '#0a2920',
  grassDark: '#236641',
  grassMid: '#2e8253',
  grassLight: '#3fa168',

  // Natural Water & Coastal Sea
  waterDeep: '#0d4f6c',
  waterMid: '#187795',
  waterShallow: '#38a3b8',
  waterFoam: '#bfeaf2',
  sandShore: '#d8ceb4',
  woodWarm: '#9c6b43',

  // Roads & Sidewalks
  roadAsphalt: '#1c2b25',
  roadMarking: '#f2f7f4',
  sidewalk: '#dde6e0',
  sidewalkEdge: '#b0c0b7',
  stoneLight: '#cfd8d3',

  // 3-Value Daytime Building Architecture
  roofLit: '#f7faf8',
  roofSecondary: '#e8f0ec',
  wallLitSW: '#dbe7e0',
  wallTrim: '#c2d6cc',
  wallShadedSE: '#5b7d6e',
  wallDeep: '#446154',

  // Windows & Lighting
  windowDark: '#122e24',
  windowDeep: '#0c221a',
  windowFrame: '#1b3f31',
  windowAmber: '#f5a623',
  starGold: '#fbbf24',

  // Botanical & Flower Accents
  flowerPink: '#f472b6',
  flowerYellow: '#fbbf24',
  flowerCoral: '#fb7185',
  flowerLavender: '#c084fc',

  // Hover & District Accents
  accentCyan: '#00d2ff',
  accentCoral: '#ff6b4a',
  accentPurple: '#a855f7',
  accentLime: '#84cc16',

  // UI / Tooltip Surfaces
  hudBg: '#0d261c',
  hudBorder: '#4c7a67',
  hudMintText: '#a7c7b8',
  shadowGreen: 'rgba(7, 29, 23, 0.38)',
};

export const ARCHETYPE_PIN_HEIGHT = {
  skyscraper: 11.2,
  midrise: 6.2,
  'cylindrical-tall': 9.8,
  'cylindrical-wide': 6.4,
  observatory: 5.4,
  'studio-gabled': 4.4,
  pavilion: 4.2,
  launchpad: 6.8,
  lighthouse: 8.4,
  'park-tree': 6.2,
};

export function getPinHeight(archetype) {
  return ARCHETYPE_PIN_HEIGHT[archetype] ?? 6.0;
}
