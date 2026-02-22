/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        green: {
          DEFAULT: "#2D6A4F",
          50: "#E8F5EE",
          100: "#D8F3DC",
          200: "#B7E4C7",
          300: "#95D5AB",
          400: "#74C68F",
          500: "#52B788",
          600: "#40916C",
          700: "#2D6A4F",
          800: "#1B4332",
          900: "#081C15",
        },
        sage: {
          DEFAULT: "#D8F3DC",
          light: "#E8F5EE",
          dark: "#B7E4C7",
        },
        brown: {
          DEFAULT: "#7C5332",
          light: "#A67C5B",
          dark: "#5C3D24",
        },
        yellow: {
          DEFAULT: "#F4A261",
          light: "#F7C59F",
          dark: "#E76F51",
        },
      },
      fontFamily: {
        sans: ["System"],
      },
    },
  },
  plugins: [],
};
