module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#000000",
        card: "#111111",
        accent: "#aaff00",
        muted: "#888888",
      },
      borderRadius: {
        xl: "1rem",
        xxl: "1.5rem",
      },
      fontFamily: {
        'sans': ['"General Sans"', 'sans-serif'],
        'satoshi': ['Satoshi', 'sans-serif'],
        'inter': ['Inter', 'sans-serif'],
      },
      fontSize: {
        'hero': ['56px', {
          fontWeight: '700',
        }],
        'hero-sm': ['64px', {
          fontWeight: '700',
        }],
        'section-head': ['32px', {
          fontWeight: '600',
        }],
        'section-head-sm': ['40px', {
          fontWeight: '600',
        }],
        'body': ['16px', {
          fontWeight: '400',
        }],
        'body-sm': ['18px', {
          fontWeight: '400',
        }],
      },
    },
  },
  plugins: [],
};