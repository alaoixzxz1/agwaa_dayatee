import ContactForm from './ContactForm';
import { WhatsApp, Instagram, TikTok, MapPin } from './Icons';
import { waLink, igLink, ttLink } from '@/lib/links';

export default function Contact({ settings, services, defaultService = '', headingLevel = 'h2' }) {
  const H = headingLevel;
  const wa = waLink(settings.whatsapp, 'السلام عليكم، عندي فكرة وأبي أعرف كيف تنفذونها');
  const phone = settings.whatsapp ? '0' + String(settings.whatsapp).replace(/^966/, '') : '';
  const channels = [
    { href: wa, ic: WhatsApp, t: 'واتساب', s: phone || 'نموذج التواصل', ext: !!settings.whatsapp, ltr: true },
    { href: igLink(settings.instagram), ic: Instagram, t: 'إنستغرام', s: '@' + settings.instagram, ext: true, ltr: true },
    { href: ttLink(settings.tiktok), ic: TikTok, t: 'تيك توك', s: '@' + settings.tiktok, ext: true, ltr: true },
    { href: settings.maps_url, ic: MapPin, t: 'موقعنا على الخريطة', s: settings.city, ext: true },
  ];
  return (
    <section id="contact" className="finale on-dark" aria-labelledby="contact-title">
      {settings.bg_contact && <img className="bgimg" src={settings.bg_contact} alt="" loading="lazy" />}
      <div className="container">
        <H id="contact-title">{settings.contact_title}</H>
        <p className="lead">{settings.contact_text}</p>
        <div className="contact-grid">
          <ul className="channels">
            {channels.map((c) => (
              <li key={c.t}>
                <a href={c.href} target={c.ext ? '_blank' : undefined} rel={c.ext ? 'noopener noreferrer' : undefined}>
                  <c.ic />
                  <span><b>{c.t}</b><small dir={c.ltr ? 'ltr' : undefined}>{c.s}</small></span>
                </a>
              </li>
            ))}
          </ul>
          <div className="form-card">
            <h3>أو اكتب لنا هنا</h3>
            <p>اكتب فكرتك ولو بشكل مبدئي، ونتواصل معك نكمّل التفاصيل.</p>
            <ContactForm services={services} defaultService={defaultService} whatsapp={settings.whatsapp} />
          </div>
        </div>
      </div>
    </section>
  );
}
