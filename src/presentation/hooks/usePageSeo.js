import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useContent } from './useContent.js';

const DEFAULT_SITE_NAME = 'Air Hangat Indonesia';

function trimTrailingSlash(value) {
  return String(value ?? '').trim().replace(/\/+$/, '');
}

function fallbackOrigin() {
  if (typeof window === 'undefined') return '';
  const base = import.meta.env.BASE_URL || '/';
  return `${window.location.origin}${base === '/' ? '' : trimTrailingSlash(base)}`;
}

function isAbsoluteUrl(value) {
  return /^https?:\/\//i.test(String(value ?? ''));
}

export function resolveSiteUrl(settings) {
  const configured = trimTrailingSlash(settings?.seo?.siteUrl);
  return configured && isAbsoluteUrl(configured) ? configured : fallbackOrigin();
}

/** Ubah path/URL gambar menjadi URL absolut untuk meta OG/Twitter. */
export function absoluteAssetUrl(pathOrUrl, settings) {
  const value = String(pathOrUrl ?? '').trim();
  if (!value) return '';
  if (isAbsoluteUrl(value) || value.startsWith('data:')) return value;
  const siteUrl = resolveSiteUrl(settings);
  if (!siteUrl) return value;
  return `${siteUrl}${value.startsWith('/') ? '' : '/'}${value}`;
}

function upsertMeta(attribute, key, content) {
  if (content === undefined || content === null) return;
  let tag = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    tag.setAttribute('data-seo', 'dynamic');
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', String(content));
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('data-seo', 'dynamic');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function normalizeHandle(handle) {
  const value = String(handle ?? '').trim();
  if (!value) return '';
  return value.startsWith('@') ? value : `@${value}`;
}

const EMPTY_OBJECT = {};

/**
 * Kelola seluruh tag SEO halaman publik dari `settings.seo` CMS:
 * title, meta description/keywords, canonical, Open Graph, Twitter Card,
 * Google Site Verification, robots, dan JSON-LD terstruktur.
 */
export function usePageSeo({
  title = null,
  description = '',
  image = '',
  type = 'website',
  jsonLd = null,
  noindex = false,
  path = null,
} = {}) {
  const { state } = useContent();
  const location = useLocation();
  const settings = state.settings ?? EMPTY_OBJECT;
  const seo = settings.seo ?? EMPTY_OBJECT;
  const siteName = settings.siteName || DEFAULT_SITE_NAME;
  const siteUrl = resolveSiteUrl(settings);
  const pagePath = path ?? location.pathname ?? '/';
  const cleanPath = String(pagePath ?? '/').replace(/^\/+|\/+$/g, '');
  // Samakan dengan URL final GitHub Pages: rute non-root memakai trailing slash.
  const hasFileExtension = /\.[a-z0-9]+$/i.test(cleanPath);
  const finalCanonical = cleanPath
    ? `${siteUrl}/${cleanPath}${hasFileExtension ? '' : '/'}`
    : `${siteUrl}/`;

  const fullTitle = title ? `${title} — ${siteName}` : (seo.title || `${siteName} — ${settings.tagline || ''}`).trim();
  const metaDescription = String(description || seo.description || settings.description || '').trim();
  const keywords = String(seo.keywords ?? '').trim();
  const ogImage = absoluteAssetUrl(image || seo.ogImage || '/images/logo/ahi-logo.png', settings);
  const twitterHandle = normalizeHandle(seo.twitterHandle);
  const allowIndexing = seo.allowIndexing !== false && !noindex;
  const verification = String(seo.googleSiteVerification ?? '').trim();
  const jsonLdKey = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    document.title = fullTitle || siteName;

    upsertMeta('name', 'description', metaDescription);
    if (keywords) upsertMeta('name', 'keywords', keywords);
    upsertMeta('name', 'author', settings.legalName || siteName);
    upsertMeta('name', 'robots', allowIndexing ? 'index, follow' : 'noindex, nofollow');
    if (verification) upsertMeta('name', 'google-site-verification', verification);

    upsertCanonical(finalCanonical);

    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:site_name', siteName);
    upsertMeta('property', 'og:locale', 'id_ID');
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', metaDescription);
    upsertMeta('property', 'og:url', finalCanonical);
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('property', 'og:image:alt', fullTitle);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', metaDescription);
    upsertMeta('name', 'twitter:image', ogImage);
    if (twitterHandle) {
      upsertMeta('name', 'twitter:site', twitterHandle);
      upsertMeta('name', 'twitter:creator', twitterHandle);
    }
  }, [
    allowIndexing,
    finalCanonical,
    fullTitle,
    keywords,
    metaDescription,
    ogImage,
    settings.legalName,
    siteName,
    twitterHandle,
    type,
    verification,
  ]);

  useEffect(() => {
    const scriptId = 'ahi-seo-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();
    if (!jsonLdKey) return undefined;

    const base = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${siteUrl}/#organization`,
          name: settings.legalName || siteName,
          alternateName: siteName,
          url: `${siteUrl}/`,
          logo: absoluteAssetUrl('/images/logo/ahi-mark.png', settings),
          slogan: settings.tagline || undefined,
          description: settings.description || undefined,
          telephone: settings.phone || undefined,
          email: settings.email || undefined,
          foundingDate: settings.foundedYear ? String(settings.foundedYear) : undefined,
          address: settings.address
            ? { '@type': 'PostalAddress', streetAddress: settings.address, addressCountry: 'ID' }
            : undefined,
          sameAs: [settings.socials?.instagram, settings.socials?.facebook, settings.socials?.tiktok].filter(Boolean),
        },
        {
          '@type': 'WebSite',
          '@id': `${siteUrl}/#website`,
          url: `${siteUrl}/`,
          name: siteName,
          inLanguage: 'id-ID',
          publisher: { '@id': `${siteUrl}/#organization` },
        },
      ],
    };

    const parsed = jsonLdKey ? JSON.parse(jsonLdKey) : [];
    const pageNodes = Array.isArray(parsed) ? parsed : [parsed];
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = scriptId;
    script.setAttribute('data-seo', 'dynamic');
    script.textContent = JSON.stringify({ ...base, '@graph': [...base['@graph'], ...pageNodes.filter(Boolean)] });
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [jsonLdKey, settings, siteName, siteUrl]);
}
