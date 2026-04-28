/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  safelist: [
    'bg-primary',
    'text-white',
    'text-secondary',
    'text-accent',
    'hover:text-accent',
    'hover:bg-secondary',
    'hover:text-white',
    'hover:brightness-110',
    'hover:border-white/20',
    'bg-primary/30',
    'bg-primary/95',
    'backdrop-blur-sm',
    'border-white/10',
    'from-[#A97142]',
    'via-[#F7E27C]',
    'to-[#A97142]',
    'border-secondary',
    'text-3xl',
    'md:text-4xl',
    'lg:text-5xl',
    'text-xl',
    'md:text-2xl',
    'lg:text-3xl',
    'text-sm',
    'md:text-base',
    'lg:text-lg',
    'md:p-6',
    'py-12',
    'md:py-16',
    'lg:py-24',
    'hidden',
    'md:hidden',
    'md:block',
    'block',
    'md:order-none',
    'order-first',
    'order-last'
  ],
  theme: {
    extend: {
      colors: {
        primary: "#003366", // Arka Plan
        secondary: "#00BFFF", // Ä°kincil Metin
        accent: "#FFD700", // Hover â€“ AltÄ±n
        white: "#FFFFFF", // Metin
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      fontSize: {
        'heading': ['clamp(2.5rem, 5vw, 4rem)', { lineHeight: '1.1' }],
        'subheading': ['1.5rem', { lineHeight: '1.75rem' }],
        'paragraph': ['1rem', { lineHeight: '1.5rem' }],
      },
      borderRadius: {
        DEFAULT: '16px',
      },
      spacing: {
        'section': '96px',
        'card': '24px',
      },
    },
  },
  plugins: [],
} 
