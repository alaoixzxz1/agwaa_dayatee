'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import ServiceArt from './ServiceArt';
import { Close, Arrow, ArrowR } from './Icons';
import { thumb } from '@/lib/links';

function Media({ item, full, seed }) {
  if (item.image) {
    return full ? <img src={item.image} alt={item.title} decoding="async" />
      : <img src={thumb(item.image)} alt={item.title} width={item.width} height={item.height} loading="lazy" decoding="async" />;
  }
  return <ServiceArt icon={item.service_icon || 'print'} label={item.title} style={{ '--ar': `${item.width || 4} / ${item.height || 3}` }} />;
}

/**
 * معرض الأعمال مع خانات التصنيف (الكل، الدروع، الأكواب، الستيكرات...).
 * limitAll: عدد الأعمال في خانة "الكل" (في الرئيسية). initialFilter: رابط الخدمة المختارة مسبقاً.
 */
export default function Portfolio({ items, services, showFilters = true, limitAll, initialFilter = '' }) {
  const start = services.find((s) => s.slug === initialFilter);
  const [filter, setFilter] = useState(start ? String(start.id) : 'all');
  const [open, setOpen] = useState(-1);
  const list = useMemo(() => (filter === 'all' ? (limitAll ? items.slice(0, limitAll) : items) : items.filter((i) => String(i.service_id) === filter)), [items, filter, limitAll]);
  const cats = services;
  const curCat = services.find((s) => String(s.id) === filter);
  const close = useCallback(() => setOpen(-1), []);
  const go = useCallback((d) => setOpen((i) => (i + d + list.length) % list.length), [list.length]);
  const touch = useRef(0);

  useEffect(() => {
    if (open < 0) return;
    window.__lenis?.stop(); document.documentElement.style.overflow = 'hidden';
    const k = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') go(1); // في الواجهة العربية: اليسار = التالي
      if (e.key === 'ArrowRight') go(-1);
    };
    window.addEventListener('keydown', k);
    return () => { window.removeEventListener('keydown', k); window.__lenis?.start(); document.documentElement.style.overflow = ''; };
  }, [open, close, go]);

  const cur = list[open];
  return (
    <>
      {showFilters && cats.length > 1 && (
        <div className="filters" role="tablist" aria-label="تصنيف الأعمال">
          <button type="button" onClick={() => setFilter('all')} role="tab" aria-selected={filter === 'all'}>الكل</button>
          {cats.map((c) => (
            <button type="button" key={c.id} role="tab" aria-selected={filter === String(c.id)} onClick={() => setFilter(String(c.id))}>
              {c.title}
            </button>
          ))}
        </div>
      )}
      <div className="masonry">
        <AnimatePresence initial={false}>
          {list.map((it, i) => (
            <motion.button key={it.id} className="m-item" onClick={() => setOpen(i)}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
              aria-label={`عرض ${it.title}`}>
              <Media item={it} seed={i} />
              <span className="cap"><b>{it.title}</b>{it.service_title && <small>{it.service_title}</small>}</span>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      {list.length === 0 && <p className="empty-note">ما رفعنا صور {curCat ? curCat.title : 'أعمال'} لسه، بنضيفها هنا قريب.</p>}
      {showFilters && curCat && curCat.slug && (
        <p className="cat-more"><Link href={`/services/${curCat.slug}`} className="text-link">تفاصيل خدمة {curCat.title}</Link></p>
      )}

      <AnimatePresence>
        {cur && (
          <motion.div className="lightbox" role="dialog" aria-modal="true" aria-label={cur.title}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            <div className="lb-top">
              <div><b>{cur.title}</b>{cur.service_title && <div className="muted" style={{ fontSize: 13 }}>{cur.service_title}، {open + 1} من {list.length}</div>}</div>
              <button className="icon-btn" onClick={close} aria-label="إغلاق"><Close /></button>
            </div>
            <div className="lb-stage" onClick={(e) => e.target === e.currentTarget && close()}
              onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
              onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) go(d > 0 ? 1 : -1); }}>
              <AnimatePresence mode="wait">
                <motion.div key={cur.id} initial={{ opacity: 0, scale: 0.96, x: -30 }} animate={{ opacity: 1, scale: 1, x: 0 }} exit={{ opacity: 0, scale: 0.98, x: 30 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  style={{ display: 'grid', placeItems: 'center', maxWidth: '100%' }}>
                  <Media item={cur} full seed={open} />
                  {cur.description && <p className="muted" style={{ marginTop: 12, maxWidth: 640, textAlign: 'center' }}>{cur.description}</p>}
                </motion.div>
              </AnimatePresence>
              {list.length > 1 && <>
                <button className="icon-btn lb-nav prev" onClick={() => go(-1)} aria-label="السابق"><ArrowR /></button>
                <button className="icon-btn lb-nav next" onClick={() => go(1)} aria-label="التالي"><Arrow /></button>
              </>}
            </div>
            <div className="lb-bottom">
              {list.map((it, i) => (
                <button key={it.id} className={`lb-thumb ${i === open ? 'active' : ''}`} onClick={() => setOpen(i)} aria-label={it.title}>
                  {it.image ? <img src={thumb(it.image)} alt="" loading="lazy" /> : <ServiceArt icon={it.service_icon} label={it.title} showBadge={false} />}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
