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
        emerald: { accent: '#10B981', glow: '#00FF9C' },
        gold: '#D4AF37',
        purple: { deep: '#8B5CF6' },
      },
    },
  },
};
