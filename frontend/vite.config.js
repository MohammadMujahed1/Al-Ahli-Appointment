import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // In development, calls to /api go to the Express server on port 5000.
    proxy: { '/api': 'http://localhost:5000' },
  },
  test: { environment: 'jsdom', globals: true },
});
