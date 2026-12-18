/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F8F4EB',
        sand: '#EFE7DA',
        ink: '#292822',
        grapefruit: '#E98C80',
        terracotta: '#B85D48',
        olive: '#747A5D',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        hero: ['clamp(3rem, 1.2rem + 6.2vw, 6rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        section: ['clamp(2.25rem, 1.3rem + 3.6vw, 4rem)', { lineHeight: '1.08', letterSpacing: '-0.015em' }],
        sub: ['clamp(1.75rem, 1.35rem + 1.5vw, 2.5rem)', { lineHeight: '1.12', letterSpacing: '-0.01em' }],
        title: ['clamp(1.5rem, 1.35rem + 0.5vw, 1.75rem)', { lineHeight: '1.15' }],
        body: ['clamp(1rem, 0.93rem + 0.25vw, 1.125rem)', { lineHeight: '1.75' }],
        ui: ['0.875rem', { lineHeight: '1.4', letterSpacing: '0.04em' }],
      },
      maxWidth: { prose: '720px', site: '1360px' },
    },
  },
  plugins: [],
}
