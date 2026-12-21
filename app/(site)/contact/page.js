import Contact from '@/components/Contact';
import { getServices, getSettings } from '@/lib/data';

export const metadata = { title: 'تواصل معنا', description: 'تواصل مع أجواء دعايتي عبر واتساب أو إنستغرام أو تيك توك أو نموذج التواصل.', alternates: { canonical: '/contact' } };

export default async function ContactPage({ searchParams }) {
  const sp = await searchParams;
  return <Contact settings={(await getSettings())} services={(await getServices())} defaultService={sp?.service || ''} headingLevel="h1" />;
}
