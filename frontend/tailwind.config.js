/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Government & Enterprise Color System
        gov: {
          blue: {
            50: '#eff6ff',
            100: '#dbeafe',
            200: '#bfdbfe',
            300: '#93c5fd',
            400: '#60a5fa',
            500: '#3b82f6',
            600: '#2563eb',
            700: '#1d4ed8',
            800: '#1e40af',
            900: '#1e3a8a', // Core Enterprise Blue
            950: '#172554',
          },
          slate: {
            50: '#f8fafc',  // Page Background
            100: '#f1f5f9', // Card Hover / Subtly Tinted Header
            200: '#e2e8f0', // Border Soft Gray
            300: '#cbd5e1', // Disabled Border
            400: '#94a3b8', // Secondary Icon / Muted Text
            500: '#64748b', // Secondary Text
            600: '#475569', // Dark Slate Label
            700: '#334155', // Body Dark Text
            800: '#1e293b', // Deep Text / Heading
            900: '#0f172a', // Main Text / Dark UI
            950: '#020617',
          },
          status: {
            success: '#15803d',
            'success-bg': '#f0fdf4',
            'success-border': '#bbf7d0',
            warning: '#b45309',
            'warning-bg': '#fffbeb',
            'warning-border': '#fde68a',
            error: '#b91c1c',
            'error-bg': '#fef2f2',
            'error-border': '#fecaca',
            info: '#1d4ed8',
            'info-bg': '#eff6ff',
            'info-border': '#bfdbfe',
          }
        }
      },
      fontFamily: {
        sans: [
          'Inter',
          'Source Sans Pro',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(15, 23, 42, 0.05)',
        'card': '0 1px 3px 0 rgba(15, 23, 42, 0.08), 0 1px 2px -1px rgba(15, 23, 42, 0.08)',
        'dropdown': '0 4px 6px -1px rgba(15, 23, 42, 0.1), 0 2px 4px -2px rgba(15, 23, 42, 0.1)',
        'modal': '0 20px 25px -5px rgba(15, 23, 42, 0.1), 0 8px 10px -6px rgba(15, 23, 42, 0.1)',
      },
      borderRadius: {
        'gov': '4px', // Enterprise-grade sharp/subtle rounded corner (no huge rounded corners)
        'gov-lg': '6px',
      }
    },
  },
  plugins: [],
}
