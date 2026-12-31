export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Rajdhani', 'Space Grotesk', 'sans-serif'],
        grotesk: ['Space Grotesk', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        emerald: {
          accent: 'rgb(var(--accent-2) / <alpha-value>)',
          glow: 'rgb(var(--accent) / <alpha-value>)',
        },
        gold: '#D4AF37',
        purple: { deep: '#8B5CF6' },
      },
    },
  },
};