import Link from 'next/link';
import ServiceArt from './ServiceArt';
import { WhatsApp } from './Icons';
import { waLink, thumb } from '@/lib/links';

/**
 * الواجهة: خلفية عنابية داكنة، الكلام على اليمين، وعلى اليسار شبكة مرتبة من صور الأعمال الحقيقية.
 */
export default function Hero({ settings, items, services }) {
  // الأولوية: صور حقيقية من خدمات مختلفة، ثم بقية الصور، ثم الأماكن المؤقتة
  const picks = [];
  const add = (it) => { if (picks.length < 4 && !picks.includes(it)) picks.push(it); };
  const real = items.filter((i) => i.image);
  const seen = new Set();
  for (const it of real) if (!seen.has(it.service_id)) { seen.add(it.service_id); add(it); }
  real.forEach(add);
  items.forEach(add);
  const svc = (id) => services.find((s) => s.id === id);
  const wa = waLink(settings.whatsapp, 'السلام عليكم، عندي فكرة وأبي أعرف كيف تنفذونها');
  const clients = String(settings.clients || '').split('\n').map((c) => c.trim()).filter(Boolean);

  return (
    <section className="hero on-dark" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <div className="hero-copy">
          {settings.hero_kicker && <p className="hero-kicker">{settings.hero_kicker}</p>}
          <h1 id="hero-title">{settings.hero_title}</h1>
          <p className="lead">{settings.hero_subtitle}</p>
          <p className="lead soft">{settings.hero_text || 'دروع، أكواب، علب، لوحات، كروت، تيشيرتات وكل ما تحتاجه علامتك. نصممه ونطبعه عندنا ونسلّمه لك جاهز.'}</p>
          <div className="hero-actions">
            <Link href="/services" className="btn">{settings.hero_primary || 'استكشف خدماتنا'}</Link>
            <a href={wa} className="btn btn-line" target={settings.whatsapp ? '_blank' : undefined} rel="noopener"><WhatsApp /> {settings.hero_secondary || 'تواصل معنا'}</a>
          </div>
        </div>

        <div className="mosaic" aria-label="نماذج من أعمالنا">
          {picks.map((it, i) => {
            const s = svc(it.service_id);
            return (
              <Link key={it.id} href={s ? `/services/${s.slug}` : '/portfolio'} className={`tile t${i + 1}`}>
                {it.image
                  ? <img src={i === 0 ? it.image : thumb(it.image)} alt={it.title} fetchPriority={i === 0 ? 'high' : 'auto'} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
                  : <ServiceArt icon={s?.icon} label={it.title} />}
                <span className="tile-cap">{s?.title || it.title}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {clients.length > 0 && (
        <div className="clients">
          <div className="container">
            <span className="clients-label">اشتغلنا مع</span>
            <ul>{clients.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
        </div>
      )}
    </section>
  );
}
