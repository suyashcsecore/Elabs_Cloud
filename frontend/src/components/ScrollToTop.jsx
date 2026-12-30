import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  const previousPath = useRef(null);
  const scrollKey = hash || pathname === '/' ? key : '';

  useEffect(() => {
    if (!('scrollRestoration' in window.history)) return;
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => { window.history.scrollRestoration = previous; };
  }, []);

  useEffect(() => {
    const samePage = previousPath.current === pathname;
    previousPath.current = pathname;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = reducedMotion ? 'instant' : 'smooth';

    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: samePage ? behavior : 'instant' });
      return;
    }

    let sectionId = hash.slice(1);
    try {
      sectionId = decodeURIComponent(sectionId);
    } catch {
      // A literal percent sign can be part of a section ID.
    }

    let observer;
    let resize;
    let timeout;
    function stopTracking() {
      resize?.disconnect();
      clearTimeout(timeout);
      window.removeEventListener('wheel', stopTracking);
      window.removeEventListener('touchstart', stopTracking);
      window.removeEventListener('pointerdown', stopTracking);
      window.removeEventListener('keydown', stopTracking);
    }

    function scrollToSection() {
      const section = document.getElementById(sectionId);
      if (!section) return;
      observer?.disconnect();
      section.scrollIntoView({ behavior, block: 'start' });

      // Event results can change the height of the content above a destination.
      const main = section.closest('main');
      if (!main) return;
      let position = section.getBoundingClientRect().top + window.scrollY;
      resize = new ResizeObserver(() => {
        const next = section.getBoundingClientRect().top + window.scrollY;
        if (Math.abs(next - position) <= 2) return;
        position = next;
        section.scrollIntoView({ behavior, block: 'start' });
      });
      resize.observe(main);
      window.addEventListener('wheel', stopTracking, { passive: true });
      window.addEventListener('touchstart', stopTracking, { passive: true });
      window.addEventListener('pointerdown', stopTracking, { passive: true });
      window.addEventListener('keydown', stopTracking);
      timeout = window.setTimeout(stopTracking, 2500);
    }

    // The route may still be mounting behind its page transition or Suspense fallback.
    const frame = requestAnimationFrame(() => {
      if (!document.getElementById(sectionId)) {
        observer = new MutationObserver(scrollToSection);
        observer.observe(document.body, { childList: true, subtree: true });
      }
      scrollToSection();
    });

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      stopTracking();
    };
  }, [pathname, hash, scrollKey]);

  return null;
}
