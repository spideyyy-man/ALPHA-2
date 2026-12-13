import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
  ],
  server: {
    port: 5178,
    host: true,
    allowedHosts: true,
  },
  preview: {
    port: 5178,
    host: '127.0.0.1',
  },
  build: {
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 40,
            },
            {
              name: 'vendor-motion',
              test: /node_modules[\\/](gsap|@gsap|lenis|motion|framer-motion|lucide-react)[\\/]/,
              priority: 35,
            },
            {
              name: 'vendor-three-addons',
              test: /node_modules[\\/]three[\\/]examples[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-three',
              test: /node_modules[\\/]three[\\/]/,
              priority: 25,
            },
            {
              name: 'vendor-drei',
              test: /node_modules[\\/](@react-three[\\/]drei|three-stdlib|troika-.*|maath)[\\/]/,
              priority: 20,
            },
            {
              name: 'vendor-r3f',
              test: /node_modules[\\/](@react-three[\\/]fiber|zustand|its-fine|suspend-react)[\\/]/,
              priority: 15,
            },
          ],
        },
      },
    },
  },
});
