import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
    plugins: [react()],
    build: {
        outDir: 'dist',
        sourcemap: false,
        // Firebase auth is large and only needed once the app boots; splitting it
        // keeps the first paint (login screen) small.
        rollupOptions: {
            output: {
                manualChunks: {
                    firebase: ['firebase/app', 'firebase/auth'],
                    router: ['react-router-dom'],
                },
            },
        },
    },
    server: {
        port: 5173,
        // Local dev only: the SPA and API share an origin in production.
        proxy: { '/api': { target: 'http://localhost:8080', changeOrigin: true } },
    },
});
