import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // shadcn-compatibles (via CSS vars, en hex de marca)
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        primary: {
          DEFAULT: 'var(--primary)',
          foreground: 'var(--primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--secondary)',
          foreground: 'var(--secondary-foreground)',
        },
        muted: {
          DEFAULT: 'var(--muted)',
          foreground: 'var(--muted-foreground)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: 'var(--accent-foreground)',
        },
        destructive: {
          DEFAULT: 'var(--destructive)',
          foreground: 'var(--destructive-foreground)',
        },
        card: {
          DEFAULT: 'var(--card)',
          foreground: 'var(--card-foreground)',
        },
        // Marca Talentia (hex directo → admite modificadores de opacidad)
        canvas: '#F4F2EE',
        surface: '#FFFFFF',
        ink: { DEFAULT: '#1A1726', soft: '#4B4558', muted: '#6B6577', faint: '#8C8598' },
        rail: { from: '#1A1740', via: '#241953', to: '#2A1C57' },
        brand: { DEFAULT: '#4F46E5', strong: '#3730A3' },
        ai: { DEFAULT: '#22D3EE', deep: '#0E9FBF', text: '#0B6E86', bg: '#E7FBFF' },
        violet: { DEFAULT: '#7C3AED', soft: '#8A6FE8' },
        success: { DEFAULT: '#10B981', deep: '#0E8F6A', bg: '#ECFDF5' },
        danger: { DEFAULT: '#F43F5E', deep: '#E04F5F', bg: '#FEF3F2' },
        warning: { DEFAULT: '#F59E0B', deep: '#B4790A', bg: '#FFFBEB' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 4px)',
        sm: 'calc(var(--radius) - 8px)',
      },
      boxShadow: {
        card: '0 1px 2px rgba(26,23,38,0.04), 0 10px 30px -18px rgba(26,23,38,0.25)',
        rail: '0 20px 50px -20px rgba(26,23,64,0.6)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'intro-bar': {
          from: { transform: 'scaleX(0)' },
          to: { transform: 'scaleX(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out',
        'intro-bar': 'intro-bar 4s linear forwards',
      },
    },
  },
  plugins: [],
};

export default config;
