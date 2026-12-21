'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { thumb } from '@/lib/links';

/** شريط عروض هادئ: عرض واحد في كل مرة، يتبدل كل سبع ثوانٍ */
export default function Banners({ banners }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (banners.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % banners.length), 7000);
    return () => clearInterval(t);
  }, [banners.length, i]);
  if (!banners.length) return null;
  return (
    <section className="offers" aria-label="عروض">
      <div className="container">
        <div className="offer-stack">
          {banners.map((b, k) => (
            <div key={b.id} className={`offer ${k === i ? 'active' : ''}`} aria-hidden={k !== i}>
              {b.image && <img src={thumb(b.image)} alt="" loading="lazy" />}
              <div className="offer-text"><b>{b.title}</b>{b.subtitle && <span>{b.subtitle}</span>}</div>
              {b.link && <Link href={b.link} className="text-link" tabIndex={k === i ? 0 : -1}>التفاصيل</Link>}
            </div>
          ))}
        </div>
        {banners.length > 1 && (
          <div className="offer-dots">
            {banners.map((b, k) => <button key={b.id} aria-label={`عرض: ${b.title}`} aria-pressed={k === i} className={k === i ? 'active' : ''} onClick={() => setI(k)} />)}
          </div>
        )}
      </div>
    </section>
  );
}
