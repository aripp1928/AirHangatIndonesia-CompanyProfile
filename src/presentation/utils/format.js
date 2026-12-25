const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

function toDate(value) {
  if (!value) return null;
  const date = DATE_ONLY.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value, { short = false } = {}) {
  const date = toDate(value);
  if (!date) return value || '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: short ? 'short' : 'long',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(value) {
  const date = toDate(value);
  if (!date) return value || '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatRelative(value) {
  const date = toDate(value);
  if (!date) return '-';
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((startOfToday - startOfDate) / 86400000);
  const time = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(date);

  if (diffDays === 0) return `Hari ini, ${time}`;
  if (diffDays === 1) return `Kemarin, ${time}`;
  if (diffDays > 1 && diffDays < 7) return `${diffDays} hari lalu`;
  return formatDate(value, { short: true });
}

export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function waLink(number, text = '') {
  const clean = String(number || '').replace(/\D/g, '');
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${clean}${query}`;
}

export function telHref(phone = '') {
  const clean = String(phone).replace(/[^\d+]/g, '');
  return `tel:${clean}`;
}

export function productInquiryText(product) {
  return `Halo Admin Air Hangat Indonesia, saya tertarik dengan produk ${product.name}. Mohon informasi harga terbaru, ketersediaan, dan proses pemasangannya. Terima kasih.`;
}

/** Normalize multi-line text into paragraph arrays. */
export function paragraphs(text = '') {
  return String(text)
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Extract YouTube-ish initials for logo fallback. */
export function titleCase(value = '') {
  return String(value)
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ');
}
