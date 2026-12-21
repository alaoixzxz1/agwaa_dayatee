'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** ظهور هادئ للعناصر عند التمرير. بدون JS يبقى كل شي ظاهر. */
export default function Reveal() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('rv');
    const els = document.querySelectorAll('[data-reveal]:not(.in)');
    const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);
  return null;
}
