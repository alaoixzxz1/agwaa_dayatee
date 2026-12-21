import Link from 'next/link';
import Logo from './Logo';
import { waLink, igLink, ttLink } from '@/lib/links';

export default function Footer({ settings, services }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo src={settings.logo} className="brand" />
            <p style={{ marginTop: 14, maxWidth: 420 }}>{settings.about_text}</p>
          </div>
          <div>
            <h4>خدماتنا</h4>
            <ul style={{ gridTemplateColumns: '1fr 1fr', columnGap: 16 }}>
              {services.map((s) => <li key={s.id}><Link href={`/services/${s.slug}`}>{s.title}</Link></li>)}
            </ul>
          </div>
          <div>
            <h4>تواصل</h4>
            <ul>
              <li><a href={waLink(settings.whatsapp)} target="_blank" rel="noopener">واتساب{settings.whatsapp && <span dir="ltr"> 0{String(settings.whatsapp).replace(/^966/, '')}</span>}</a></li>
              <li><a href={igLink(settings.instagram)} target="_blank" rel="noopener">إنستغرام @{settings.instagram}</a></li>
              <li><a href={ttLink(settings.tiktok)} target="_blank" rel="noopener">تيك توك @{settings.tiktok}</a></li>
              <li><a href={settings.maps_url} target="_blank" rel="noopener">{settings.city}</a></li>
              <li><Link href="/contact">نموذج التواصل</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">© {new Date().getFullYear()} أجواء دعايتي، {settings.city}</div>
      </div>
    </footer>
  );
}
