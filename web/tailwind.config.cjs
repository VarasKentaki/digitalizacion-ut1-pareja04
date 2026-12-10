module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Grenze Gotisch', 'Georgia', 'serif'],
        body: ['Hanken Grotesk', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  daisyui: {
    themes: [
      {
        queseria: {
          primary: '#3550a8',
          'primary-content': '#f5efdf',
          secondary: '#72553c',
          'secondary-content': '#f5efdf',
          accent: '#a27a2d',
          'accent-content': '#fff9e8',
          neutral: '#473a31',
          'neutral-content': '#f5efdf',
          'base-100': '#f2ead8',
          'base-200': '#e8dcc5',
          'base-300': '#d9c8a9',
          'base-content': '#382d25',
          info: '#466d89',
          success: '#547551',
          warning: '#9a6d21',
          error: '#9b493e',
        },
      },
      'dracula',
    ],
    darkTheme: 'dracula',
    logs: false,
  },
  plugins: [require('daisyui')],
}
