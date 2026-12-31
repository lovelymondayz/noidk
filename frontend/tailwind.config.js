/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Neutrals carry a little of the beet primary. See DESIGN.md.
        bg: '#F4ECF0',
        surface: '#FFFFFF',
        'surface-alt': '#EADFE5',
        border: '#DCCDD5',
        'border-strong': '#94818A',
        text: '#2A1C23',
        'text-muted': '#62535B',
        'text-subtle': '#75666D',
        primary: '#A3195B',
        'primary-hover': '#8A134C',
        'primary-active': '#710F3E',
        'primary-subtle': '#FBEAF2',
        success: '#22C55E',
        'success-subtle': '#F0FDF4',
        warning: '#F59E0B',
        'warning-subtle': '#FFFBEB',
        danger: '#EF4444',
        'danger-subtle': '#FEF2F2',
        info: '#3B82F6',
        'info-subtle': '#EFF6FF',
      },
      fontFamily: {
        sans: ['Inter Variable', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        sm: '0.375rem',
        md: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
        full: '9999px',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(15, 23, 42, 0.06)',
        md: '0 2px 8px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)',
        lg: '0 8px 24px rgba(15, 23, 42, 0.12), 0 2px 6px rgba(15, 23, 42, 0.06)',
      },
      transitionDuration: {
        fast: '120ms',
        base: '200ms',
        slow: '320ms',
        enter: '480ms',
      },
      keyframes: {
        // The slip feeds out of the printer slot. Transform only; the slot clips it.
        print: { from: { transform: 'translateY(-100%)' }, to: { transform: 'none' } },
      },
      animation: { print: 'print 480ms ease-out both' },
    },
  },
  plugins: [require('@tailwindcss/forms')],
}
