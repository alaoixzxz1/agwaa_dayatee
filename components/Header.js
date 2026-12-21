'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Logo from './Logo';
import { WhatsApp, Instagram, TikTok, MapPin } from './Icons';
import { waLink, igLink, ttLink } from '@/lib/links';

const NAV = [
  ['/', 'الرئيسية'],
  ['/store', 'المتجر'],
  ['/services', 'خدماتنا'],
  ['/portfolio', 'أعمالنا'],
  ['/about', 'من نحن'],
  ['/contact', 'تواصل معنا'],
];

export default function Header({ settings }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    open ? window.__lenis?.stop() : window.__lenis?.start();
  }, [open]);

  return (
    <>
      <header className={`site-header ${scrolled ? 'scrolled' : ''} `}>
        <div className="container">
          <Link href="/" className="brand" aria-label="الصفحة الرئيسية"><Logo src={settings.logo} /></Link>
          <nav className="nav" aria-label="القائمة الرئيسية">
            {NAV.map(([h, l]) => (
              <Link key={h} href={h} aria-current={(h === '/' ? pathname === '/' : pathname.startsWith(h)) ? 'page' : undefined}>{l}</Link>
            ))}
          </nav>
          <a className="btn btn-sm header-cta" href={waLink(settings.whatsapp, 'السلام عليكم، عندي فكرة وأبي أعرف كيف تنفذونها')} target={settings.whatsapp ? '_blank' : undefined} rel="noopener">
            <WhatsApp /> كلّمنا واتساب
          </a>
          <button className="menu-btn" aria-label="القائمة" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
            <i />
          </button>
        </div>
      </header>
      <div id="mobile-menu" className={`mobile-menu ${open ? 'open' : ''}`} aria-hidden={!open}>
        <nav aria-label="قائمة الجوال">
          {NAV.map(([h, l]) => <Link key={h} href={h} className="big" tabIndex={open ? 0 : -1}>{l}</Link>)}
        </nav>
        <a className="btn" href={waLink(settings.whatsapp)} target={settings.whatsapp ? '_blank' : undefined} rel="noopener" tabIndex={open ? 0 : -1}><WhatsApp /> كلّمنا واتساب</a>
        <div className="socials">
          <a href={igLink(settings.instagram)} target="_blank" rel="noopener" aria-label="إنستغرام" tabIndex={open ? 0 : -1}><Instagram /></a>
          <a href={ttLink(settings.tiktok)} target="_blank" rel="noopener" aria-label="تيك توك" tabIndex={open ? 0 : -1}><TikTok /></a>
          <a href={settings.maps_url} target="_blank" rel="noopener" aria-label="الموقع على الخريطة" tabIndex={open ? 0 : -1}><MapPin /></a>
        </div>
      </div>
    </>
  );
}
