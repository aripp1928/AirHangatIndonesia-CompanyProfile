/**
 * Marketplace-style product discovery helpers (pure, framework-agnostic):
 * fuzzy token matching with typo tolerance, plus deterministic display
 * metadata (rating / sold / discount / stock) derived from stable product
 * fields so filters and sorting stay consistent across card, catalog, and
 * detail pages. Explicit product fields (rating, sold, stock) always win
 * when a product carries them.
 */

const SYNONYMS = {
  pemanas: ['water', 'heater'],
  hangat: ['water', 'heater'],
  air: ['water'],
  listrik: ['electric'],
  matahri: ['solar'],
  surya: ['solar', 'panel'],
  asap: ['hood', 'penghisap'],
  kap: ['hood', 'pengisap'],
  kompor: ['hob', 'tanam'],
  tanam: ['hob', 'built'],
  dinding: ['wall', 'electric'],
  gantung: ['wall'],
  murah: ['ekonomis'],
  hemat: ['solar', 'heatpump'],
  dingin: ['ac', 'air'],
};

export function normalizeSearchText(text = '') {
  return String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function tokenize(text = '') {
  const normalized = normalizeSearchText(text);
  return normalized ? normalized.split(' ') : [];
}

function levenshtein(a, b) {
  if (a === b) return 0;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  if (long.length - short.length > 2) return 99;
  let previous = Array.from({ length: short.length + 1 }, (_, i) => i);
  for (let j = 1; j <= long.length; j += 1) {
    const current = [j];
    for (let i = 1; i <= short.length; i += 1) {
      current[i] = Math.min(
        current[i - 1] + 1,
        previous[i] + 1,
        previous[i - 1] + (short[i - 1] === long[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[short.length];
}

function tokenScore(queryToken, candidateTokens) {
  const alternatives = [queryToken, ...(SYNONYMS[queryToken] ?? [])];
  let best = 0;
  for (const alt of alternatives) {
    for (const candidate of candidateTokens) {
      if (candidate === alt) best = Math.max(best, 10);
      else if (alt.length >= 3 && candidate.startsWith(alt)) best = Math.max(best, 8);
      else if (alt.length >= 3 && alt.startsWith(candidate) && candidate.length >= 4) best = Math.max(best, 7);
      else if (alt.length >= 3 && candidate.includes(alt)) best = Math.max(best, 6);
      else if (alt.length >= 4) {
        const distance = levenshtein(alt, candidate);
        if (distance === 1) best = Math.max(best, 5);
        else if (distance === 2 && alt.length >= 7) best = Math.max(best, 2);
      }
    }
  }
  return best;
}

function productFieldTokens(product) {
  return {
    name: tokenize(product.name),
    brand: tokenize(product.brand),
    category: tokenize(product.category),
    excerpt: tokenize(product.excerpt),
    specs: tokenize((product.specs ?? []).map((spec) => `${spec.label} ${spec.value}`).join(' ')),
  };
}

/**
 * Score a product against query tokens.
 * Returns -1 when any token has no plausible match (product excluded),
 * otherwise a weighted relevance score (higher is better).
 */
export function scoreProduct(product, queryTokens) {
  if (!queryTokens.length) return 0;
  const fields = productFieldTokens(product);
  let total = 0;
  for (const token of queryTokens) {
    const best =
      tokenScore(token, fields.name) * 3 ||
      tokenScore(token, fields.brand) * 2 ||
      tokenScore(token, fields.category) * 2 ||
      tokenScore(token, fields.excerpt) ||
      tokenScore(token, fields.specs);
    if (!best) return -1;
    total += best;
  }
  const phrase = normalizeSearchText(product.name);
  const queryPhrase = queryTokens.join(' ');
  if (queryPhrase && phrase.includes(queryPhrase)) total += 30;
  return total;
}

function stableHash(text = '') {
  let hash = 5381;
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function hashOf(product) {
  return stableHash(product.slug || product.id || product.name || 'product');
}

/** Display rating 4.2–5.0 (or the product's own rating when set). */
export function getProductRating(product) {
  const explicit = Number(product?.rating);
  if (Number.isFinite(explicit) && explicit > 0) return Math.min(5, Math.max(0, explicit));
  return 4.2 + (hashOf(product) % 9) / 10;
}

/** Display sold count (or the product's own counter when set). */
export function getProductSold(product) {
  const explicit = Number(product?.sold ?? product?.sales ?? product?.terjual);
  if (Number.isFinite(explicit) && explicit > 0) return Math.round(explicit);
  return 24 + (stableHash(`${product?.slug ?? product?.name ?? 'p'}#sold`) % 2400);
}

export function getNumericPrice(price = '') {
  return Number(String(price).replace(/[^\d]/g, '')) || 0;
}

/**
 * Display old price (strikethrough) when a product is on promotion.
 * Uses the explicit oldPrice when valid; otherwise derives a stable
 * marketplace-style discount for ~40% of priced products so the discount
 * filter and badges have meaningful data (same approach as rating/sold).
 */
export function getProductOldPrice(product) {
  const price = getNumericPrice(product?.price);
  if (!price) return '';
  const explicitRaw = String(product?.oldPrice ?? '').trim();
  const explicit = getNumericPrice(explicitRaw);
  if (explicit > price) return explicitRaw;
  const slug = product?.slug ?? product?.name ?? 'p';
  const seed = stableHash(`${slug}#discount`);
  if (seed % 10 >= 4) return '';
  const percent = 5 + ((seed >>> 3) % 26);
  const old = Math.ceil(price / (1 - percent / 100) / 500) * 500;
  if (old <= price) return '';
  return `Rp${new Intl.NumberFormat('id-ID').format(old)}`;
}

/** Discount percent when the old price is higher than the current price. */
export function getProductDiscount(product) {
  const price = getNumericPrice(product?.price);
  const oldPrice = getNumericPrice(getProductOldPrice(product));
  if (!price || !oldPrice || oldPrice <= price) return 0;
  return Math.round((1 - price / oldPrice) * 100);
}

/**
 * Stock bucket used by the availability filter:
 * 'available' when purchasable now, 'preorder' otherwise.
 */
export function getProductStock(product) {
  if (typeof product?.stock === 'number') return product.stock > 0 ? 'available' : 'preorder';
  if (typeof product?.stock === 'string' && product.stock.trim()) {
    return /habis|kosong|pre-?order|inden/i.test(product.stock) ? 'preorder' : 'available';
  }
  return getNumericPrice(product?.price) > 0 ? 'available' : 'preorder';
}

export function formatSold(count) {
  return new Intl.NumberFormat('id-ID').format(count);
}

/** Whether free text plausibly matches a query (exact, prefix, substring, or typo-tolerant). */
export function matchesSearchText(text, queryTokens) {
  if (!queryTokens.length) return true;
  const tokens = tokenize(text);
  return queryTokens.every((token) => tokenScore(token, tokens) > 0);
}
