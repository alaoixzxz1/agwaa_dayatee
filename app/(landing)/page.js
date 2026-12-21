import Link from 'next/link';
import HomeHero from '@/components/home/HomeHero';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { WhatsApp, MapPin } from '@/components/Icons';
import { getSettings, getServices, getProducts } from '@/lib/data';
import { thumb, waLink, priceLabel } from '@/lib/links';


const STEPS = [
  ['اختر منتجك', 'تصفّح المتجر واختر اللي يناسبك، وحدد الخيارات اللي تبيها.'],
  ['أرسل الطلب', 'زر واحد يفتح لك واتساب برسالة جاهزة فيها كل التفاصيل.'],
  ['نجهّزه لك', 'نراجع التصميم معك، ونبلّغك أول ما يكون جاهز للاستلام.'],
];

export default async function Home() {
  const [settings, services, products] = await Promise.all([getSettings(), getServices(), getProducts()]);
  const picks = [...products.filter((p) => p.featured), ...products.filter((p) => !p.featured)].slice(0, 4);
  return (
    <>
      <HomeHero settings={settings}>
        <Header settings={settings} overlay />
      </HomeHero>

      <div className="page" id="more">
        <section className="section">
          <div className="container">
            <div className="sec-head">
              <span className="kicker">من المتجر</span>
              <h2>الأكثر طلباً عندنا</h2>
              <Link className="text-link" href="/store">كل المنتجات</Link>
            </div>
            <div className="store-grid">
              {picks.map((p) => (
                <Link key={p.id} href={`/store/${encodeURIComponent(p.slug)}`} className="prod-card">
                  <span className="prod-media">{p.cover ? <img src={thumb(p.cover)} alt={p.name} loading="lazy" decoding="async" /> : <span className="prod-ph">{p.name}</span>}</span>
                  <span className="prod-body"><small>{p.category_name}</small><h3>{p.name}</h3><span className="prod-price">{priceLabel(p)}</span></span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="section tight">
          <div className="container">
            <div className="sec-head"><span className="kicker">بكل سهولة</span><h2>كيف تطلب؟</h2></div>
            <ol className="steps3">
              {STEPS.map(([t, d], i) => <li key={t}><span className="n">0{i + 1}</span><h3>{t}</h3><p>{d}</p></li>)}
            </ol>
          </div>
        </section>

        <section className="section tight">
          <div className="container">
            <div className="visit">
              <div>
                <span className="kicker">زورونا</span>
                <h2>نسعد بزيارتكم في المحل</h2>
                <p>{'بريدة، حي التغيرة، جانب مطابع القدس'}</p>
              </div>
              <div className="visit-actions">
                <a className="btn" href={waLink(settings.whatsapp, 'السلام عليكم، حاب أستفسر عن منتجاتكم')} target="_blank" rel="noopener"><WhatsApp /> كلّمنا واتساب</a>
                {settings.maps_url && <a className="btn btn-line" href={settings.maps_url} target="_blank" rel="noopener"><MapPin /> الموقع على الخريطة</a>}
              </div>
            </div>
          </div>
        </section>
      </div>
      <Footer settings={settings} services={services} />
    </>
  );
}
