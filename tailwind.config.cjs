/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg)',
        surface: 'var(--surface)',
        elevated: 'var(--surface-elevated)',
        ink: 'var(--ink)',
        muted: 'var(--ink-muted)',
        line: 'var(--border)',
        accent: 'var(--accent)',
        'accent-ink': 'var(--accent-ink)',
        xp: {
          blue: '#1F6AE1',
          navy: '#0A3A94',
          cream: '#ECE9D8',
          green: '#3E9D22',
          red: '#D94336',
        },
        primary: {
          400: 'var(--accent)',
          500: 'var(--accent)',
          600: 'var(--accent)',
        },
        secondary: {
          400: 'var(--ink-muted)',
          500: 'var(--ink-muted)',
          600: 'var(--surface-elevated)',
        },
        dark: {
          bg: 'var(--bg)',
          card: 'var(--surface)',
          text: 'var(--ink)',
          muted: 'var(--ink-muted)',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Tahoma', 'Verdana', 'sans-serif'],
        display: ['"Trebuchet MS"', '"Plus Jakarta Sans"', 'sans-serif'],
        pixel: ['"Pixelify Sans"', 'monospace'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
