/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./*.html', './js/**/*.js'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif']
      },
      // palette taken from the Kodiak Island Family Dentistry logo
      colors: {
        kodiak: { DEFAULT: '#1d4250', deep: '#0f2a33', light: '#3f6f7d' },
        glacier: { DEFAULT: '#a5d8da', deep: '#6fc0c4' },
        mist: '#e4f1f1',
        sand: '#f6f3ec',
        salmon: '#ff8a65'
      }
    }
  }
}
