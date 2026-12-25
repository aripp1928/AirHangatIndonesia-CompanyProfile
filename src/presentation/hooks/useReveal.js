import { useEffect } from 'react';

/**
 * Reveal elements tagged with [data-reveal] as they enter the viewport.
 * Watches for DOM additions (filtered lists, tabs) so newly rendered nodes
 * receive the same entrance animation.
 */
export function useReveal(pathname) {
  useEffect(() => {
    const selector = '[data-reveal]:not(.is-visible)';
    const collect = () => Array.from(document.querySelectorAll(selector));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || !('IntersectionObserver' in window)) {
      collect().forEach((node) => node.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
    );

    const attach = (root) => {
      if (!(root instanceof Element)) return;
      if (root.matches(selector)) observer.observe(root);
      root.querySelectorAll?.(selector).forEach((node) => observer.observe(node));
    };

    collect().forEach((node) => observer.observe(node));

    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => attach(node));
      });
    });
    const scope = document.getElementById('main-content') ?? document.body;
    mutations.observe(scope, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [pathname]);
}
