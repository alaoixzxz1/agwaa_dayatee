'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { WhatsApp, Instagram, TikTok } from '../Icons';
import { waLink, igLink, ttLink } from '@/lib/links';

/**
 * واجهة الرئيسية: شاشة واحدة بإطار رفيع وزوايا مشطوفة، وفصول على الجنب.
 * كل فصل له صورة ونص، والصورة تتبدّل بتلاشي هادئ. الحركة كلها CSS خفيفة.
 */
export const CHAPTERS = [
  { id: 'intro', label: 'أجواء دعايتي',
    h: ['أجواء دعايتي'], sig: 'Dayatee',
    p: 'دروع ومعارض وتغليف ولوحات وستيكرات وتيشيرتات وبوكسات، نصنعها بعناية في بريدة.',
    cta: ['تصفّح المتجر', '/store'] },
  { id: 'shields', label: 'الدروع',
    h: ['تقديرٌ', 'يليق بأصحابه'],
    p: 'دروع أكريليك وخشب بلمسات ذهبية، تحفظ لحظة التكريم وتبقى شاهدة عليها.',
    cta: ['شوف الدروع', '/services/shields'] },
  { id: 'booths', label: 'المعارض',
    h: ['حضورٌ', 'يلفت الأنظار'],
    p: 'بوثات وأجنحة معارض نصممها وننفذها ونركّبها، لتكون واجهتكم في كل فعالية.',
    cta: ['شوف المعارض', '/services/booths'] },
  { id: 'packaging', label: 'التغليف',
    h: ['الانطباع الأول', 'يبدأ من العلبة'],
    p: 'تغليف فاخر يعكس قيمة ما بداخله، بتصاميم تناسب منتجك وهويتك.',
    cta: ['شوف التغليف', '/services/packaging'] },
  { id: 'signs', label: 'اللوحات',
    h: ['لوحات', 'تُرى من بعيد'],
    p: 'لوحات محلات وحروف بارزة ومضيئة، بتنفيذ دقيق وتركيب احترافي.',
    cta: ['شوف اللوحات', '/services/signs'] },
  { id: 'stickers', label: 'ستيكرات',
    h: ['تفاصيل صغيرة', 'تصنع فرقاً كبيراً'],
    p: 'ستيكرات بكل المقاسات والأشكال، للمنتجات والسيارات والواجهات.',
    cta: ['شوف الستيكرات', '/services/stickers'] },
  { id: 't-shirts', label: 'تيشيرتات',
    h: ['هويتكم', 'يلبسها فريقكم'],
    p: 'تيشيرتات مطبوعة بشعاركم للفرق والفعاليات والموظفين، بخامات مريحة.',
    cta: ['شوف التيشيرتات', '/services/t-shirts'] },
  { id: 'boxes', label: 'بوكسات',
    h: ['بوكسات', 'تُهدى بفخر'],
    p: 'بوكسات هدايا ومنتجات بأحجام وتشطيبات مختلفة، مطبوعة بهويتكم.',
    cta: ['شوف البوكسات', '/store?cat=packaging'] },
];

const AUTO_MS = 7000;

export default function HomeHero({ settings, children }) {
  const [cur, setCur] = useState(0);
  const [shown, setShown] = useState(0);
  const [swapping, setSwapping] = useState(false);
  const curRef = useRef(0);
  const timer = useRef(0);
  const swapT = useRef(0);
  const paused = useRef(false);
  const reduce = useRef(false);
  const bgRef = useRef(null);
  const vidRef = useRef(null);
  // من يفضّل تقليل الحركة: نوقف الفيديو ويظهر الإطار الثابت
  useEffect(() => { const v = vidRef.current; if (v && matchMedia('(prefers-reduced-motion: reduce)').matches) v.pause(); }, []);

  const go = useCallback((i) => {
    curRef.current = i; setCur(i);
    clearTimeout(swapT.current);
    if (reduce.current) { setShown(i); return; }
    setSwapping(true);
    swapT.current = setTimeout(() => { setShown(i); setSwapping(false); }, 420);
  }, []);

  // تقليب تلقائي هادئ، يتوقف إذا الماوس فوق الواجهة أو الصفحة مخفية
  const startAuto = useCallback((ms) => {
    clearInterval(timer.current);
    if (reduce.current) return;
    timer.current = setInterval(() => {
      if (!paused.current && !document.hidden) go((curRef.current + 1) % CHAPTERS.length);
    }, ms);
  }, [go]);

  useEffect(() => {
    reduce.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    startAuto(AUTO_MS);
    // انجراف بسيط للخلفية عكس حركة الماوس (للماوس فقط، مو اللمس)
    let tx = 0, ty = 0, cx = 0, cy = 0, run = false, raf = 0;
    const tick = () => {
      cx += (tx - cx) * 0.045; cy += (ty - cy) * 0.045;
      const el = bgRef.current; if (el) el.style.transform = `translate3d(${(-cx * innerWidth * 0.014).toFixed(2)}px, ${(-cy * innerHeight * 0.014).toFixed(2)}px, 0) scale(${(1.03 + 0.01 * Math.max(0, cy)).toFixed(4)})`;
      if (Math.abs(tx - cx) < 0.0004 && Math.abs(ty - cy) < 0.0004) { run = false; return; }
      raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!run && !reduce.current) { run = true; raf = requestAnimationFrame(tick); } };
    const move = (e) => { if (e.pointerType === 'touch') return; tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; wake(); };
    const leave = () => { tx = 0; ty = 0; wake(); };
    addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerleave', leave);
    return () => { removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf); clearInterval(timer.current); clearTimeout(swapT.current); };
  }, [startAuto]);

  const pick = (i) => (e) => {
    e.preventDefault();
    if (i === curRef.current) return;
    startAuto(AUTO_MS * 1.6);
    go(i);
  };

  const c = CHAPTERS[shown];
  return (
    <section className="stage" aria-label="أجواء دعايتي"
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') paused.current = true; }}
      onPointerLeave={() => { paused.current = false; }}>
      <div className="bg" aria-hidden ref={bgRef}>
        {settings.bg_hero
          ? <img src={settings.bg_hero} alt="" fetchPriority="high" decoding="async" />
          : <video ref={vidRef} src="/hero/press.mp4" poster="/hero/press.jpg" autoPlay muted loop playsInline preload="auto" disablePictureInPicture tabIndex={-1} />}
        <span className="shade" />
      </div>

      <div className="frame">
        <span className="ln ln-t" /><span className="ln ln-b" /><span className="ln ln-l" /><span className="ln ln-r" />
        <span className="cn cn-tl" /><span className="cn cn-tr" /><span className="cn cn-bl" /><span className="cn cn-br" />

        {children}

        {/* أربع خانات ظاهرة، والقائمة تدور بشكل دائري: الحالية فوق والي بعدها تحتها */}
        <ul className="index" aria-label="أقسامنا">
          {CHAPTERS.map((ch, i) => {
            const n = CHAPTERS.length;
            let r = (i - cur + n) % n;
            if (r === n - 1) r = -1;
            const vis = r >= 0 && r < 4;
            return (
              <li key={ch.id} className={`${i === cur ? 'on' : ''} ${vis ? '' : 'off'}`} style={{ '--r': Math.min(r, 4) }} aria-hidden={vis ? undefined : 'true'}>
                <a href={`#${ch.id}`} onClick={pick(i)} tabIndex={vis ? undefined : -1} aria-current={i === cur ? 'true' : undefined}>{ch.label}</a>
              </li>
            );
          })}
        </ul>

        <div className={`hero ${swapping ? 'swapping' : ''}`} aria-live="polite">
          {c.sig ? (
            <h1 className="headline sig" aria-label={c.h[0]}>
              <span className="hrow" lang="en" dir="ltr"><span className="hrise">{c.sig}</span></span>
            </h1>
          ) : (
            <h1 className="headline">
              <span className="hrow"><span className="hrise">{c.h[0]}</span></span>
              <span className="hrow"><span className="hrise">{c.h[1]}</span></span>
            </h1>
          )}
          <p className="blurb">{c.p}</p>
          <Link className="cta" href={c.cta[1]}>
            <span className="cta-glass" />
            <svg className="cta-edge" viewBox="0 0 190 46" preserveAspectRatio="none" aria-hidden>
              <path d="M186.5.5 H10.5 L.5 10.5 V42.5 L3.5 45.5 H179.5 L189.5 35.5 V3.5 Z" vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="cta-in"><span className="blocks" aria-hidden><i /><i /><i /></span>{c.cta[0]}</span>
          </Link>
        </div>

        <div className="dock">
          <span className="rule" />
          <a className="dock-wa" href={waLink(settings.whatsapp, 'السلام عليكم، حاب أستفسر عن منتجاتكم')} target="_blank" rel="noopener">
            <WhatsApp /><span>كلّمنا واتساب</span>
          </a>
          <a className="dock-scroll" href="#more"><span className="chev" aria-hidden /><span>اكتشف أكثر</span></a>
          <span className="dock-soc">
            <a href={igLink(settings.instagram)} target="_blank" rel="noopener" aria-label="إنستغرام"><Instagram /></a>
            <a href={ttLink(settings.tiktok)} target="_blank" rel="noopener" aria-label="تيك توك"><TikTok /></a>
          </span>
        </div>
      </div>
    </section>
  );
}
