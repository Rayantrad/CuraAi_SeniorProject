/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {  
    extend: {
      extend: {
        colors: {
          primary: "#34d399",
        },
        fontFamily: {
          display: ["Manrope", "sans-serif"],
        },
        screens: {
          'xl2': {'max': '1206px'}, // custom breakpoint
        },
  
      },
  
    },
  },
  plugins: [],
}

