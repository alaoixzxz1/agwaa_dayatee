'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Logo from './Logo';
import { WhatsApp } from './Icons';
import { waLink } from '@/lib/links';

export const NAV = [
  ['/', 'الرئيسية'],
  ['/store', 'المتجر'],
  ['/services', 'خدماتنا'],
  ['/portfolio', 'أعمالنا'],
  ['/about', 'من نحن'],
];

/** شريط علوي واحد لكل الصفحات. في الرئيسية يطفو فوق الصورة (overlay) */
export default function Header({ settings, overlay = false }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panel = useRef(null);
  const btn = useRef(null);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    const click = (e) => { if (!panel.current?.contains(e.target) && !btn.current?.contains(e.target)) setOpen(false); };
    const wide = () => { if (innerWidth > 900) setOpen(false); };
    document.addEventListener('keydown', key); document.addEventListener('click', click); addEventListener('resize', wide);
    requestAnimationFrame(() => panel.current?.querySelector('a')?.focus());
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('click', click); removeEventListener('resize', wide); };
  }, [open]);

  const cur = (h) => (h === '/' ? pathname === '/' : pathname.startsWith(h));
  return (
    <header className={`mast ${overlay ? 'overlay' : ''} ${open ? 'nav-open' : ''}`}>
      <Link href="/" className="mast-logo" aria-label="أجواء دعايتي — الرئيسية"><Logo src={settings.logo} priority /></Link>
      <nav className="mast-nav" aria-label="القائمة الرئيسية">
        <div className="navset" id="navset" ref={panel}>
          <div className="mast-links">
            {NAV.map(([h, l]) => <Link key={h} href={h} aria-current={cur(h) ? 'page' : undefined}>{l}</Link>)}
          </div>
          <Link className="pill glass" href="/contact" aria-current={cur('/contact') ? 'page' : undefined}>
            <span className="dots" aria-hidden><i /><i /><i /></span>تواصل معنا
          </Link>
        </div>
        <a className="pill cream wa-pill" href={waLink(settings.whatsapp, 'السلام عليكم، حاب أستفسر عن منتجاتكم')} target="_blank" rel="noopener">
          <WhatsApp /> <span>واتساب</span>
        </a>
        <button ref={btn} className="pill menu-pill" type="button" aria-expanded={open} aria-controls="navset" onClick={() => setOpen((o) => !o)}>
          <span className="grid4" aria-hidden><i /><i /><i /><i /></span>{open ? 'إغلاق' : 'القائمة'}
        </button>
      </nav>
    </header>
  );
}
