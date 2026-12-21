'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';

export default function SmoothScroll() {
  const pathname = usePathname();

  // تمرير ناعم خفيف (يتعطل عند تفضيل تقليل الحركة)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ duration: 1, smoothWheel: true });
    window.__lenis = lenis;
    let id = requestAnimationFrame(function raf(t) { lenis.raf(t); id = requestAnimationFrame(raf); });
    const onClick = (e) => {
      const a = e.target.closest('a[href*="#"]');
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const el = document.querySelector(decodeURIComponent(url.hash));
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -76 });
      history.replaceState(null, '', url.hash);
    };
    document.addEventListener('click', onClick);
    return () => { document.removeEventListener('click', onClick); cancelAnimationFrame(id); lenis.destroy(); window.__lenis = null; };
  }, []);

  // عند تغيير الصفحة: العودة للأعلى وتسجيل الزيارة
  useEffect(() => {
    if (!location.hash) window.__lenis ? window.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0);
    try {
      navigator.sendBeacon?.('/api/track', new Blob([JSON.stringify({ path: pathname, referrer: document.referrer })], { type: 'application/json' }));
    } catch {}
  }, [pathname]);

  return null;
}
