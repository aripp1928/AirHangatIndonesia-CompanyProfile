import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { seedContent } from '../src/infrastructure/seedContent.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const indexFile = join(dist, 'index.html');

if (!existsSync(indexFile)) {
  throw new Error('dist/index.html tidak ditemukan. Jalankan vite build terlebih dahulu.');
}

const html = readFileSync(indexFile);
writeFileSync(join(dist, '404.html'), html);
writeFileSync(join(dist, '.nojekyll'), '');

const staticRoutes = [
  'produk',
  'layanan',
  'tentang-kami',
  'jurnal',
  'kontak',
  'kebijakan-privasi',
  'syarat-ketentuan',
  'login',
  'admin',
  'admin/login',
  'admin/beranda',
  'admin/tentang',
  'admin/testimoni',
  'admin/produk',
  'admin/kategori',
  'admin/layanan',
  'admin/jurnal',
  'admin/pesan',
  'admin/komentar',
  'admin/media',
  'admin/pengguna',
  'admin/aktivitas',
  'admin/profil',
  'admin/pengaturan',
];

const legacyRoutes = ['shop', 'jasa-servis', 'blog', 'kontak-kami', 'privacy-policy'];
const productRoutes = seedContent.products.map((product) => `produk/${product.slug}`);
const articleRoutes = seedContent.articles.map((article) => `jurnal/${article.slug}`);

const routes = new Set([...staticRoutes, ...legacyRoutes, ...productRoutes, ...articleRoutes]);
let written = 0;

for (const route of routes) {
  const clean = String(route).replace(/^\/+|\/+$/g, '');
  if (!clean || !/^[a-z0-9][a-z0-9/_-]*$/i.test(clean)) continue;
  const dir = join(dist, clean);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  written += 1;
}

console.log(`GitHub Pages siap: 404.html, .nojekyll, dan ${written} folder rute dibuat.`);
