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
  { id: 'intro', label: 'أجواء دعايتي', img: '/seed/shield-wood-gold.webp',
    h: ['نطبع فكرتك', 'ونخليها تبقى'],
    p: 'من بريدة، نصمم ونطبع ونجهّز كل ما تحتاجه علامتك: دروع وأكواب وتغليف وهدايا، بتفاصيل نتابعها معك خطوة بخطوة.',
    cta: ['تصفّح المتجر', '/store'] },
  { id: 'shields', label: 'الدروع', img: '/seed/shield-ribbon.webp',
    h: ['تقدير يليق', 'بلحظاتكم المميزة'],
    p: 'دروع أكريليك وخشب بلمسات ذهبية، نقصّها على شكل شعارك ونطبع عليها عبارتك، لتبقى ذكرى على الرف سنين.',
    cta: ['شوف الدروع', '/store?cat=shields'] },
  { id: 'cups', label: 'الأكواب', img: '/seed/cups-tumblers.webp',
    h: ['اسمك على كوبك', 'كل صباح'],
    p: 'أكواب حرارية وسيراميك نطبع عليها الأسماء والشعارات، هدية شخصية للموظفين والعملاء ولكل مناسبة.',
    cta: ['شوف الأكواب', '/store?cat=cups'] },
  { id: 'packaging', label: 'التغليف', img: '/seed/packaging-sevra.webp',
    h: ['علبة أنيقة', 'تحكي عن منتجك'],
    p: 'علب منزلقة وبوكسات فاخرة بطباعة ذهبية ورمز QR، تخلي أول انطباع عن منتجك يليق فيه.',
    cta: ['شوف التغليف', '/store?cat=packaging'] },
  { id: 'gifts', label: 'الهدايا', img: '/seed/gifts-sorrah-set.webp',
    h: ['هدايا تحمل', 'هوية شركتك'],
    p: 'أطقم هدايا للشركات وأعلام مكتبية ومستلزمات مطبوعة بشعارك، نجهّزها لك جاهزة للتوزيع.',
    cta: ['شوف الهدايا', '/store?cat=gifts'] },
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
    return () => { clearInterval(timer.current); clearTimeout(swapT.current); };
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
      <div className="bg" aria-hidden>
        {CHAPTERS.map((ch, i) => (
          <img key={ch.id} src={ch.img} alt="" className={i === cur ? 'on' : ''}
            fetchPriority={i === 0 ? 'high' : 'low'} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
        ))}
        <span className="shade" />
      </div>

      <div className="frame">
        <span className="ln ln-t" /><span className="ln ln-b" /><span className="ln ln-l" /><span className="ln ln-r" />
        <span className="cn cn-tl" /><span className="cn cn-tr" /><span className="cn cn-bl" /><span className="cn cn-br" />

        {children}

        <ul className="index" aria-label="أقسامنا">
          {CHAPTERS.map((ch, i) => (
            <li key={ch.id} className={i === cur ? 'on' : ''}>
              <a href={`#${ch.id}`} onClick={pick(i)} aria-current={i === cur ? 'true' : undefined}>{ch.label}</a>
            </li>
          ))}
        </ul>

        <div className={`hero ${swapping ? 'swapping' : ''}`} aria-live="polite">
          <h1 className="headline">
            <span className="hrow"><span className="hrise">{c.h[0]}</span></span>
            <span className="hrow"><span className="hrise">{c.h[1]}</span></span>
          </h1>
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
