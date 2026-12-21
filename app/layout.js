import '@fontsource/reem-kufi/arabic-500.css';
import '@fontsource/reem-kufi/arabic-600.css';
import '@fontsource/reem-kufi/arabic-700.css';
import '@fontsource/reem-kufi/latin-600.css';
import '@fontsource/almarai/arabic-400.css';
import '@fontsource/almarai/arabic-700.css';
import '@fontsource/almarai/arabic-800.css';
import '@fontsource/almarai/latin-400.css';
import '@fontsource/almarai/latin-700.css';
import '@fontsource/great-vibes/latin-400.css';
import '@fontsource/aref-ruqaa/arabic-700.css';
import './globals.css';
import { getSettings } from '@/lib/data';

export const dynamic = 'force-dynamic';
const SITE = process.env.SITE_URL || 'http://localhost:3000';

export async function generateMetadata() {
  const s = (await getSettings());
  return {
    metadataBase: new URL(SITE),
    title: { default: 'أجواء دعايتي | طباعة ودعاية وإعلان', template: '%s | أجواء دعايتي' },
    description: s.seo_description,
    applicationName: 'أجواء دعايتي',
    keywords: ['طباعة', 'دعاية وإعلان', 'لوحات', 'دروع', 'بوكسات', 'بنرات', 'كروت شخصية', 'تيشيرتات', 'ستيكرات', 'القصيم', 'بريدة', 'أجواء دعايتي'],
    alternates: { canonical: '/' },
    openGraph: { type: 'website', locale: 'ar_SA', siteName: 'أجواء دعايتي', title: 'أجواء دعايتي — فكرتك تبدأ هنا', description: s.seo_description, images: s.bg_hero ? [s.bg_hero] : undefined },
    twitter: { card: 'summary_large_image' },
    icons: s.logo ? { icon: s.logo } : undefined,
  };
}

export const viewport = { themeColor: '#360a0d', width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
