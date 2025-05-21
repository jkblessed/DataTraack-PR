import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';
import path from 'path';

// https://astro.build/config
export default defineConfig({
  // Integración de React optimizada
  integrations: [
    react({
      include: ['**/*.jsx', '**/*.tsx'],
      // Activar SSR para mejor rendimiento
      ssr: true
    }),
    tailwind()
  ],
  // Mantener la configuración de alias existente
  vite: {
    resolve: {
      alias: {
        '@': path.resolve('./src'),
        '@components': path.resolve('./src/components'),
        '@layouts': path.resolve('./src/layouts'),
        '@pages': path.resolve('./src/pages'),
        '@services': path.resolve('./src/services')
      }
    },
    // Optimización de construcción
    build: {
      // Reducir el tamaño del bundle
      minify: 'terser',
      // Mejorar rendimiento de Astro
      cssCodeSplit: true
    },
    // Mejorar la experiencia de desarrollo
    server: {
      hmr: true
    }
  }
});