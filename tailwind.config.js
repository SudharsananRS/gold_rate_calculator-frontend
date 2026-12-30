/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        gold: {
          50: "#fffbeb",
          100: "#fef3c7",
          200: "#fde68a",
          300: "#fcd34d",
          400: "#fbbf24",
          500: "#d4a574",
          600: "#b8860b",
          700: "#9a7209",
          800: "#785a07",
          900: "#5c4605",
        },
        charcoal: {
          850: "#14161c",
          900: "#0c0e12",
          950: "#07080b",
        },
      },
      fontFamily: {
        display: ["Georgia", "Cambria", "Times New Roman", "serif"],
        sans: [
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.06)",
        gold: "0 0 40px rgba(212, 165, 116, 0.15)",
      },
      backgroundImage: {
        "radial-gold":
          "radial-gradient(ellipse 85% 55% at 50% -18%, rgba(251, 211, 141, 0.18), transparent 55%)",
        "gold-glow":
          "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(212, 165, 116, 0.15), transparent 60%)",
      },
    },
  },
  plugins: [],
};
