import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SmoothScroll from '@/components/SmoothScroll';
import { getSettings, getServices } from '@/lib/data';
import { igLink, ttLink } from '@/lib/links';

export default async function SiteLayout({ children }) {
  const settings = (await getSettings());
  const services = (await getServices());
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'LocalBusiness', name: 'أجواء دعايتي', alternateName: 'Agwa Dayati',
    description: settings.seo_description, url: process.env.SITE_URL || undefined,
    telephone: settings.whatsapp ? '+' + settings.whatsapp : undefined,
    address: { '@type': 'PostalAddress', addressRegion: 'القصيم', addressCountry: 'SA' },
    sameAs: [igLink(settings.instagram), ttLink(settings.tiktok)],
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'خدمات الطباعة والدعاية', itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title } })) },
  };
  return (
    <>
      <a href="#main" className="skip-link">تخطَّ إلى المحتوى</a>
      <Header settings={settings} />
      <SmoothScroll />
      <main id="main">{children}</main>
      <Footer settings={settings} services={services} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </>
  );
}
