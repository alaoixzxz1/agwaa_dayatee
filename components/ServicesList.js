'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import ServiceArt from './ServiceArt';
import { thumb } from '@/lib/links';

/** قائمة الخدمات: اسم + سطر يشرحها. على الكمبيوتر تظهر صورة من العمل بجانب المؤشر. */
export default function ServicesList({ services }) {
  const [hover, setHover] = useState(null);
  const box = useRef(null);
  const move = (e) => {
    if (box.current) box.current.style.transform = `translate(${e.clientX + 24}px, ${e.clientY - 100}px) rotate(-2deg)`;
  };
  const cover = (s) => s.cover || s.preview;
  return (
    <div className="svc-list" onMouseMove={move} onMouseLeave={() => setHover(null)}>
      {services.map((s) => (
        <Link key={s.id} href={`/services/${s.slug}`} className="svc-row" onMouseEnter={() => setHover(cover(s) ? s : null)}>
          <span className="thumb">{cover(s) ? <img src={thumb(cover(s))} alt="" loading="lazy" /> : <ServiceArt icon={s.icon} label={s.title} showBadge={false} />}</span>
          <h3>{s.title}</h3>
          <p>{s.short}</p>
          <span className="go">التفاصيل</span>
        </Link>
      ))}
      <div ref={box} className={`svc-preview ${hover ? 'show' : ''}`} aria-hidden>
        {hover && <img src={thumb(cover(hover))} alt="" />}
      </div>
    </div>
  );
}
