import type { Config } from 'tailwindcss'

// Four of a Kind: pale paper sheets over a dusky wildflower meadow.
// Ink and paper carry the interface; bloom (the loosestrife pink) and moss come from the photo.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#161A16',
          soft: '#2C322C',
        },
        paper: {
          DEFAULT: '#F1F0EC',
          2: '#E8E7E1',
        },
        mist: '#DDDCD5',
        line: '#CBCAC2',
        bloom: {
          DEFAULT: '#94496A',
          dark: '#6F3150',
          light: '#C48AA4',
        },
        moss: {
          DEFAULT: '#4C5A42',
          light: '#869478',
          tint: '#E2E5DA',
        },
      },
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        display: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'ui-monospace', 'monospace'],
      },
      // The world is square-cornered: hairlines and crop marks, not pillows.
      borderRadius: {
        lg: '3px',
        xl: '4px',
        '2xl': '5px',
        '3xl': '6px',
      },
      boxShadow: {
        cafe: '0 1px 0 rgb(22 26 22 / 0.04), 0 18px 40px -24px rgb(22 26 22 / 0.45)',
        card: '0 1px 0 rgb(22 26 22 / 0.03), 0 10px 24px -18px rgb(22 26 22 / 0.35)',
      },
    },
  },
  plugins: [],
} satisfies Config
