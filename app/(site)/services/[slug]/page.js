import Link from 'next/link';
import { notFound } from 'next/navigation';
import Portfolio from '@/components/Portfolio';
import ServiceArt from '@/components/ServiceArt';
import Contact from '@/components/Contact';
import { getService, getServices, getSettings } from '@/lib/data';
import { waLink } from '@/lib/links';
import { WhatsApp } from '@/components/Icons';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = await getService(decodeURIComponent(slug));
  if (!s) return {};
  return { title: s.title, description: s.short, alternates: { canonical: `/services/${s.slug}` }, openGraph: { images: s.cover ? [s.cover] : undefined } };
}

export default async function ServicePage({ params }) {
  const { slug } = await params;
  const s = await getService(decodeURIComponent(slug));
  if (!s) notFound();
  const settings = (await getSettings());
  const all = (await getServices());
  const idx = all.findIndex((x) => x.id === s.id);
  const prev = all[(idx - 1 + all.length) % all.length], next = all[(idx + 1) % all.length];

  const gallery = [
    ...s.images.map((im) => ({ id: 'i' + im.id, title: im.caption || s.title, image: im.image, width: im.width, height: im.height, service_title: s.title, service_id: s.id, service_icon: s.icon })),
    ...s.portfolio.map((p) => ({ ...p, service_title: s.title, service_icon: s.icon })),
  ];
  const cover = s.cover || gallery.find((g) => g.image)?.image;

  return (
    <>
      <header className="container svc-hero">
        <div>
          <nav className="crumbs" aria-label="مسار التنقل"><Link href="/">الرئيسية</Link><span aria-hidden>/</span><Link href="/services">خدماتنا</Link><span aria-hidden>/</span><span>{s.title}</span></nav>
          <h1 style={{ fontSize: 'var(--step-4)', color: 'var(--burgundy-deep)', marginTop: 12, lineHeight: 1.2 }}>{s.title}</h1>
          <p className="svc-desc">{s.short}</p>
          {s.description && s.description !== s.short && <p className="svc-desc" style={{ fontSize: 'var(--step-0)' }}>{s.description}</p>}
          <div className="svc-actions">
            <a className="btn" href={waLink(settings.whatsapp, `السلام عليكم، أبي أسأل عن ${s.title}`)} target={settings.whatsapp ? '_blank' : undefined} rel="noopener"><WhatsApp /> اسألنا عن {s.title}</a>
            <Link className="btn btn-line" href={`/contact?service=${encodeURIComponent(s.title)}#form`}>أرسل تفاصيل طلبك</Link>
          </div>
        </div>
        <div className="shot">{cover ? <img src={cover} alt={s.title} fetchPriority="high" /> : <ServiceArt icon={s.icon} label={s.title} />}</div>
      </header>

      <section className="section paper" aria-labelledby="g-title">
        <div className="container">
          <div className="section-title"><h2 id="g-title">من أعمالنا في {s.title}</h2></div>
          {gallery.length ? <Portfolio items={gallery} services={[]} showFilters={false} /> : <p className="empty-note">بنضيف صور الأعمال هنا قريب.</p>}
        </div>
      </section>

      <section className="container" style={{ paddingBlock: 50 }}>
        <nav className="svc-nav" aria-label="خدمات أخرى">
          <Link href={`/services/${prev.slug}`}><small>الخدمة السابقة</small><b>{prev.title}</b></Link>
          <Link href={`/services/${next.slug}`}><small>الخدمة التالية</small><b>{next.title}</b></Link>
        </nav>
      </section>
      <Contact settings={settings} services={all} defaultService={s.title} />
    </>
  );
}
