/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        paper: '#F2EEE5',
        ink: '#1F1D19',
        muted: '#6F6A61',
        rule: '#CEC6BA',
        accent: '#A64B36',
      },
      fontFamily: {
        sans: ['"Source Serif 4 Variable"', 'Georgia', '"Songti SC"', '"Noto Serif SC"', 'serif'],
        serif: ['"Source Serif 4 Variable"', 'Georgia', '"Songti SC"', '"Noto Serif SC"', 'serif'],
      },
    },
  },
  plugins: [],
}
