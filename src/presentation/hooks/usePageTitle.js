import { useEffect } from 'react';

/**
 * Judul halaman CMS. Halaman admin tidak boleh diindeks mesin pencari, jadi
 * hook ini sekaligus memasang meta robots noindex selama halaman admin aktif
 * (halaman publik akan menimpanya kembali lewat `usePageSeo`).
 */
export function usePageTitle(title) {
  useEffect(() => {
    const base = 'Air Hangat Indonesia';
    document.title = title ? `${title} — ${base}` : `${base} — Kehangatan yang bekerja, tanpa henti`;
  }, [title]);

  useEffect(() => {
    let tag = document.head.querySelector('meta[name="robots"]');
    const created = !tag;
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('name', 'robots');
      tag.setAttribute('data-seo', 'dynamic');
      document.head.appendChild(tag);
    }
    const previous = tag.getAttribute('content');
    tag.setAttribute('content', 'noindex, nofollow');
    return () => {
      if (created) tag.remove();
      else if (previous !== null) tag.setAttribute('content', previous);
    };
  }, []);
}
