/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'brand-primary': '#6366f1', // Indigo
        'brand-secondary': '#06b6d4', // Cyan
        'brand-accent': '#8b5cf6', // Violet
        'slate-soft': '#f8fafc',
        'slate-muted': '#64748b',
        'panel-bg': 'rgba(255, 255, 255, 0.7)',
        'panel-bg-dark': 'rgba(15, 23, 42, 0.8)',
        'neon-blue': '#3b82f6',
        'neon-green': '#10b981',
      },
      backgroundImage: {
        'soft-gradient': 'linear-gradient(135deg, #e0f2fe 0%, #ede9fe 50%, #f0fdf4 100%)',
        'dark-soft-gradient': 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #112240 100%)',
      },
      boxShadow: {
        'soft': '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
        'vibrant': '0 20px 25px -5px rgba(99, 102, 241, 0.1), 0 8px 10px -6px rgba(99, 102, 241, 0.1)',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
      }
    },
  },
  plugins: [],
}

