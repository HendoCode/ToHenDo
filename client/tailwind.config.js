/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#eef2ff",
          100: "#e0e7ff",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
          900: "#312e81",
        },
        income:  "#10b981",
        expense: "#f43f5e",
        transfer:"#6366f1",
        warning: "#f59e0b",
      },
    },
  },
  plugins: [],
};
