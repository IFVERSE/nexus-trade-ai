module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          purple: "#6C63FF",
          pink: "#FF6584",
          cyan: "#00D4FF",
          green: "#00FF88",
          orange: "#FF8C00",
          red: "#FF4444",
          yellow: "#FFD700",
        },
        dark: {
          900: "#050508",
          800: "#0A0A12",
          700: "#0F0F1A",
          600: "#13131F",
          500: "#1A1A2E",
          400: "#22223B",
          300: "#2A2A4A",
          200: "#3A3A5C",
        },
        light: {
          900: "#FFFFFF",
          800: "#F8F9FF",
          700: "#F0F2FF",
          600: "#E8EAFF",
          500: "#D8DAFF",
          400: "#C0C4FF",
          300: "#9CA3AF",
          200: "#6B7280",
        }
      },
      animation: {
        "pulse-slow": "pulse 3s infinite",
        "spin-slow": "spin 8s linear infinite",
        "float": "float 4s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite",
        "slide-up": "slideUp 0.4s ease-out",
        "fade-in": "fadeIn 0.5s ease-in-out",
        "shimmer": "shimmer 2s infinite",
        "ticker": "ticker 30s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        glow: {
          "0%, 100%": { boxShadow: "0 0 20px #6C63FF40" },
          "50%": { boxShadow: "0 0 40px #6C63FF80, 0 0 60px #6C63FF40" },
        },
        slideUp: {
          "0%": { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        ticker: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
}