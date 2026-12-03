import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' deixa o site funcionar em qualquer pasta (ex.: GitHub Pages) sem mudar caminhos
export default defineConfig({
  plugins: [react()],
  base: './',
});
