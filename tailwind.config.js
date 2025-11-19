/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#0EA5E9",
          dark: "#0369A1",
          light: "#7DD3FC"
        },
        ink: "#0b1220",
        paper: "#0a0f1c"
      },
      backgroundImage: {
        "grid-radial":
          "radial-gradient(circle at center, rgba(125, 211, 252, 0.15) 0, rgba(125, 211, 252, 0.06) 40%, transparent 60%), radial-gradient(ellipse at 80% -20%, rgba(14, 165, 233, 0.25), transparent 40%), radial-gradient(ellipse at -10% 120%, rgba(99, 102, 241, 0.18), transparent 50%)"
      }
    }
  },
  plugins: []
};

