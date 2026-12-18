/** @type {import('tailwindcss').Config} */
export default {
  content: {
    relative: true,
    files: [
      './src/**/*.{html,ejs,hbs,ts,js}',
      '../kumu/src/**/*.{html,ejs,hbs,ts,js}',
      '../hacksaw/src/**/*.{html,ejs,hbs,ts,js}',
      '../3d/src/**/*.{html,ejs,hbs,ts,js}',
      '../assets/dist/**/*.{html,ejs,hbs,ts,js}',
      '!../**/node_modules/**/*',
    ],
  },
  theme: {
    extend: {},
  },
  plugins: [],
};
