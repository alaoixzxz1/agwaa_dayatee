import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProduct, getSettings } from '@/lib/data';
import OrderBox from '@/components/OrderBox';
import ProductGallery from '@/components/ProductGallery';
import { priceLabel } from '@/lib/links';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProduct(decodeURIComponent(slug));
  if (!p) return {};
  return { title: p.name, description: p.short, alternates: { canonical: `/store/${p.slug}` }, openGraph: { images: p.cover ? [p.cover] : undefined } };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const p = await getProduct(decodeURIComponent(slug));
  if (!p) notFound();
  const s = await getSettings();
  const images = [p.cover, ...p.images.map((i) => i.image)].filter(Boolean);
  return (
    <>
      <div className="container">
        <nav className="crumbs" aria-label="مسار التنقل" style={{ paddingTop: 30 }}>
          <Link href="/">الرئيسية</Link><span aria-hidden>/</span><Link href="/store">{s.store_title || 'المتجر'}</Link>
          {p.category_slug && <><span aria-hidden>/</span><Link href={`/store?cat=${encodeURIComponent(p.category_slug)}`}>{p.category_name}</Link></>}
        </nav>
        <article className="prod-page">
          <ProductGallery images={images} name={p.name} />
          <div className="prod-info">
            <h1>{p.name}</h1>
            <p className="prod-lead">{p.short}</p>
            <p className="prod-price big">{priceLabel(p)}</p>
            <ul className="prod-facts">
              {p.min_qty > 1 && <li><b>أقل كمية</b><span>{p.min_qty} {p.unit}</span></li>}
              {p.lead_time && <li><b>مدة التنفيذ</b><span>{p.lead_time}</span></li>}
            </ul>
            <OrderBox whatsapp={s.whatsapp} product={{ name: p.name, options: p.options, url: process.env.SITE_URL ? `${process.env.SITE_URL}/store/${encodeURIComponent(p.slug)}` : '' }} />
            {p.description && <div className="prod-desc"><h2>تفاصيل المنتج</h2><p>{p.description}</p></div>}
          </div>
        </article>
      </div>
    </>
  );
}
