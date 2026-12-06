/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        void: '#03120c',
        forest: '#051c14',
        emeraldDark: '#062B20',
        hud: '#0d261c',
        ground: '#0b3b28',
        groundLight: '#145239',
        mint: '#eef6f2',
        mintMuted: '#b5cfc3',
        mintBorder: '#3d5c50',
        electric: '#00d2ff',
        amberGlow: '#f5a623',
        coralGlow: '#ff6b4a',
        violetGlow: '#a855f7',
        limeGlow: '#84cc16',
      },
    },
  },
  plugins: [],
};
