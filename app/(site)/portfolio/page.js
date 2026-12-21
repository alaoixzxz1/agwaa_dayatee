import Link from 'next/link';
import Portfolio from '@/components/Portfolio';
import { getPortfolio, getServices } from '@/lib/data';

export const metadata = { title: 'معرض الأعمال', description: 'معرض أعمال أجواء دعايتي في الطباعة والدعاية والإعلان.', alternates: { canonical: '/portfolio' } };

export default async function PortfolioPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <>
      <header className="page-head">
        <div className="container">
          <nav className="crumbs" aria-label="مسار التنقل"><Link href="/">الرئيسية</Link><span aria-hidden>/</span><span>أعمالنا</span></nav>
          <h1>أعمالنا</h1>
          <p className="lead">كل صورة هنا شغل طلع من عندنا. اختر نوع العمل، واضغط على أي صورة تشوفها بحجم كامل.</p>
        </div>
      </header>
      <section className="section" style={{ paddingTop: 10 }}>
        <div className="container"><Portfolio items={(await getPortfolio())} services={(await getServices())} initialFilter={sp?.cat || ''} /></div>
      </section>
    </>
  );
}
