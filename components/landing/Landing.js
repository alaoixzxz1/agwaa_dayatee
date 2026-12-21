'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { SPEC } from './spec';
import ServiceArt, { GLYPHS } from '../ServiceArt';
import { WhatsApp, Instagram, TikTok, MapPin } from '../Icons';
import { waLink, igLink, ttLink } from '@/lib/links';

/**
 * الصفحة الرئيسية: خمسة أقسام كل واحد بطول الشاشة.
 * الصفحة ما تتمرر عادي، كل حركة عجلة أو سحب أو سهم تنقلها قسم واحد بالضبط.
 * الكلمة الكبيرة في كل قسم تطلع وتدخل كشرائط رأسية، والأعمال تنزل معلّقة على خيوط.
 */
const OUT = { in: 'none', up: 'translateY(-105%)', down: 'translateY(105%)' };
const WORD_OF = { 0: 'w0', 1: 'wa', 2: 'w1', 4: 'w3' };
const LAST = 4;
const CUPS = [['burgundy', 'عنابي', '#7a1f2b'], ['cream', 'كريمي', '#e9dfcf'], ['olive', 'زيتوني', '#7d7330']];
const STEP_MS = 1600;
const WA_MSG = 'السلام عليكم، عندي فكرة وأبي أعرف كيف تنفذونها';

const ArrowL = () => (
  <svg className="ld-arr" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M14 8H3M7 4 3 8l4 4" /></svg>
);

function Print({ k, photo, icon, className = '', cord }) {
  return (
    <div data-k={k} className={`ld-print ${className}`} style={cord ? { '--cord': cord } : undefined}>
      {photo ? <img src={photo.src} alt={photo.alt} decoding="async" draggable="false" /> : <ServiceArt icon={icon} label="مكان صورة" />}
    </div>
  );
}

function Word({ k, word }) {
  return (
    <div data-k={k} data-word={word} className="ld-giant" aria-hidden>
      <span className="ghost">{word}<i /></span>
    </div>
  );
}

function Line({ k, icon }) {
  return (
    <div data-k={k} className="ld-line" aria-hidden>
      <svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-2 -100V-74M2 -100V-74" vectorEffect="non-scaling-stroke" strokeWidth="1.4" />
        <g transform="scale(1.3)">{GLYPHS[icon]}</g>
      </svg>
    </div>
  );
}

function Chrome({ settings, intro, nav, onContact }) {
  const cls = intro ? ' intro-hide ld-chrome' : '';
  const link = (href, label, sec) => (nav === 'sections'
    ? <a key={label} href={`#s${sec}`} data-go={sec}>{label}</a>
    : <Link key={label} href={href}>{label}</Link>);
  return (
    <>
      <Link href="/" data-k="logo" className={`ld-logo${cls}`} aria-label="أجواء دعايتي، الصفحة الرئيسية" data-go="0">
        {settings.logo ? <img src={settings.logo} alt="أجواء دعايتي" /> : <span className="ld-wordmark">أجواء دعايتي</span>}
      </Link>
      <nav data-k="nav" className={`ld-nav${cls}`} aria-label="القائمة الرئيسية">
        <a href="#s1" data-go="1">من نحن</a>
        <Link href="/store">المتجر</Link>
        {link('/services', 'خدماتنا', 2)}
        {link('/portfolio', 'أعمالنا', 3)}
        <a href="#s4" onClick={onContact} data-go="4">تواصل</a>
      </nav>
      <div data-k="soc" className={`ld-soc${cls}`}>
        <a href={igLink(settings.instagram)} target="_blank" rel="noopener" aria-label="إنستغرام"><Instagram /></a>
        <a href={ttLink(settings.tiktok)} target="_blank" rel="noopener" aria-label="تيك توك"><TikTok /></a>
        <a href={waLink(settings.whatsapp, WA_MSG)} target={settings.whatsapp ? '_blank' : undefined} rel="noopener" aria-label="واتساب"><WhatsApp /></a>
      </div>
    </>
  );
}

const CUP_SRC = { burgundy: '/cut/cup-burgundy.webp', cream: '/cut/cup-cream.webp', olive: '/cut/cup-olive.webp' };

export default function Landing({ settings, photos = {}, serviceCount = 11, nav = 'pages', cups = CUP_SRC }) {
  const stageRef = useRef(null);
  const api = useRef({ goTo: () => {} });
  const wa = waLink(settings.whatsapp, WA_MSG);
  const waExt = settings.whatsapp ? '_blank' : undefined;
  const go = (n) => (e) => { e.preventDefault(); api.current.goTo(n); };

  useEffect(() => {
    const stage = stageRef.current;
    const track = stage.querySelector('.ld-track');
    const html = document.documentElement;
    html.classList.add('ld');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const secs = [...stage.querySelectorAll('.ld-sec')];
    const words = {};
    Object.entries(WORD_OF).forEach(([i, k]) => { words[i] = stage.querySelector(`[data-k="${k}"]`); });
    const heroLamps = [...stage.querySelectorAll('.hero-l')];
    const cupEl = stage.querySelector('.ld-cup');
    const cupTilt = cupEl.querySelector('.ld-cup-tilt');
    const cupFlip = cupEl.querySelector('.ld-cup-flip');
    let cupColor = 'burgundy', flipping = false;
    function setCup(c) {
      if (c === cupColor || flipping) return;
      cupColor = c;
      stage.querySelectorAll('[data-cup]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cup === c)));
      const swap = () => cupFlip.querySelectorAll('img').forEach((im) => im.classList.toggle('on', im.dataset.c === c));
      if (reduce) { swap(); return; }
      flipping = true;
      cupFlip.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(90deg)' }], { duration: 220, easing: 'cubic-bezier(.5,0,.9,.5)' }).finished.then(() => {
        swap();
        return cupFlip.animate([{ transform: 'rotateY(-90deg)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' }).finished;
      }).finally(() => { flipping = false; });
    }
    function spinCup() {
      if (reduce || flipping) return;
      flipping = true;
      cupFlip.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(360deg)' }], { duration: 900, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.finally(() => { flipping = false; });
    }
    // ميلان الكوب مع حركة الماوس (ناعم)
    let mx = 0, my = 0, tx = 0, ty2 = 0, tiltRaf = 0;
    const onMouse = (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; };
    const tiltLoop = () => {
      tx += (mx - tx) * 0.08; ty2 += (my - ty2) * 0.08;
      cupTilt.style.transform = `perspective(900px) rotateY(${tx * 22}deg) rotateX(${-ty2 * 10}deg) translateX(${tx * 10}px)`;
      tiltRaf = requestAnimationFrame(tiltLoop);
    };
    if (!reduce && matchMedia('(hover: hover)').matches) { addEventListener('mousemove', onMouse); tiltRaf = requestAnimationFrame(tiltLoop); }
    const state = { 0: 'in', 1: 'down', 2: 'down', 4: 'down' };
    let pos = 0, idx = 0, raf = 0, X = 1, Y = 1, S = 1, ready = false, lastStep = -1e9;
    let pending = 0, pendTimer = 0, rsTimer = 0, tickRaf = 0;
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));

    // ---------- التخطيط ----------
    function buildWord(el, v) {
      const word = el.dataset.word;
      const ghost = el.querySelector('.ghost');
      const probe = ghost.querySelector('i');
      el.style.fontSize = '100px';
      const w0 = ghost.offsetWidth;
      const bf = (probe.offsetTop - ghost.offsetTop) / 100;
      const fs = (100 * v[2] * X) / w0;
      const W = (w0 * fs) / 100;
      Object.assign(el.style, { fontSize: fs + 'px', right: v[0] * X + 'px', top: v[1] * Y - fs * bf + 'px', width: W + 'px', height: fs * 1.7 + 'px' });
      el._fs = fs; el._bf = bf; el._W = W;
      el.querySelectorAll('.strip').forEach((s) => s.remove());
      const sw = Math.max(6, 26 * S);
      const N = Math.ceil(W / sw) + 1;
      let seed = word.length * 7 + word.charCodeAt(0);
      const key = Object.keys(WORD_OF).find((i) => WORD_OF[i] === el.dataset.k);
      for (let i = 0; i < N; i++) {
        const strip = document.createElement('div');
        strip.className = 'strip';
        strip.style.left = i * sw + 'px';
        strip.style.width = sw + 0.6 + 'px';
        const span = document.createElement('span');
        span.textContent = word;
        span.style.left = -i * sw + 'px';
        span.style.transform = OUT[state[key]];
        strip.appendChild(span);
        seed = (seed * 9301 + 49297) % 233280;
        strip._r = seed / 233280;
        el.appendChild(strip);
      }
    }

    function layout() {
      const port = innerWidth / innerHeight < 1.05 || innerWidth < 820;
      html.classList.toggle('ld-port', port);
      const F = port ? [390, 844] : [1440, 810];
      X = innerWidth / F[0]; Y = innerHeight / F[1]; S = Math.min(X, Y);
      secs.forEach((s) => { s.style.height = innerHeight + 'px'; });
      stage.querySelectorAll('[data-k]').forEach((el) => {
        const sp = SPEC[el.dataset.k];
        if (!sp) return;
        const v = port ? sp.p : sp.l;
        const st = el.style;
        switch (sp.t) {
          case 'print': {
            const w = v[2] * S, left = v[0] * X - w / 2, top = v[1] * Y - w;
            Object.assign(st, { left: left + 'px', top: top + 'px', width: w + 'px', height: w + 'px', filter: v[3] ? `blur(${v[3] * S}px)` : 'none' });
            st.setProperty('--p', Math.max(3, 7 * S) + 'px');
            st.setProperty('--cw', Math.max(1.5, 2 * S) + 'px');
            st.setProperty('--ft', 3000 - top + 58 * Y + 'px');
            break;
          }
          case 'line': {
            const w = v[2] * S, left = v[0] * X - w / 2, top = v[1] * Y - w * v[3];
            Object.assign(st, { left: left + 'px', top: top + 'px', width: w + 'px', height: w + 'px' });
            st.setProperty('--cg', Math.max(1, (4 * w) / 200 - 1.4) + 'px');
            st.setProperty('--ft', 3000 - top + 58 * Y + 'px');
            break;
          }
          case 'text':
            Object.assign(st, { right: v[0] * X + 'px', top: v[1] * Y + 'px', width: v[2] * S + 'px', fontSize: Math.max(11, v[3] * S) + 'px', lineHeight: Math.max(14, v[4] * S) + 'px' });
            st.setProperty('--d', Math.max(3, 4 * S) + 'px');
            break;
          case 'btn':
            Object.assign(st, { right: v[0] * X + 'px', top: v[1] * Y + 'px', width: Math.max(120, v[2] * S) + 'px', height: Math.max(40, v[3] * S) + 'px', fontSize: Math.max(14, v[4] * S) + 'px', padding: `0 ${Math.max(14, 18 * S)}px` });
            st.setProperty('--aw', Math.max(13, 16 * S) + 'px');
            break;
          case 'word': buildWord(el, v); break;
          case 'cup': {
            const h = v[2] * S, w = h * 0.56;
            Object.assign(st, { left: v[0] * X - w / 2 + 'px', top: v[1] * Y - h + 'px', width: w + 'px', height: h + 'px' });
            break;
          }
          case 'center': {
            const w = v[2] * S;
            Object.assign(st, { left: v[0] * X - w / 2 + 'px', top: v[1] * Y + 'px', width: w + 'px', fontSize: Math.max(12, v[3] * S) + 'px' });
            break;
          }
          case 'logo':
            Object.assign(st, { right: v[0] * X + 'px', top: v[1] * Y + 'px', fontSize: v[2] * S + 'px' });
            st.setProperty('--lh', v[2] * S * 1.8 + 'px');
            break;
          case 'nav':
            Object.assign(st, { right: v[0] * X + 'px', top: v[1] * Y + 'px', fontSize: Math.max(12, v[2] * S) + 'px', gap: v[3] * S + 'px' });
            break;
          case 'soc':
            Object.assign(st, { left: v[0] * X + 'px', top: v[1] * Y + 'px', gap: v[3] * S + 'px' });
            st.setProperty('--is', Math.max(16, v[2] * S) + 'px');
            break;
          default:
        }
      });
      render();
    }

    function render() {
      track.style.transform = `translate3d(0, ${-pos * innerHeight}px, 0)`;
      const p0 = Math.min(1, Math.max(0, pos));
      heroLamps.forEach((e) => { e.style.translate = `0 ${-0.82 * p0 * innerHeight}px`; });
      // الكوب يلحق بقسم "من نحن" بسرعة أكبر من الصفحة ويلف وهو داخل وطالع
      const d = pos - 1;
      cupEl.style.visibility = Math.abs(d) > 1.05 ? 'hidden' : 'visible';
      if (reduce) cupEl.style.transform = `translateY(${-d * innerHeight}px)`;
      else cupEl.style.transform = `translateY(${-d * innerHeight * 1.35}px) rotate(${-d * 26}deg) scale(${1 - Math.min(1, Math.abs(d)) * 0.25})`;
    }

    // ---------- الكلمات الكبيرة ----------
    function setWord(i, to, from, base) {
      const el = words[i];
      if (!el) return;
      state[i] = to;
      el.querySelectorAll('.strip').forEach((s) => {
        const sp = s.firstChild;
        sp.getAnimations().forEach((a) => a.cancel());
        sp.style.transform = OUT[to];
        if (reduce || from == null || from === to) return;
        sp.animate([{ transform: OUT[from] }, { transform: OUT[to] }], {
          duration: 330, delay: base + s._r * 260, fill: 'backwards',
          easing: to === 'in' ? 'cubic-bezier(.22,.8,.3,1)' : 'cubic-bezier(.6,0,.8,.4)',
        });
      });
    }

    // ---------- التنقل بين الأقسام ----------
    function goTo(to) {
      if (to === idx || to < 0 || to > LAST) return;
      const from = idx, fwd = to > from;
      idx = to;
      const start = pos, t0 = performance.now();
      cancelAnimationFrame(raf);
      if (reduce) { pos = to; render(); } else {
        const tick = (now) => {
          const t = Math.min(1, (now - t0) / STEP_MS);
          const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          pos = start + (to - start) * e;
          render();
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }
      Object.keys(words).forEach((k) => {
        const i = +k;
        if (i === from) setWord(i, fwd ? 'up' : 'down', 'in', 400);
        else if (i === to) setWord(i, 'in', fwd ? 'down' : 'up', 1100);
        else setWord(i, i < to ? 'up' : 'down');
      });
      enter(to, fwd);
    }
    api.current.goTo = (n) => { if (ready) { lastStep = performance.now(); goTo(n); } };

    function enter(to, fwd) {
      if (reduce) return;
      if (to === 1) {
        stage.querySelectorAll('#s1 .ld-q').forEach((b, i) => {
          b.animate([{ opacity: 0, transform: `translateY(${14 * S}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 1100 + i * 110, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' });
        });
      }
      if (to === 2 && fwd) {
        words[2].animate([{ transform: `translateY(${0.1 * innerHeight}px)` }, { transform: 'none' }], { duration: 2400, delay: 900, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' });
      }
      if (to === 3) {
        stage.querySelectorAll('#s3 .ld-q').forEach((b, i) => {
          b.animate([{ opacity: 0, transform: `translateY(${14 * S}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 1000 + i * 100, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' });
        });
      }
      if (to === 4) {
        const el = stage.querySelector('#ld-tick');
        cancelAnimationFrame(tickRaf);
        el.textContent = '0';
        const t0 = performance.now() + 1200;
        const tick = (now) => {
          const t = Math.max(0, Math.min(1, (now - t0) / 800));
          el.textContent = String(Math.round(serviceCount * (1 - Math.pow(1 - t, 3))));
          if (t < 1) tickRaf = requestAnimationFrame(tick);
        };
        tickRaf = requestAnimationFrame(tick);
      }
    }

    function step(dir) {
      if (!ready) return;
      const now = performance.now();
      const wait = lastStep + STEP_MS + 50 - now;
      if (wait > 0) {
        pending = dir;
        clearTimeout(pendTimer);
        pendTimer = setTimeout(() => { const d = pending; pending = 0; if (d) step(d); }, wait);
        return;
      }
      lastStep = now;
      goTo(idx + dir);
    }

    // ---------- المدخلات ----------
    let lastEvt = 0, hist = [], armed = true;
    function onWheel(e) {
      e.preventDefault();
      let d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (e.deltaMode === 1) d *= 33;
      if (e.deltaMode === 2) d *= innerHeight;
      const a = Math.abs(d), now = performance.now(), gap = now - lastEvt;
      lastEvt = now;
      if (a < 1) return;
      if (gap > 180) { hist = []; armed = true; }
      const prev = hist.slice(-4);
      const avg = prev.length ? prev.reduce((x, y) => x + y, 0) / prev.length : 0;
      hist.push(a); if (hist.length > 8) hist.shift();
      if (prev.length && a < prev[prev.length - 1] * 0.97) armed = true;
      const impulse = armed && (!prev.length || a > avg * 1.35 + 2);
      if (impulse) armed = false;
      const sustained = prev.length >= 2 && a >= avg * 0.98 && a >= 8 && now - lastStep >= STEP_MS + 50;
      if (impulse || sustained) step(Math.sign(d));
    }
    function onKey(e) {
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); step(1); }
      else if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); step(-1); }
    }
    let ty = null;
    const onTouchStart = (e) => { ty = e.touches[0].clientY; };
    function onTouchMove(e) {
      e.preventDefault();
      if (ty == null) return;
      const dy = e.touches[0].clientY - ty;
      if (Math.abs(dy) > 40) { step(dy < 0 ? 1 : -1); ty = null; }
    }
    // التنقل بلوحة المفاتيح (Tab) يفتح القسم اللي فيه العنصر
    function onFocus(e) {
      const sec = e.target.closest?.('.ld-sec');
      if (!sec) return;
      const i = secs.indexOf(sec);
      stage.scrollTop = 0;
      if (i !== idx && ready) { lastStep = performance.now(); goTo(i); }
    }
    const keepTop = () => { stage.scrollTop = 0; stage.scrollLeft = 0; };
    const onResize = () => { clearTimeout(rsTimer); rsTimer = setTimeout(layout, 80); };
    // روابط داخلية تنقل لقسم (في النسخة المحلية)
    function onClick(e) {
      const sw = e.target.closest?.('[data-cup]');
      if (sw) { setCup(sw.dataset.cup); return; }
      const a = e.target.closest?.('[data-go]');
      if (!a || a.target === '_blank') return;
      if (a.dataset.go === '0' && a.tagName === 'A' && a.getAttribute('href') === '/' && location.pathname !== '/') return;
      e.preventDefault();
      api.current.goTo(+a.dataset.go);
    }

    addEventListener('wheel', onWheel, { passive: false });
    addEventListener('keydown', onKey);
    addEventListener('touchstart', onTouchStart, { passive: true });
    addEventListener('touchmove', onTouchMove, { passive: false });
    addEventListener('resize', onResize);
    stage.addEventListener('focusin', onFocus);
    stage.addEventListener('scroll', keepTop);
    stage.addEventListener('click', onClick);
    cupEl.addEventListener('click', spinCup);

    // ---------- الافتتاحية ----------
    let alive = true;
    const fonts = Promise.all([
      document.fonts.load('700 100px "Reem Kufi"'),
      document.fonts.load('400 16px Almarai'),
      document.fonts.load('700 16px Almarai'),
      document.fonts.load('800 16px Almarai'),
    ]).catch(() => {});
    fonts.then(() => {
      if (!alive) return;
      layout();
      stage.classList.add('on');
      html.classList.add('ld-ready');
      if (reduce) { ready = true; return; }
      const w = words[0];
      const W = w._W, fs = w._fs, bf = w._bf;
      const left = innerWidth - parseFloat(w.style.right) - W;
      const s = 0.345;
      w.style.transformOrigin = `${W}px ${fs * bf}px`;
      const small = `translate(${innerWidth / 2 - (left + W - (W * s) / 2)}px, 0) scale(${s})`;
      setWord(0, 'in', 'down', 200);
      w.animate([{ transform: small }, { transform: 'none' }], { duration: 1600, delay: 1600, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
      stage.querySelectorAll('#s0 .ld-chrome, #s0 .ld-btn').forEach((el) => {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 1600, fill: 'backwards' });
      });
      ['h1', 'h2', 'h4', 'h3'].forEach((k, i) => {
        const el = stage.querySelector(`[data-k="${k}"]`);
        const bottom = el.offsetTop + el.offsetHeight;
        el.animate([{ transform: `translateY(${-(bottom + 40)}px)` }, { transform: 'none' }], { duration: 850, delay: 2000 + i * 200, easing: 'cubic-bezier(.33,1,.68,1)', fill: 'backwards' });
      });
      stage.querySelectorAll('#s0 .ld-txt').forEach((el) => {
        el.animate([{ opacity: 0, transform: `translateY(${10 * S}px)` }, { opacity: 1, transform: 'none' }], { duration: 400, delay: 2200, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' });
      });
      later(() => { ready = true; }, 3300);
    });
    later(() => { html.classList.add('ld-ready'); stage.classList.add('on'); ready = true; }, 6000);

    // تسجيل الزيارة
    try { navigator.sendBeacon?.('/api/track', new Blob([JSON.stringify({ path: '/', referrer: document.referrer })], { type: 'application/json' })); } catch {}

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      clearTimeout(pendTimer); clearTimeout(rsTimer);
      cancelAnimationFrame(raf); cancelAnimationFrame(tickRaf);
      removeEventListener('wheel', onWheel);
      removeEventListener('keydown', onKey);
      removeEventListener('touchstart', onTouchStart);
      removeEventListener('touchmove', onTouchMove);
      removeEventListener('resize', onResize);
      stage.removeEventListener('focusin', onFocus);
      stage.removeEventListener('scroll', keepTop);
      stage.removeEventListener('click', onClick);
      cupEl.removeEventListener('click', spinCup);
      removeEventListener('mousemove', onMouse);
      cancelAnimationFrame(tiltRaf);
      html.classList.remove('ld', 'ld-port', 'ld-ready');
    };
  }, [serviceCount]);

  const chrome = (intro) => <Chrome settings={settings} intro={intro} nav={nav} onContact={go(4)} />;
  const pages = nav === 'pages';

  return (
    <div className="ld-stage" ref={stageRef}>
      <div className="ld-track">
        {/* 1) الواجهة */}
        <section className="ld-sec" id="s0" aria-labelledby="ld-title">
          {chrome(true)}
          <Print k="h1" photo={photos.h1} icon="cup" className="hero-l intro-hide" />
          <Print k="h4" photo={photos.h4} icon="gift" className="hero-l intro-hide" />
          <Word k="w0" word="أجواء دعايتي" />
          <Print k="h2" photo={photos.h2} icon="shield" className="hero-l intro-hide" />
          <Print k="h3" photo={photos.h3} icon="box" className="hero-l intro-hide" />
          <h1 id="ld-title" data-k="t0" className="ld-t ld-title ld-txt intro-hide">{settings.hero_title}</h1>
          <p data-k="c0" className="ld-t ld-txt intro-hide">{settings.hero_subtitle} دروع، أكواب، علب، لوحات، كروت وتيشيرتات، نصممها ونطبعها عندنا ونسلّمها لك جاهزة.</p>
          <a data-k="b0" className="ld-btn intro-hide" href="/services" onClick={go(2)}>{settings.hero_primary || 'استكشف خدماتنا'} <ArrowL /></a>
          <a data-k="b0b" className="ld-btn intro-hide" href={wa} target={waExt} rel="noopener">{settings.hero_secondary || 'تواصل معنا'} <WhatsApp className="ld-arr" /></a>
        </section>

        {/* 2) من نحن: الكوب التفاعلي */}
        <section className="ld-sec" id="s1" aria-labelledby="ld-about">
          {chrome(false)}
          <div data-k="a1" className="ld-t ld-copy">
            <h2 id="ld-about" className="ld-big">مطبعة ودعاية، من الفكرة إلى التسليم.</h2>
            <p>أجواء دعايتي مطبعة، نشتغل مع المحلات والشركات والجهات والأفراد. نطبع الكروت والبروشورات والستيكرات والتغليف، ونصنع الدروع واللوحات والهدايا، ونطبع على الأكواب والقماش.</p>
            <p>نجهز لك التصميم، ونختار معك الخامة المناسبة، ونتابع الطباعة بأنفسنا لين يوصلك الشغل جاهز.</p>
          </div>
          <div data-k="ap1" className="ld-t ld-q">نصمم<br />ولو ما عندك إلا فكرة</div>
          <div data-k="ap2" className="ld-t ld-q">نطبع وننفذ<br />ورق، أكريليك، خشب، قماش وأكواب</div>
          <div data-k="ap3" className="ld-t ld-q">نسلّم ونركّب<br />جاهز لك أو في موقعك</div>
          <div data-k="sw" className="ld-swatches" role="group" aria-label="لون الكوب">
            <span className="ld-sw-label">اختر لون الكوب</span>
            {CUPS.map(([c, name, hex], i) => (
              <button key={c} type="button" data-cup={c} aria-label={name} aria-pressed={i === 0} style={{ '--c': hex }} />
            ))}
          </div>
          <Word k="wa" word="من نحن" />
        </section>

        {/* 3) خدماتنا */}
        <section className="ld-sec" id="s2" aria-labelledby="ld-s1">
          {chrome(false)}
          <Print k="bl1" photo={photos.b1} icon="shield" />
          <Print k="bl2" photo={photos.b2} icon="cup" />
          <Print k="cc" photo={photos.c} icon="shield" />
          <div data-k="c1" className="ld-t ld-copy">
            <h2 id="ld-s1" className="ld-h2">كل اللي تحتاجه علامتك، تحت سقف واحد.</h2>
            <p>من كرت العمل إلى بوث المعرض، نصمم ونطبع ونصنّع ونركّب. دروع تكريم، أكواب، علب وبوكسات، لوحات محلات، بنرات، تيشيرتات وستيكرات.</p>
            <p>نختار الخامة المناسبة لكل شغل، ونراجع كل قطعة قبل ما تطلع من عندنا.</p>
          </div>
          {pages && <Link data-k="k1" className="ld-t ld-link" href="/services">شوف الخدمات الإحدى عشرة</Link>}
          <Word k="w1" word="خدماتنا" />
        </section>

        {/* 3) أعمالنا */}
        <section className="ld-sec" id="s3" aria-labelledby="ld-s2">
          {chrome(false)}
          <div data-k="c2" className="ld-t ld-copy">
            <h2 id="ld-s2" className="ld-h2">شغل طلع من عندنا.</h2>
            <p>درع لمركز صحي، أكواب بأسماء أصحابها، علب بخور بدرج منزلق، وطقم هدايا كامل لشركة. كل قطعة نسويها كأنها لنا.</p>
          </div>
          {pages
            ? <Link data-k="b2" className="ld-btn" href="/portfolio">شوف كل أعمالنا <ArrowL /></Link>
            : <a data-k="b2" className="ld-btn" href={wa} target={waExt} rel="noopener">اطلب مثلها <ArrowL /></a>}
          <div data-k="sl" className="ld-t ld-label">ليش أجواء</div>
          <div data-k="q1" className="ld-t ld-q">جودة التنفيذ<br />خامات وأحبار ثابتة</div>
          <div data-k="q2" className="ld-t ld-q">إحدى عشرة خدمة<br />تحت سقف واحد</div>
          <div data-k="q3" className="ld-t ld-q">تفاصيل مضبوطة<br />اللون والمقاس كما اعتمدته</div>
          <div data-k="q4" className="ld-t ld-q">حلول إبداعية<br />أفكار تناسب نشاطك</div>
          <div data-k="q5" className="ld-t ld-q">تنفيذ احترافي<br />والتزام بالموعد</div>
          <div data-k="q6" className="ld-t ld-q">تركيب في الموقع<br />للوحات والبوثات</div>
          <Print k="s3" photo={photos.s3} icon="box" />
          <Print k="s2" photo={photos.s2} icon="gift" />
          <Print k="s1" photo={photos.s1} icon="shield" />
        </section>

        {/* 4) تواصل */}
        <section className="ld-sec dark" id="s4" aria-labelledby="ld-s3">
          {chrome(false)}
          <h2 id="ld-s3" data-k="hd" className="ld-t ld-head">{settings.contact_title || 'عندك فكرة؟ خلنا ننفذها.'}</h2>
          <p data-k="sb" className="ld-t"><span id="ld-tick">{serviceCount}</span> خدمة تحت سقف واحد، وكلها تبدأ برسالة. {settings.contact_text}</p>
          <a data-k="e1" className="ld-btn" href={wa} target={waExt} rel="noopener">واتساب <WhatsApp className="ld-arr" /></a>
          <a data-k="e2" className="ld-btn" href={igLink(settings.instagram)} target="_blank" rel="noopener">إنستغرام <Instagram className="ld-arr" /></a>
          <a data-k="e3" className="ld-btn" href={ttLink(settings.tiktok)} target="_blank" rel="noopener">تيك توك <TikTok className="ld-arr" /></a>
          <a data-k="e4" className="ld-btn" href={settings.maps_url} target="_blank" rel="noopener">موقعنا <MapPin className="ld-arr" /></a>
          <Line k="la" icon="shield" />
          <Line k="lb" icon="cup" />
          <Word k="w3" word="تواصل" />
        </section>
      </div>
      <div data-k="cup" className="ld-cup" aria-hidden>
        <div className="ld-cup-shadow" />
        <div className="ld-cup-tilt">
          <div className="ld-cup-bob">
            <div className="ld-cup-flip">
              {CUPS.map(([c], i) => <img key={c} src={cups[c]} alt="" className={i === 0 ? 'on' : ''} data-c={c} draggable="false" />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
