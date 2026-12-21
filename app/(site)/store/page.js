import Link from 'next/link';
import { getProducts, getCategories, getSettings } from '@/lib/data';
import { thumb } from '@/lib/links';

export const metadata = { title: 'المتجر', description: 'متجر أجواء دعايتي: دروع، أكواب، علب وتغليف، هدايا دعائية ومطبوعات. اختر المنتج واطلبه مباشرة عبر واتساب.', alternates: { canonical: '/store' } };

const priceLabel = (p) => (p.price != null ? `${p.price.toLocaleString('ar-SA')} ر.س${p.unit ? ' / ' + p.unit : ''}` : (p.price_note || 'السعر حسب الطلب'));

export default async function StorePage({ searchParams }) {
  const sp = await searchParams;
  const cat = typeof sp?.cat === 'string' ? sp.cat.slice(0, 60) : '';
  const [settings, categories, products] = await Promise.all([getSettings(), getCategories(), getProducts({ category: cat || undefined })]);
  return (
    <>
      <header className="page-head">
        <div className="container">
          <nav className="crumbs" aria-label="مسار التنقل"><Link href="/">الرئيسية</Link><span aria-hidden>/</span><span>{settings.store_title || 'المتجر'}</span></nav>
          <h1>{settings.store_title || 'المتجر'}</h1>
          <p className="lead">{settings.store_subtitle}</p>
        </div>
      </header>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <nav className="store-cats" aria-label="التصنيفات">
            <Link href="/store" aria-current={!cat ? 'page' : undefined}>الكل</Link>
            {categories.map((c) => <Link key={c.id} href={`/store?cat=${encodeURIComponent(c.slug)}`} aria-current={cat === c.slug ? 'page' : undefined}>{c.name}</Link>)}
          </nav>
          {products.length === 0 ? <p className="empty-note">ما فيه منتجات في هذا التصنيف حالياً.</p> : (
            <div className="store-grid">
              {products.map((p) => (
                <Link key={p.id} href={`/store/${encodeURIComponent(p.slug)}`} className="prod-card">
                  <span className="prod-media">
                    {p.cover ? <img src={thumb(p.cover)} alt={p.name} loading="lazy" decoding="async" /> : <span className="prod-ph">{p.name}</span>}
                    {p.featured ? <span className="prod-tag">الأكثر طلباً</span> : null}
                  </span>
                  <span className="prod-body">
                    <small>{p.category_name}</small>
                    <h2>{p.name}</h2>
                    <p>{p.short}</p>
                    <span className="prod-price">{priceLabel(p)}</span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
