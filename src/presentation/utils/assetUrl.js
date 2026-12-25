/**
 * Prefix path aset root-relative (mis. `/images/…`) dengan base URL aplikasi
 * sehingga tetap valid saat di-deploy di subpath GitHub Pages
 * (`/AirHangatIndonesia-CompanyProfile/`) maupun di root/custom domain.
 */
export function assetUrl(value) {
  const src = String(value ?? '').trim();
  if (!src) return '';
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  if (!src.startsWith('/')) return src;
  const base = String(import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  if (!base) return src;
  if (src === base || src.startsWith(`${base}/`)) return src;
  return `${base}${src}`;
}

/** Path aplikasi (tanpa origin) yang sudah memperhitungkan base URL deploy. */
export function appPath(path) {
  const clean = String(path ?? '').replace(/^\/+/, '');
  const base = String(import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  if (!clean) return `${base}/`;
  return `${base}/${clean}`;
}

export default assetUrl;
