import { getSettings, getServices } from '@/lib/data';
import { igLink, ttLink } from '@/lib/links';

export default async function LandingLayout({ children }) {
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
      <main id="main">{children}</main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </>
  );
}
