/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ocean: { 900: '#0B1F33', 800: '#0F2A44', 700: '#143A5A', 500: '#2D5B80', 300: '#8FA9C0' },
        sand: { 300: '#DCCFB9', 200: '#E9DFCF', 100: '#F5EFE6' },
        ivory: '#FBFAF7',
        // bronze-500 is decorative (rules, icons, text on dark). bronze-700 is the AA-safe text tone on light backgrounds.
        bronze: { 300: '#D4BC93', 500: '#B08D57', 700: '#7A5D2E' },
        ink: { DEFAULT: '#1C1C1C', muted: '#55524D', soft: '#6B675F' },
        status: { available: '#2F6B4F', offer: '#8A5A12', sold: '#6B675F', let: '#3E5470' },
        danger: '#A3322A',
        whatsapp: { DEFAULT: '#1F7A4D', dark: '#186640' },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1.1rem' }],
        sm: ['0.875rem', { lineHeight: '1.4rem' }],
        base: ['1rem', { lineHeight: '1.7rem' }],
        lg: ['1.125rem', { lineHeight: '1.8rem' }],
        xl: ['1.5rem', { lineHeight: '2rem' }],
        '2xl': ['2rem', { lineHeight: '2.4rem' }],
        '3xl': ['3rem', { lineHeight: '3.3rem' }],
        '4xl': ['4rem', { lineHeight: '4.2rem' }],
        '5xl': ['5rem', { lineHeight: '5.1rem' }],
      },
      letterSpacing: { widest: '0.24em', wide2: '0.14em' },
      maxWidth: { content: '80rem' },
      borderRadius: { DEFAULT: '3px', sm: '2px', md: '4px', lg: '6px' },
      boxShadow: {
        nav: '0 6px 24px -12px rgba(11,31,51,0.55)',
        card: '0 18px 40px -24px rgba(11,31,51,0.35)',
        lift: '0 24px 60px -28px rgba(11,31,51,0.45)',
      },
      transitionTimingFunction: { out: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      keyframes: {
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(16px)' }, '100%': { opacity: '1', transform: 'none' } },
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
      },
      animation: {
        'fade-up': 'fadeUp 700ms cubic-bezier(0.22,1,0.36,1) both',
        'fade-in': 'fadeIn 300ms ease-out both',
      },
    },
  },
  plugins: [],
};
