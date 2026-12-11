/** @type {import('tailwindcss').Config} */

// Palette taken from the FreshBites truck artwork (src/assets/freshbites-truck-*.webp):
// lagoon-teal truck body, coral lower panel, cream marquee bulbs, bamboo trim,
// beach sand. Text colours are checked against WCAG AA (4.5:1) on white and paper.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Coral: actions and highlights. DEFAULT is the darkest coral that still
        // reads as coral and passes AA with white text; `light` is the truck paint
        // and is decoration only (waves, glow), never text.
        primary: {
          DEFAULT: '#B9441F',
          dark: '#9A3717',
          light: '#EF7D52',
        },
        // Lagoon teal: structure (header, chat, links to secondary actions).
        secondary: {
          DEFAULT: '#1E7377',
          light: '#2F9C9E',
          deep: '#134A50',
        },
        success: { DEFAULT: '#2F7A3A', dark: '#245F2D' }, // palm leaf
        error: { DEFAULT: '#C2352A', dark: '#9E2A21' }, // hibiscus
        hint: { DEFAULT: '#2A6FB5', dark: '#225B95' }, // open ocean
        warning: '#E8902A', // mango
        paper: '#FFF9EE', // menu board
        bulb: '#FFE4BC', // marquee bulb cream
        bamboo: { DEFAULT: '#CFA052', dark: '#8C5A12' },
        lagoon: { wash: '#DDF1EE' },
        ink: '#173A3E', // deep water; body text
        // "Driftwood": the neutral scale runs from wet sand (light) to deep
        // water (dark), so existing gray-* utilities pick up the beach palette.
        gray: {
          50: '#FBF6EC',
          100: '#F5ECDB',
          200: '#EADCC2',
          300: '#D6C4A3',
          400: '#A39780',
          500: '#6B6A5E',
          600: '#4F5D5A',
          700: '#3A4F4E',
          800: '#27423F',
          900: '#173A3E',
        },
      },
      animation: {
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        glow: 'glow 2.4s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%, 100%': { boxShadow: '0 0 0 3px rgba(239,125,82,.35), 0 0 14px 2px rgba(239,125,82,.55)' },
          '50%': { boxShadow: '0 0 0 5px rgba(239,125,82,.25), 0 0 26px 6px rgba(239,125,82,.75)' },
        },
      },
      fontFamily: {
        // Retro marquee script from the truck sign: wordmark and big titles only.
        display: ['"Leckerli One"', '"Rubik Variable"', 'cursive'],
        sans: [
          '"Rubik Variable"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'Arial',
          'sans-serif',
        ],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        // Soft lift for boards and panels. Buttons get a hard "sign" shadow in globals.css.
        board:'0 2px 0 rgba(19,74,80,.25), 0 24px 48px -16px rgba(19,74,80,.45)',
      },
    },
  },
  plugins: [],
};
