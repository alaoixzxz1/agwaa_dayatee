import Link from 'next/link';
import ServicesGrid from '@/components/ServicesGrid';
import Contact from '@/components/Contact';
import { getServices, getSettings, getPortfolio } from '@/lib/data';

export const metadata = { title: 'خدماتنا', description: 'خدمات أجواء دعايتي: اللوحات، الدروع، التغليف والبوكسات، البنرات، الكروت الشخصية، الكاسات، المعارض والبوثات، المطبوعات، الهدايا الدعائية، التيشيرتات والستيكرات.', alternates: { canonical: '/services' } };

export default async function ServicesPage() {
  const settings = (await getSettings());
  const portfolio = (await getPortfolio());
  const services = (await getServices()).map((s) => ({ ...s, preview: portfolio.find((p) => p.service_id === s.id && p.image)?.image }));
  return (
    <>
      <header className="page-head">
        <div className="container">
          <nav className="crumbs" aria-label="مسار التنقل"><Link href="/">الرئيسية</Link><span aria-hidden>/</span><span>خدماتنا</span></nav>
          <h1>كل اللي تحتاجه علامتك</h1>
          <p className="lead">نصمم ونطبع ونصنّع ونركّب. اختر الخدمة وشوف تفاصيلها وصور من أعمالنا فيها.</p>
        </div>
      </header>
      <section className="section" style={{ paddingTop: 10 }}>
        <div className="container"><ServicesGrid services={services} /></div>
      </section>
      <Contact settings={settings} services={services} />
    </>
  );
}
