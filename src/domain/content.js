/**
 * Domain constants, value objects, and pure helpers.
 * This layer has no knowledge of React, the browser, or persistence.
 */

export const THEMES = {
  magenta: {
    key: 'magenta',
    label: 'Magenta',
    description: 'Aksen magenta cerah di atas biru laut',
    accent: '#E6007E',
    accentStrong: '#C00068',
    accentSoft: '#FCE4F1',
    accentContrast: '#FFFFFF',
    swatch: ['#E6007E', '#009FE3', '#005CB9'],
  },
  biru: {
    key: 'biru',
    label: 'Biru',
    description: 'Biru primer yang tegas dan profesional',
    accent: '#005CB9',
    accentStrong: '#004A94',
    accentSoft: '#E1EEFB',
    accentContrast: '#FFFFFF',
    swatch: ['#005CB9', '#009FE3', '#172B4D'],
  },
  langit: {
    key: 'langit',
    label: 'Langit',
    description: 'Sian cerah yang ringan dan menyegarkan',
    accent: '#009FE3',
    accentStrong: '#007FB8',
    accentSoft: '#DFF4FE',
    accentContrast: '#062B4A',
    swatch: ['#009FE3', '#007FB8', '#172B4D'],
  },
  samudra: {
    key: 'samudra',
    label: 'Samudra',
    description: 'Biru laut dalam yang tenang dan premium',
    accent: '#0B3B75',
    accentStrong: '#082C59',
    accentSoft: '#DDE9F7',
    accentContrast: '#FFFFFF',
    swatch: ['#0B3B75', '#005CB9', '#172B4D'],
  },
};

export const getTheme = (key) => THEMES[key] ?? THEMES.magenta;

export const SERVICE_ICON_OPTIONS = [
  { value: 'chat', label: 'Konsultasi' },
  { value: 'store', label: 'Retail & Proyek' },
  { value: 'wrench', label: 'Instalasi' },
  { value: 'refresh', label: 'Servis & Perawatan' },
  { value: 'shield', label: 'Garansi' },
  { value: 'headset', label: 'Dukungan 24/7' },
];

export const VALUE_ICON_OPTIONS = [
  { value: 'layers', label: 'Lengkap' },
  { value: 'shield', label: 'Garansi' },
  { value: 'wrench', label: 'Teknisi' },
  { value: 'headset', label: 'Layanan' },
  { value: 'leaf', label: 'Hemat Energi' },
  { value: 'sparkles', label: 'Kualitas' },
];

export const CONTENT_STATUS = {
  PUBLISHED: 'published',
  DRAFT: 'draft',
  SCHEDULED: 'scheduled',
  ARCHIVED: 'archived',
};

export const CONTENT_STATUS_OPTIONS = [
  { value: CONTENT_STATUS.PUBLISHED, label: 'Tayang di situs' },
  { value: CONTENT_STATUS.DRAFT, label: 'Draf (disembunyikan)' },
  { value: CONTENT_STATUS.SCHEDULED, label: 'Terjadwal' },
  { value: CONTENT_STATUS.ARCHIVED, label: 'Arsip' },
];

const STATUS_LABELS = {
  published: 'Tayang',
  draft: 'Draf',
  scheduled: 'Terjadwal',
  archived: 'Arsip',
};

export function normalizeContentStatus(status) {
  return STATUS_LABELS[status] ? status : CONTENT_STATUS.PUBLISHED;
}

export function getContentStatusLabel(status) {
  return STATUS_LABELS[normalizeContentStatus(status)];
}

function parseTime(value) {
  if (!value) return null;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? null : time;
}

/**
 * Whether an item is publicly visible right now.
 * Scheduled items become visible automatically once publishAt has passed.
 */
export function isContentVisible(item, now = Date.now()) {
  if (!item) return false;
  const status = normalizeContentStatus(item.status);
  if (status === CONTENT_STATUS.PUBLISHED) return true;
  if (status === CONTENT_STATUS.SCHEDULED) {
    const publishTime = parseTime(item.publishAt);
    return publishTime !== null && publishTime <= now;
  }
  return false;
}

/** Convert an ISO/date value into a <input type="datetime-local"> value (local time). */
export function toDateTimeLocalValue(value) {
  const time = parseTime(value);
  if (time === null) return '';
  const date = new Date(time);
  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

/** Turn arbitrary text into a URL-safe slug. */
export function slugify(text = '') {
  const result = String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return result || 'item';
}

/** Generate a collision-resistant id without external dependencies. */
export function createId(prefix = 'id') {
  const random = Math.random().toString(36).slice(2, 7);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

/** Parse multi-line "Label: Nilai" text into spec rows. */
export function parseSpecs(text = '') {
  return String(text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split(':');
      return { label: label.trim(), value: rest.join(':').trim() };
    })
    .filter((row) => row.label && row.value);
}

/** Serialize spec rows back into editable text. */
export function serializeSpecs(specs = []) {
  return specs.map((spec) => `${spec.label}: ${spec.value}`).join('\n');
}

/** Parse "Judul | Deskripsi" lines into feature objects. */
export function parseFeatures(text = '') {
  return String(text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, ...rest] = line.split('|');
      return { title: title.trim(), body: rest.join('|').trim() };
    })
    .filter((row) => row.title && row.body);
}

/** Serialize feature objects back into editable text. */
export function serializeFeatures(features = []) {
  return features.map((feature) => `${feature.title} | ${feature.body}`).join('\n');
}

/** Brief plain-text preview from a longer body. */
export function excerptOf(text = '', fallback = '') {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  if (!clean) return fallback;
  return clean.length > 150 ? `${clean.slice(0, 147).trim()}…` : clean;
}
