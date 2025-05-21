/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
    darkMode: 'class', // Habilita el modo oscuro usando la clase 'dark'
    theme: {
      extend: {
        colors: {
          // Puedes definir colores personalizados si lo deseas
          primary: {
            light: '#3b82f6', // Azul para tema claro
            dark: '#60a5fa',  // Azul más claro para tema oscuro
          },
        },
      },
    },
    plugins: [],
  }