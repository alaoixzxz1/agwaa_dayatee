import Link from 'next/link';
import HomeHero from '@/components/home/HomeHero';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Reveal from '@/components/Reveal';
import { WhatsApp, MapPin } from '@/components/Icons';
import { getSettings, getServices, getProducts, getCategories } from '@/lib/data';
import { thumb, waLink, priceLabel } from '@/lib/links';

const STEPS = [
  ['اختر ما يناسبك', 'تصفّح المجموعات وحدّد الخيارات اللي تعجبك، بدون أي التزام.'],
  ['راسلنا بضغطة', 'تنفتح لك محادثة واتساب والتفاصيل مكتوبة، تعدّل عليها كيف ما تبي.'],
  ['نعتني بالباقي', 'نراجع التصميم معك، ونجهّز طلبك بعناية حتى يوصلك كما تخيّلته.'],
];

export default async function Home() {
  const [settings, services, products, categories] = await Promise.all([getSettings(), getServices(), getProducts(), getCategories()]);
  const picks = [...products.filter((p) => p.featured), ...products.filter((p) => !p.featured)].slice(0, 4);
  const cols = categories.map((c) => ({ ...c, cover: products.find((p) => p.category_slug === c.slug && p.cover)?.cover, count: products.filter((p) => p.category_slug === c.slug).length }))
    .filter((c) => c.cover).slice(0, 4);
  return (
    <>
      <HomeHero settings={settings}>
        <Header settings={settings} overlay />
      </HomeHero>
      <Reveal />

      <div className="lux" id="more">
        <section className="lx-sec">
          <div className="container">
            <header className="lx-head" data-reveal>
              <span className="lx-k">المجموعات</span>
              <h2>صُنعت لتُهدى، <em>وتُذكر</em></h2>
              <p>من التكريم الرسمي إلى الهدية الشخصية، لكل مجموعة تفاصيلها الخاصة.</p>
            </header>
            <div className="lx-cols">
              {cols.map((c, i) => (
                <Link key={c.id} href={`/store?cat=${encodeURIComponent(c.slug)}`} className={`lx-col c${i}`} data-reveal style={{ '--d': `${i * 90}ms` }}>
                  <img src={i === 0 ? c.cover : thumb(c.cover)} alt="" loading="lazy" decoding="async" />
                  <span className="lx-col-cap"><small>0{i + 1}</small><b>{c.name}</b><i>{c.count} منتجات</i></span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="lx-sec">
          <div className="container">
            <header className="lx-head row" data-reveal>
              <div><span className="lx-k">مختارات</span><h2>الأكثر طلباً</h2></div>
              <Link className="lx-link" href="/store">المتجر كاملاً</Link>
            </header>
            <div className="lx-prods">
              {picks.map((p, i) => (
                <Link key={p.id} href={`/store/${encodeURIComponent(p.slug)}`} className="lx-prod" data-reveal style={{ '--d': `${i * 80}ms` }}>
                  <span className="lx-prod-img">{p.cover ? <img src={thumb(p.cover)} alt={p.name} loading="lazy" decoding="async" /> : null}</span>
                  <small>{p.category_name}</small>
                  <b>{p.name}</b>
                  <span className="lx-price">{priceLabel(p)}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="lx-dark">
          <div className="container">
            <header className="lx-head" data-reveal><span className="lx-k">ببساطة</span><h2>من الفكرة إلى يدك</h2></header>
            <ol className="lx-steps">
              {STEPS.map(([t, d], i) => (
                <li key={t} data-reveal style={{ '--d': `${i * 110}ms` }}><span className="n">0{i + 1}</span><h3>{t}</h3><p>{d}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <section className="lx-sec">
          <div className="container">
            <div className="lx-visit" data-reveal>
              <div>
                <span className="lx-k">زورونا</span>
                <h2>بابنا مفتوح لكم</h2>
                <p>بريدة، حي التغيرة، جانب مطابع القدس</p>
              </div>
              <div className="lx-actions">
                <a className="lx-btn" href={waLink(settings.whatsapp, 'السلام عليكم، حاب أستفسر عن منتجاتكم')} target="_blank" rel="noopener"><WhatsApp /> كلّمنا واتساب</a>
                {settings.maps_url && <a className="lx-btn ghost" href={settings.maps_url} target="_blank" rel="noopener"><MapPin /> الموقع على الخريطة</a>}
              </div>
            </div>
          </div>
        </section>
      </div>
      <Footer settings={settings} services={services} />
    </>
  );
}
