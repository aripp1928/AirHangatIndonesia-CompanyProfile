import { useEffect } from 'react';

export function usePageTitle(title) {
  useEffect(() => {
    const base = 'Air Hangat Indonesia';
    document.title = title ? `${title} — ${base}` : `${base} — Kehangatan yang bekerja, tanpa henti`;
  }, [title]);
}
