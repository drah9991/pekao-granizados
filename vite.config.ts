import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { VitePWA } from 'vite-plugin-pwa';
import { visualizer } from 'rollup-plugin-visualizer';

/**
 * Abre la conexión TLS con Supabase mientras se descarga el JS (auth es la primera petición).
 * Se inyecta aquí y no con %VITE_SUPABASE_URL% en index.html: sin esa variable (CI, build local
 * sin .env) el marcador quedaba literal y decodeURI rompía el build con "URI malformed".
 */
function supabasePreconnect(supabaseUrl: string | undefined): Plugin {
  return {
    name: "pekao-supabase-preconnect",
    transformIndexHtml() {
      if (!supabaseUrl) return [];
      let origin: string;
      try {
        origin = new URL(supabaseUrl).origin;
      } catch {
        return [];
      }
      return [
        { tag: "link", attrs: { rel: "preconnect", href: origin, crossorigin: "" }, injectTo: "head" },
        { tag: "link", attrs: { rel: "dns-prefetch", href: origin }, injectTo: "head" },
      ];
    },
  };
}

export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: mode === 'staging' ? 8085 : 8080,
    // Pre-transforma las páginas al arrancar para descubrir todas las dependencias
    // de una vez; si no, Vite recarga a mitad de navegación y los módulos lazy fallan.
    warmup: {
      clientFiles: ['./src/pages/**/*.tsx'],
    },
  },
  plugins: [
    react(),
    supabasePreconnect(loadEnv(mode, process.cwd(), "VITE_").VITE_SUPABASE_URL),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'placeholder.svg', 'pwa-192.png', 'pwa-512.png'],
      manifest: {
        name: 'Pekao Central',
        short_name: 'Pekao Central',
        description: 'Punto de Venta Multi-Tenant SaaS',
        theme_color: '#0F1117',
        background_color: '#0F1117',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
      }
    }),
    // Bundle analyzer (only in analyze mode)
    mode === 'analyze' ? visualizer({
      open: true,
      gzipSize: true,
      brotliSize: true,
      filename: 'dist/stats.html'
    }) : null
  ].filter(Boolean),
  build: {
    chunkSizeWarningLimit: 2000,
    sourcemap: mode === 'production' ? false : true,
    // Sin manualChunks: forzar chunks de vendor metía helpers compartidos en ellos y el
    // entry terminaba precargando xlsx/jspdf/recharts/framer-motion (~1.4 MB) en el arranque.
    // Rollup ya separa por import dinámico (lazy pages, ReportService).
    // Optimize deps
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: mode === 'production',
        drop_debugger: mode === 'production',
      }
    }
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
