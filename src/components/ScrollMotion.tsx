'use client';

import { useEffect } from 'react';

/**
 * Adds `is-seen` to elements carrying data-motion the first time they enter the
 * viewport. Deliberately one-way and additive: nothing is hidden before the
 * class is applied, so a blocked observer, a print job, or a background tab
 * leaves the page complete rather than blank.
 */
export function ScrollMotion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    const targets = document.querySelectorAll<HTMLElement>('[data-motion]');
    if (targets.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-seen');
          io.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );

    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return null;
}
