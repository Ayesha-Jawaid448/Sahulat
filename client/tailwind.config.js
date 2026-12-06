export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      colors: {
        brand: { 50: '#EFF8F4', 100: '#D9EFE5', 200: '#B4E0CD', 300: '#83C9AC', 400: '#55AA89', 500: '#27836A', 600: '#1F6B56', 700: '#185543', 800: '#123E32' },
        sand: { DEFAULT: '#F5F7F2', 100: '#E9EEE7' },
        ink: { DEFAULT: '#19342E', soft: '#63746E' },
        line: '#DDE7DE',
        citrus: { 100: '#FFF1D8', 400: '#E8A43A', 600: '#A96812' },
      },
      boxShadow: { soft: '0 1px 2px rgba(25,52,46,.04), 0 12px 30px -18px rgba(25,52,46,.24)', lift: '0 14px 34px -18px rgba(25,52,46,.3)' },
    },
  },
  plugins: [],
};
