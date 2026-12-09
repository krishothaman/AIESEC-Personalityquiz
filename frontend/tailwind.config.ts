import type { Config } from 'tailwindcss'

// Four of a Kind: an engraved dinner invitation laid over a dusky wildflower meadow.
// Ivory card stock and warm ink carry the interface; bottle green leads, claret answers,
// and antique gold is kept for rules, borders and ornaments (never for text: it fails contrast on ivory).
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#1E1B16',
          soft: '#3A352C',
        },
        paper: {
          DEFAULT: '#F5F0E6',
          2: '#EDE6D8',
        },
        mist: '#E3DBCB',
        line: '#D4C9B3',
        claret: {
          DEFAULT: '#5E1A24',
          dark: '#46121B',
          light: '#A3646B',
        },
        bottle: {
          DEFAULT: '#1F3A2E',
          dark: '#152920',
          light: '#5F7A6B',
          tint: '#E6E6DA',
        },
        gold: {
          DEFAULT: '#A88A4F',
          light: '#CDB684',
        },
      },
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        mono: ['Geist Mono', 'ui-monospace', 'monospace'],
      },
      // Engraved stock is cut square.
      borderRadius: {
        lg: '1px',
        xl: '2px',
        '2xl': '2px',
        '3xl': '2px',
      },
      boxShadow: {
        cafe: '0 1px 0 rgb(30 27 22 / 0.04), 0 22px 44px -26px rgb(30 27 22 / 0.5)',
        card: '0 1px 0 rgb(30 27 22 / 0.03), 0 12px 26px -20px rgb(30 27 22 / 0.38)',
      },
      transitionTimingFunction: {
        quiet: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
} satisfies Config
