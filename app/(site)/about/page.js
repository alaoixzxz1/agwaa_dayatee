import Link from 'next/link';
import About from '@/components/About';
import Process from '@/components/Process';
import Contact from '@/components/Contact';
import { getSettings, getServices } from '@/lib/data';

export const metadata = { title: 'من نحن', description: 'أجواء دعايتي: مطبعة ووكالة دعاية وإعلان في القصيم.', alternates: { canonical: '/about' } };

export default async function AboutPage() {
  const settings = (await getSettings());
  return (
    <>
      <header className="page-head">
        <div className="container">
          <nav className="crumbs" aria-label="مسار التنقل"><Link href="/">الرئيسية</Link><span aria-hidden>/</span><span>من نحن</span></nav>
          <h1>أجواء دعايتي</h1>
          <p className="lead">مطبعة ووكالة دعاية في {settings.city?.split('،')[0] || 'القصيم'}. نشتغل مع المحلات والشركات والأفراد على كل شي يتطبع ويتعلّق ويتوزّع.</p>
        </div>
      </header>
      <About settings={settings} />
      <Process />
      <Contact settings={settings} services={(await getServices())} />
    </>
  );
}
