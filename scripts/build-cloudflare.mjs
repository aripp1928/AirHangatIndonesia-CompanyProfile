/**
 * Build khusus Cloudflare Workers + Static Assets.
 *
 * Berbeda dari GitHub Pages:
 * - situs dilayani di root (`/`), bukan subpath repo;
 * - manajemen pengguna lewat endpoint same-origin `/api/admin-users`
 *   (Cloudflare Worker mem-proxy ke Supabase Edge Function `admin-users`).
 *
 * Env build Cloudflare yang lazim diatur:
 * - VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY (wajib untuk mode produksi)
 * - VITE_SEO_SITE_URL (opsional; override URL kanonis saat build, mis. domain final)
 */
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const env = {
  ...process.env,
  VITE_BASE_PATH: process.env.CLOUDFLARE_BASE_PATH || '/',
  VITE_ADMIN_USERS_ENDPOINT: process.env.VITE_ADMIN_USERS_ENDPOINT || '/api/admin-users',
};

function run(label, nodeArgs) {
  const result = spawnSync(process.execPath, nodeArgs, {
    cwd: root,
    env,
    stdio: 'inherit',
  });
  if (result.error) {
    console.error(`[cloudflare] Gagal menjalankan ${label}: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run('Vite build', [join(root, 'node_modules', 'vite', 'bin', 'vite.js'), 'build']);
// Muat .env lokal untuk prepare-pages (di CI, env proses sudah tersedia dan menang).
run('prepare-pages', [
  '--env-file-if-exists=.env',
  join(root, 'scripts', 'prepare-pages.mjs'),
]);

console.log('[cloudflare] Build selesai: dist/ siap untuk `wrangler deploy`.');
