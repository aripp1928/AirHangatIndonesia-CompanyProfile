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

const builtHtml = readFileSync(indexFile, 'utf8');

function normalizeBase(value) {
  let base = String(value || '/').trim();
  if (!base.startsWith('/')) base = `/${base}`;
  if (!base.endsWith('/')) base = `${base}/`;
  return base;
}

function detectBase(html) {
  const match = html.match(/<link[^>]+rel="icon"[^>]+href="([^"]+)"/i);
  const suffix = 'images/logo/ahi-mark.png';
  if (match && match[1].endsWith(suffix)) {
    return normalizeBase(match[1].slice(0, -suffix.length));
  }
  return normalizeBase(process.env.VITE_BASE_PATH || '/AirHangatIndonesia-CompanyProfile/');
}

const basePath = detectBase(builtHtml);
const supabaseUrl = String(process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const supabaseAnonKey = String(process.env.VITE_SUPABASE_ANON_KEY || '');

async function fetchRest(path) {
  if (!supabaseUrl || !supabaseAnonKey) return null;
  try {
    const headers = {
      apikey: supabaseAnonKey,
      Accept: 'application/json',
    };
    // Publishable/secret key baru bukan JWT: cukup dikirim lewat header apikey.
    if (supabaseAnonKey.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${supabaseAnonKey}`;
    }
    const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, { headers });
    if (!response.ok) {
      console.warn(`[prepare-pages] Gagal mengambil ${path}: HTTP ${response.status}; memakai data seed.`);
      return null;
    }
    return await response.json();
  } catch (error) {
    console.warn(`[prepare-pages] Gagal menghubungi Supabase (${error.message}); memakai data seed.`);
    return null;
  }
}

function mergeSettings(raw) {
  const defaults = seedContent.settings;
  const data = raw && typeof raw === 'object' ? raw : {};
  return {
    ...defaults,
    ...data,
    seo: { ...defaults.seo, ...(data.seo ?? {}) },
    socials: { ...defaults.socials, ...(data.socials ?? {}) },
  };
}

const [settingsRows, productRows, articleRows] = await Promise.all([
  fetchRest('settings?id=eq.site&select=data'),
  fetchRest('products?select=slug,name,excerpt,image,updated_at,published_at&order=sort_order.asc'),
  fetchRest('articles?select=slug,title,excerpt,image,updated_at,date&order=sort_order.asc'),
]);

const settings = mergeSettings(Array.isArray(settingsRows) ? settingsRows[0]?.data : null);
const seo = settings.seo ?? {};
const siteName = settings.siteName || 'Air Hangat Indonesia';

function isAbsoluteUrl(value) {
  return /^https?:\/\//i.test(String(value ?? ''));
}

function trimTrailingSlash(value) {
  return String(value ?? '').trim().replace(/\/+$/, '');
}

function resolveSiteUrl() {
  const explicit = trimTrailingSlash(process.env.VITE_SEO_SITE_URL);
  if (isAbsoluteUrl(explicit)) return explicit;
  const configured = trimTrailingSlash(seo.siteUrl);
  if (isAbsoluteUrl(configured)) return configured;
  const cleanBase = basePath === '/' ? '' : trimTrailingSlash(basePath);
  return `https://aripp1928.github.io${cleanBase}`;
}

const siteUrl = resolveSiteUrl();
const allowIndexing = seo.allowIndexing !== false;

const products = (Array.isArray(productRows) && productRows.length
  ? productRows
  : seedContent.products
).map((item) => ({
  slug: item.slug,
  name: item.name,
  excerpt: item.excerpt ?? '',
  image: item.image ?? '',
  updatedAt: item.updated_at ?? null,
}));

const articles = (Array.isArray(articleRows) && articleRows.length
  ? articleRows
  : seedContent.articles
).map((item) => ({
  slug: item.slug,
  title: item.title,
  excerpt: item.excerpt ?? '',
  image: item.image ?? '',
  updatedAt: item.updated_at ?? item.date ?? null,
}));

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function absoluteAsset(value, fallback = '/images/logo/ahi-logo.png') {
  const raw = String(value || fallback).trim();
  if (/^https?:\/\//i.test(raw) || raw.startsWith('data:')) return raw;
  return `${siteUrl}${raw.startsWith('/') ? '' : '/'}${raw}`;
}

function absolutePage(cleanPath) {
  const clean = String(cleanPath ?? '').replace(/^\/+|\/+$/g, '');
  if (!clean) return `${siteUrl}/`;
  // GitHub Pages menyajikan rute folder dengan trailing slash (mis. /produk/).
  // Samakan canonical & sitemap dengan URL final agar tidak melewati redirect 301.
  return `${siteUrl}/${clean}${/\.[a-z0-9]+$/i.test(clean) ? '' : '/'}`;
}

function buildJsonLd() {
  const organization = {
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: settings.legalName || siteName,
    alternateName: siteName,
    url: `${siteUrl}/`,
    logo: absoluteAsset('/images/logo/ahi-mark.png'),
    slogan: settings.tagline || undefined,
    description: settings.description || undefined,
    telephone: settings.phone || undefined,
    email: settings.email || undefined,
    foundingDate: settings.foundedYear ? String(settings.foundedYear) : undefined,
    address: settings.address
      ? { '@type': 'PostalAddress', streetAddress: settings.address, addressCountry: 'ID' }
      : undefined,
    sameAs: [settings.socials?.instagram, settings.socials?.facebook, settings.socials?.tiktok].filter(Boolean),
  };
  const website = {
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: `${siteUrl}/`,
    name: siteName,
    inLanguage: 'id-ID',
    publisher: { '@id': `${siteUrl}/#organization` },
  };
  return { '@context': 'https://schema.org', '@graph': [organization, website] };
}

function renderSeoBlock({
  title,
  description,
  image = seo.ogImage || '/images/logo/ahi-logo.png',
  canonical,
  type = 'website',
  noindex = false,
}) {
  const fullTitle = title ? `${title} — ${siteName}` : (seo.title || `${siteName} — ${settings.tagline || ''}`).trim();
  const finalDescription = String(description || seo.description || settings.description || '').trim();
  const finalCanonical = canonical ?? `${siteUrl}/`;
  const finalImage = absoluteAsset(image);
  const indexable = allowIndexing && !noindex;
  const robots = indexable ? 'index, follow' : 'noindex, nofollow';
  const lines = [
    '<!-- seo:start -->',
    `<title>${escapeHtml(fullTitle || siteName)}</title>`,
    `<meta name="description" content="${escapeHtml(finalDescription)}" />`,
  ];
  if (seo.keywords) lines.push(`<meta name="keywords" content="${escapeHtml(seo.keywords)}" />`);
  lines.push(`<meta name="author" content="${escapeHtml(settings.legalName || siteName)}" />`);
  lines.push(`<meta name="robots" content="${robots}" />`);
  if (seo.googleSiteVerification) {
    lines.push(
      `<meta name="google-site-verification" content="${escapeHtml(String(seo.googleSiteVerification).trim())}" />`,
    );
  }
  lines.push(`<link rel="canonical" href="${escapeHtml(finalCanonical)}" />`);
  lines.push(`<meta property="og:type" content="${escapeHtml(type)}" />`);
  lines.push(`<meta property="og:site_name" content="${escapeHtml(siteName)}" />`);
  lines.push(`<meta property="og:locale" content="id_ID" />`);
  lines.push(`<meta property="og:title" content="${escapeHtml(fullTitle || siteName)}" />`);
  lines.push(`<meta property="og:description" content="${escapeHtml(finalDescription)}" />`);
  lines.push(`<meta property="og:url" content="${escapeHtml(finalCanonical)}" />`);
  lines.push(`<meta property="og:image" content="${escapeHtml(finalImage)}" />`);
  lines.push(`<meta property="og:image:alt" content="${escapeHtml(fullTitle || siteName)}" />`);
  lines.push('<meta name="twitter:card" content="summary_large_image" />');
  lines.push(`<meta name="twitter:title" content="${escapeHtml(fullTitle || siteName)}" />`);
  lines.push(`<meta name="twitter:description" content="${escapeHtml(finalDescription)}" />`);
  lines.push(`<meta name="twitter:image" content="${escapeHtml(finalImage)}" />`);
  const handle = String(seo.twitterHandle || '').trim();
  if (handle) {
    const normalized = handle.startsWith('@') ? handle : `@${handle}`;
    lines.push(`<meta name="twitter:site" content="${escapeHtml(normalized)}" />`);
    lines.push(`<meta name="twitter:creator" content="${escapeHtml(normalized)}" />`);
  }
  const jsonLd = JSON.stringify(buildJsonLd()).replace(/</g, '\\u003c');
  lines.push(`<script type="application/ld+json">${jsonLd}</script>`);
  lines.push('<!-- seo:end -->');
  return lines.join('\n    ');
}

const SEO_BLOCK = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/;

function renderHtml(seoBlock) {
  if (!SEO_BLOCK.test(builtHtml)) {
    throw new Error('Penanda <!-- seo:start --> ... <!-- seo:end --> tidak ditemukan di dist/index.html.');
  }
  return builtHtml.replace(SEO_BLOCK, seoBlock);
}

/** @type {Map<string, { title: string, description?: string, image?: string, type?: string, noindex?: boolean, priority?: string, changefreq?: string, lastmod?: string, sitemap?: boolean }>} */
const routes = new Map();

function addRoute(clean, meta) {
  const key = String(clean || '').replace(/^\/+|\/+$/g, '');
  if (key && !/^[a-z0-9][a-z0-9/_-]*$/i.test(key)) return;
  if (!routes.has(key)) routes.set(key, meta);
}

addRoute('', {
  title: null,
  description: seo.description || settings.description,
  canonical: `${siteUrl}/`,
  priority: '1.0',
  changefreq: 'weekly',
  sitemap: true,
});
addRoute('produk', {
  title: 'Produk',
  description:
    'Katalog lengkap water heater listrik, gas, solar, heat pump, filter air, dan panel surya bergaransi resmi dari merek terpercaya di Indonesia.',
  priority: '0.9',
  changefreq: 'daily',
  sitemap: true,
});
addRoute('layanan', {
  title: 'Layanan',
  description:
    'Layanan konsultasi, survei lokasi, instalasi profesional, dan purna jual water heater, filter air, serta panel surya dari PT Air Hangat Indonesia.',
  priority: '0.8',
  changefreq: 'weekly',
  sitemap: true,
});
addRoute('tentang-kami', {
  title: 'Tentang Kami',
  description: seedContent.about.intro,
  image: seedContent.about.imageMain,
  type: 'AboutPage',
  priority: '0.7',
  changefreq: 'monthly',
  sitemap: true,
});
addRoute('jurnal', {
  title: 'Jurnal',
  description:
    'Artikel, panduan, dan tips hemat energi seputar water heater, filter air, panel surya, dan perawatan instalasi dari tim Air Hangat Indonesia.',
  priority: '0.8',
  changefreq: 'weekly',
  sitemap: true,
});
addRoute('kontak', {
  title: 'Kontak',
  description:
    'Hubungi PT Air Hangat Indonesia untuk konsultasi, penawaran produk, survei instalasi, servis, atau kerja sama proyek water heater dan energi surya.',
  priority: '0.7',
  changefreq: 'monthly',
  sitemap: true,
});
addRoute('kebijakan-privasi', {
  title: 'Kebijakan Privasi',
  description: 'Kebijakan privasi PT Air Hangat Indonesia mengenai pengumpulan dan penggunaan data pengunjung situs.',
  priority: '0.3',
  changefreq: 'yearly',
  sitemap: true,
});
addRoute('syarat-ketentuan', {
  title: 'Syarat & Ketentuan',
  description: 'Syarat dan ketentuan penggunaan situs, produk, dan layanan PT Air Hangat Indonesia.',
  priority: '0.3',
  changefreq: 'yearly',
  sitemap: true,
});

for (const product of products) {
  if (!product.slug) continue;
  addRoute(`produk/${product.slug}`, {
    title: product.name,
    description: product.excerpt,
    image: product.image,
    type: 'product',
    priority: '0.6',
    changefreq: 'weekly',
    lastmod: product.updatedAt,
    sitemap: true,
  });
}

for (const article of articles) {
  if (!article.slug) continue;
  addRoute(`jurnal/${article.slug}`, {
    title: article.title,
    description: article.excerpt,
    image: article.image,
    type: 'article',
    priority: '0.6',
    changefreq: 'monthly',
    lastmod: article.updatedAt,
    sitemap: true,
  });
}

for (const legacy of ['shop', 'jasa-servis', 'blog', 'kontak-kami', 'privacy-policy']) {
  addRoute(legacy, { title: 'Dialihkan', description: settings.description, noindex: true, sitemap: false });
}

for (const adminRoute of [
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
]) {
  addRoute(adminRoute, { title: 'CMS', description: 'Area manajemen konten Air Hangat Indonesia.', noindex: true, sitemap: false });
}

let written = 0;
for (const [clean, meta] of routes) {
  const canonical = meta.canonical ?? absolutePage(clean);
  const seoBlock = renderSeoBlock({
    title: meta.title,
    description: meta.description,
    image: meta.image,
    canonical,
    type: meta.type,
    noindex: Boolean(meta.noindex),
  });
  const html = renderHtml(seoBlock);
  if (!clean) {
    writeFileSync(indexFile, html);
  } else {
    const dir = join(dist, clean);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), html);
  }
  written += 1;
}

const notFoundHtml = renderHtml(
  renderSeoBlock({
    title: 'Halaman tidak ditemukan',
    description: 'Halaman yang Anda cari tidak ditemukan di situs Air Hangat Indonesia.',
    canonical: `${siteUrl}/404`,
    noindex: true,
  }),
);
writeFileSync(join(dist, '404.html'), notFoundHtml);
writeFileSync(join(dist, '.nojekyll'), '');

const sitemapEntries = [];
for (const [clean, meta] of routes) {
  if (!meta.sitemap) continue;
  const loc = clean ? absolutePage(clean) : `${siteUrl}/`;
  const lastmod = meta.lastmod ? `<lastmod>${escapeXml(String(meta.lastmod).slice(0, 10))}</lastmod>` : '';
  sitemapEntries.push(
    `  <url>\n    <loc>${escapeXml(loc)}</loc>${lastmod ? `\n    ${lastmod}` : ''}\n    <changefreq>${meta.changefreq || 'monthly'}</changefreq>\n    <priority>${meta.priority || '0.5'}</priority>\n  </url>`,
  );
}
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries.join('\n')}\n</urlset>\n`;
writeFileSync(join(dist, 'sitemap.xml'), sitemapXml);

const robotsLines = ['User-agent: *'];
if (allowIndexing) {
  robotsLines.push(`Allow: ${basePath}`);
  robotsLines.push(`Disallow: ${basePath}admin/`);
  robotsLines.push(`Disallow: ${basePath}login`);
  robotsLines.push('');
  robotsLines.push(`Sitemap: ${siteUrl}/sitemap.xml`);
} else {
  robotsLines.push(`Disallow: ${basePath}`);
}
writeFileSync(join(dist, 'robots.txt'), `${robotsLines.join('\n')}\n`);

console.log(
  `Situs siap: base ${basePath}, ${written} halaman rute, sitemap.xml (${sitemapEntries.length} URL), robots.txt (indexing: ${allowIndexing ? 'on' : 'off'}), 404.html, .nojekyll.`,
);
