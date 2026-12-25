import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

function normalizeBase(value) {
  let base = String(value || '/').trim();
  if (!base.startsWith('/')) base = `/${base}`;
  if (!base.endsWith('/')) base = `${base}/`;
  return base;
}

/**
 * Pisahkan vendor besar ke chunk sendiri agar cache browser bertahan lama
 * ketika kode aplikasi berubah (hash chunk vendor tetap stabil).
 */
function manualChunks(id) {
  if (!id.includes('node_modules')) return undefined;
  if (id.includes('@supabase')) return 'vendor-supabase';
  if (id.includes('lucide-react')) return 'vendor-icons';
  if (
    id.includes('react-dom') ||
    id.includes('react-router') ||
    id.includes('/react/') ||
    id.includes('scheduler')
  ) {
    return 'vendor-react';
  }
  return 'vendor';
}

/**
 * `VITE_BASE_PATH` mengatur subpath deploy (mis. `/AirHangatIndonesia-CompanyProfile/`).
 * Build produksi & preview default ke subpath GitHub Pages; development lokal tetap di root.
 * Gunakan `VITE_BASE_PATH=/` untuk build di root/custom domain.
 */
export default defineConfig(({ command, isPreview }) => {
  const fallbackBase = command === 'build' || isPreview ? '/AirHangatIndonesia-CompanyProfile/' : '/';
  const envBase = globalThis.process?.env?.VITE_BASE_PATH;
  return {
    base: normalizeBase(envBase || fallbackBase),
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react()],
    build: {
      rolldownOptions: {
        output: {
          manualChunks,
        },
      },
    },
  };
});
