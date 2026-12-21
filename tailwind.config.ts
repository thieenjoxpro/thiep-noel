import type { Config } from 'tailwindcss';

/**
 * Design tokens (§3). `colors` replaces Tailwind's default palette on purpose,
 * so only on-brand colours can be used.
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      white: '#FFFFFF',
      black: '#000000',
      night: { 950: '#06142A', 900: '#0B1F33', 800: '#12304D', 700: '#143456' },
      pine: { 700: '#1D6B46', 600: '#2A8A5C' },
      red: { 600: '#D4252F', 700: '#B81D26' },
      gold: { 400: '#F2C14E', 600: '#C99A2E' },
      cream: { 50: '#FFF8EC' },
      mist: { 200: '#D9E1E8' },
      snow: { 100: '#E6EEF5' },
      ink: { 700: '#2A3F57' },
      wood: { 600: '#8A5632' },
      success: { 300: '#7FE0B0' },
      amber: { 300: '#F7C46C' },
    },
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
        script: ['Pacifico', 'cursive'],
      },
      backgroundImage: {
        sky: 'linear-gradient(180deg, #06142A 0%, #0B1F33 55%, #143456 100%)',
      },
      boxShadow: {
        primary: '0 10px 24px rgba(212,37,47,.35)',
      },
      screens: {
        // Shorter-than-design phones (design is 390×844): tighter vertical rhythm.
        short: { raw: '(max-height: 820px)' },
        // Small phones (e.g. 360×640): drop secondary copy where space is tight.
        tiny: { raw: '(max-height: 720px)' },
      },
    },
  },
  plugins: [],
} satisfies Config;
