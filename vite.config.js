import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from 'url';
import { VitePWA } from 'vite-plugin-pwa';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'robots.txt', 'apple-touch-icon.png'],
      manifest: {
        name: 'Unidesk',
        short_name: 'Unidesk',
        description: 'Plataforma académica para estudantes universitários',
        theme_color: '#D7EB3C',
        background_color: '#F6F7F2',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        orientation: 'portrait-primary',
        lang: 'pt',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        // Só o núcleo vai para a cache de instalação. O editor, o leitor de PDF e as
        // gramáticas de código (mais de 10 MB) ficam em cache à medida que são usados.
        globPatterns: ['index.html', '**/*.{js,css,ico,png,svg}', 'assets/*-latin-*.woff2'],
        globIgnores: ['assets/sob-pedido/**', 'assets/BlockEditor-*.css', 'assets/PDFViewer-*.css', 'pdf.worker.min.mjs'],
        runtimeCaching: [
          {
            // Ficheiros com hash no nome nunca mudam: servem-se sempre da cache.
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/assets/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'unidesk-assets',
              expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  optimizeDeps: {
    exclude: ['pdfjs-dist'],
  },
  build: {
    sourcemap: true,
    rollupOptions: {
      output: {
        // O editor, o leitor de PDF e as gramáticas de código vão para uma pasta à parte,
        // para ficarem fora da cache de instalação da PWA sem deixar de fora o resto da app.
        chunkFileNames: (chunk) =>
          /BlockEditor|PDFViewer/.test(chunk.name) ||
          chunk.moduleIds.some((id) => /node_modules\/(?:@shikijs|shiki|monaco-editor|@monaco-editor|@blocknote|pdfjs-dist|react-pdf|katex|highlight\.js|lowlight)\//.test(id))
            ? 'assets/sob-pedido/[name]-[hash].js'
            : 'assets/[name]-[hash].js',
      },
    },
  },
}));
