import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // IMPORTANT: This must match your GitHub repository name.
  // Example: If your repo is https://github.com/user/my-shop, this should be '/my-shop/'
  base: '/na-poridhan-catalog/',
  build: {
    outDir: 'dist',
  }
});