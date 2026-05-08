/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#e9f6f0",
          400: "#3fbf86",
          500: "#2fa873",
          600: "#258a5e",
        },
      },
      fontFamily: {
        sans: ['"Nunito"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
