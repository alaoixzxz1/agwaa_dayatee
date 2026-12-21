import Link from 'next/link';
import ServiceArt from './ServiceArt';
import { thumb } from '@/lib/links';

/**
 * الخدمات: اللي لها صور تظهر كبطاقات كبيرة، والباقي في قائمة مرتبة تحتها.
 * أول ما ترفع صورة لأي خدمة من لوحة التحكم تنتقل تلقائياً للبطاقات.
 */
export default function ServicesGrid({ services }) {
  const cover = (s) => s.cover || s.preview;
  const withPhoto = services.filter(cover);
  const rest = services.filter((s) => !cover(s));
  return (
    <>
      {withPhoto.length > 0 && (
        <div className="svc-grid" style={{ "--cols": Math.min(withPhoto.length, 4) }}>
          {withPhoto.map((s) => (
            <Link key={s.id} href={`/services/${s.slug}`} className="svc-card">
              <span className="svc-media"><img src={thumb(cover(s))} alt={s.title} loading="lazy" decoding="async" /></span>
              <span className="svc-body">
                <h3>{s.title}</h3>
                <p>{s.short}</p>
                <span className="svc-go">شوف الأعمال والتفاصيل</span>
              </span>
            </Link>
          ))}
        </div>
      )}
      {rest.length > 0 && (
        <div className="svc-more-list">
          {withPhoto.length > 0 && <h3 className="svc-more-title">وعندنا كمان</h3>}
          <ul>
            {rest.map((s) => (
              <li key={s.id}>
                <Link href={`/services/${s.slug}`}>
                  <span className="ic"><ServiceArt icon={s.icon} label={s.title} showBadge={false} /></span>
                  <span><b>{s.title}</b><small>{s.short}</small></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
