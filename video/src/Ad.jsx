import '@fontsource/reem-kufi/arabic-700.css';
import '@fontsource/reem-kufi/latin-700.css';
import '@fontsource/almarai/arabic-700.css';
import '@fontsource/almarai/arabic-800.css';
import '@fontsource/almarai/latin-700.css';
import '@fontsource/almarai/latin-800.css';
import { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, Easing, random } from 'remotion';
import T from './ad-timing.json';

/*
 * إعلان الحالة / تيك توك — أجواء دعايتي (عمودي 1080×1920)
 * موشن جرافيك كامل الشاشة: المنتجات (صورهم الحقيقية مقصوصة) تطير وتدور فوق خلفيات تتبدّل
 * بقطعات مائلة ودوائر، والعناوين تطلع كلمة كلمة مع الصوت، وجدار نصوص قبل الشعار.
 * التوقيت كله في ad-timing.json (نفس الملف يبني المؤثرات الصوتية).
 */
export const FPS = 30;
export const AD_TOTAL = Math.round(T.end * FPS);
const BG = '#f5f5f5', INK = '#0d0d0d', BURG = '#e11d2e', DEEP = '#0b0b0b', GOLD = '#ff4757', CREAM = '#ffffff', SAND = '#e6e6e6';
const RED = '#e11d2e', BLACK = '#0d0d0d', WHITE = '#ffffff', PINK = '#f9d2d7';
const DISPLAY = '"Almarai", sans-serif', BODY = '"Almarai", sans-serif';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const outC = Easing.out(Easing.cubic), outQ = Easing.out(Easing.poly(5)), inOut = Easing.bezier(0.75, 0, 0.25, 1);

// إعدادات كل مشهد — كلها خلفيات غامقة
const DARK = (c1, c2, x = 50, y = 45) => `radial-gradient(1100px 1200px at ${x}% ${y}%, ${c1}, ${c2})`;
const SC = {
  hook: { bg: DARK('#3a0710', '#050505', 55, 55), orbit: true, trans: 'cut', ink: WHITE, acc: '#ff3b4e' },
  site: { bg: DARK('#2a0a10', '#050505', 50, 40), phone: true, trans: 'circle', ink: WHITE, acc: '#ff3b4e' },
  insta: { bg: DARK('#2a0a10', '#050505', 50, 40), phone: true, trans: 'cut', ink: WHITE, acc: '#ff3b4e' },
  h1: { bg: DARK('#5a0c16', '#0a0203'), prod: 'shield-gold', enter: 'punch', trans: 'cut', ink: WHITE, acc: WHITE, big: true },
  h2: { bg: DARK('#e11d2e', '#6d0812'), prod: 'tumblers', enter: 'punch', trans: 'cut', ink: BLACK, acc: BLACK, big: true },
  h3: { bg: DARK('#1c1c1c', '#000000'), prod: 'hackathon-box', enter: 'punch', trans: 'cut', ink: '#ff3b4e', acc: '#ff3b4e', big: true },
};

const F = (t) => Math.round((t + T.voiceOffset) * FPS);
const P = T.phrases.map((p, i) => ({ ...p, i, from: F(p.t), to: i + 1 < T.phrases.length ? F(T.phrases[i + 1].t) : AD_TOTAL }));
const LOGO = P.find((p) => p.s === 'logo').from;
const CTA = P.find((p) => p.s === 'cta').from;
const WALL = LOGO - 12;
const SCENES = [];
for (const p of P) {
  if (!SC[p.s]) continue;
  const last = SCENES[SCENES.length - 1];
  if (last && last.id === p.s) { last.to = p.to; last.phrases.push(p); } else SCENES.push({ id: p.s, ...SC[p.s], from: p.from, to: p.to, phrases: [p], n: SCENES.length });
}
if (SCENES[0]) SCENES[0].from = 0;
const HITS = P.filter((p) => ['hit', 'boom', 'pop'].includes(p.fx)).map((p) => ({ at: p.from, k: p.fx === 'pop' ? 0.5 : 1 }));

function useFonts() {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['700 100px "Reem Kufi"', '700 40px "Almarai"', '800 40px "Almarai"'].map((f) => document.fonts.load(f, 'أجواء 05')))
      .then(() => document.fonts.ready).then(() => continueRender(h));
  }, [h]);
}

function shake(f) {
  let x = 0, y = 0, r = 0;
  for (const h of HITS) {
    const d = f - h.at;
    if (d < 0 || d > 10) continue;
    const a = (1 - d / 10) ** 2 * 26 * h.k;
    x += (random(`x${h.at}${d}`) - 0.5) * a; y += (random(`y${h.at}${d}`) - 0.5) * a; r += (random(`r${h.at}${d}`) - 0.5) * a * 0.05;
  }
  return { x, y, r };
}

// ---------- العنوان: كلمة كلمة تطلع من قناع، يمين الشاشة ----------
function Headline({ p, f, ink, acc, top = 200 }) {
  const words = p.text.split(' ');
  const size = words.length > 3 ? 100 : 118;
  const step = 3;
  const out = interpolate(f, [p.to - 5, p.to], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <div style={{ position: 'absolute', top, right: 76, left: 76, display: 'flex', flexWrap: 'wrap', direction: 'rtl', gap: '0 26px' }}>
      {words.map((w, k) => {
        const at = p.from + k * step;
        const e = interpolate(f - at, [0, 9], [0, 1], { ...clamp, easing: outQ });
        const key = p.key && w.replace(/[.،!؟…]/g, '').includes(p.key);
        const line = interpolate(f - at, [6, 16], [0, 1], { ...clamp, easing: outC });
        return (
          <span key={k} style={{ position: 'relative', display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.22, marginBottom: -size * 0.12 }}>
            <span style={{ display: 'inline-block', font: `800 ${key ? size * 1.1 : size}px/1.3 ${DISPLAY}`, color: key ? acc : ink, transform: `translateY(${(1 - e) * 130 - out * 150}%) rotate(${(1 - e) * 4}deg)`, opacity: Math.min(e * 3, 1 - out), whiteSpace: 'nowrap' }}>{w}</span>
            {key && (
              <svg style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', height: size * 0.3, overflow: 'visible' }} viewBox="0 0 100 20" preserveAspectRatio="none">
                <path d="M98 12 C 70 4, 30 4, 2 14" fill="none" stroke={acc} strokeWidth="5" strokeLinecap="round" pathLength="1" strokeDasharray="1 3" strokeDashoffset={Math.min(1, 1 - line + out)} opacity={out > 0.6 ? 0 : 1} vectorEffect="non-scaling-stroke" style={{ strokeWidth: 9 }} />
              </svg>
            )}
          </span>
        );
      })}
    </div>
  );
}

// ---------- زخارف حركية خلف المنتج ----------
function Decor({ s, l, f }) {
  const ring = spring({ frame: l - 2, fps: FPS, config: { damping: 20, stiffness: 80 } });
  return <div style={{ position: 'absolute', left: 540 - 420, top: 1100 - 420, width: 840, height: 840, borderRadius: '50%', background: `radial-gradient(closest-side, ${s.acc}22, transparent)`, transform: `scale(${0.6 + ring * 0.4})` }} />;
}

// ---------- المنتج المقصوص ----------
function Product({ s, l, f }) {
  let x = 0, y = 0, sc = 1, rot = 0, ry = 0, blur = 0, op = 1, gray = 0, skew = 0;
  const sp = (c) => spring({ frame: l, fps: FPS, config: c });
  if (s.enter === 'rise') { const p = spring({ frame: l + 5, fps: FPS, config: { damping: 12, stiffness: 140 } }); y = (1 - p) * 700; rot = (1 - p) * 18; sc = 0.6 + p * 0.4; }
  let sx = 1, sy = 1;
  if (s.enter === 'drop') { const p = sp({ damping: 9, stiffness: 140, mass: 0.9 }); y = (1 - p) * -1400; rot = (1 - p) * -25; const b = interpolate(l, [6, 9, 15], [0, 1, 0], clamp); sy = 1 - b * 0.14; sx = 1 + b * 0.1; if (l < 6) { sy = 1.12; sx = 0.92; } }
  if (s.enter === 'spin') { const p = sp({ damping: 14, stiffness: 120 }); ry = (1 - p) * 140; sc = 0.3 + p * 0.7; }
  if (s.enter === 'slide') { const p = spring({ frame: l - 3, fps: FPS, config: { damping: 15, stiffness: 150 } }); x = (1 - p) * -1400 + interpolate(l, [0, 3], [0, -60], clamp) * (1 - p); const v = interpolate(l, [0, 6, 14], [0, 1, 0], clamp); skew = v * 18; blur = v * 10; }
  if (s.enter === 'punch') { const p = sp({ damping: 11, stiffness: 300, mass: 0.6 }); sc = 1.7 - p * 0.7; rot = (1 - p) * (s.n % 2 ? -10 : 10); }
  // «بعد أن يغادر؟»: المنتج يبتعد ويبهت
  const lv = s.phrases.find((p) => p.fx === 'leave');
  if (lv) {
    const q = interpolate(f, [lv.from + 4, lv.from + 26], [0, 1], { ...clamp, easing: inOut });
    sc *= 1 - q * 0.55; y -= q * 160; x += q * 180; blur += q * 9; op = 1 - q * 0.7; gray = q;
  }
  const floatY = Math.sin(f / 16) * 12, floatR = Math.sin(f / 25) * 1.6;
  const kb = 1 + l * 0.0015;
  const sh = 1 - Math.min(1, Math.abs(y) / 900);
  return (
    <>
      <div style={{ position: 'absolute', left: 540 - 360 + x, top: 1500 + Math.min(0, y * 0) , width: 720, height: 70, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(20,6,4,.45), transparent)', opacity: sh * op, transform: `scale(${sc * (1 - floatY / 200)})` }} />
      <div style={{ position: 'absolute', left: 90, top: 680, width: 900, height: 840, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', transform: `translate(${x}px, ${y + floatY}px) perspective(1400px) rotateY(${ry}deg) rotate(${rot + floatR}deg) skewX(${skew}deg) scale(${sc * kb * sx}, ${sc * kb * sy})`, transformOrigin: '50% 100%', opacity: op, filter: `drop-shadow(0 40px 40px rgba(20,6,4,.35)) ${blur > 0.4 ? `blur(${blur}px)` : ''} ${gray ? `grayscale(${gray})` : ''}` }}>
        <Img src={staticFile(`adcut/${s.prod}.webp`)} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
      </div>
      {lv && f >= lv.from + 1 && f < lv.from + 14 && [...Array(7)].map((_, k) => {
        const g = f - lv.from;
        const off = (random(`gl${g}${k}`) - 0.5) * 120 * (random(`gk${g}`) > 0.35 ? 1 : 0);
        const top = k * 14.3;
        return (
          <div key={k} style={{ position: 'absolute', left: 90, top: 680, width: 900, height: 840, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', clipPath: `inset(${top}% 0 ${100 - top - 6}% 0)`, transform: `translate(${x + off}px, ${y + floatY}px) rotate(${rot + floatR}deg) scale(${sc * kb})`, opacity: 0.9, filter: `hue-rotate(${k * 40}deg) saturate(2)`, mixBlendMode: 'screen' }}>
            <Img src={staticFile(`adcut/${s.prod}.webp`)} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
          </div>
        );
      })}
    </>
  );
}

function BigWord({ s, l }) {
  const p = spring({ frame: l, fps: FPS, config: { damping: 12, stiffness: 240 } });
  const w = s.phrases[0].text;
  return (
    <div style={{ position: 'absolute', top: 260, width: '100%', textAlign: 'center', font: `800 300px/1.2 ${DISPLAY}`, color: s.ink, opacity: interpolate(l, [0, 2], [0, 1], clamp), transform: `scale(${1.5 - p * 0.5}) translateY(${(1 - p) * -60}px)`, direction: 'rtl', whiteSpace: 'nowrap', letterSpacing: -4, textShadow: (() => { const d = interpolate(l, [0, 5], [6, 0], clamp); return d > 0.5 ? `${d}px 0 rgba(255,30,70,.35), ${-d}px 0 rgba(0,210,255,.25)` : 'none'; })() }}>{w}</div>
  );
}

// ---------- المشهد مع الانتقال ----------
function Scene({ s, f }) {
  const l = f - s.from;
  const p = interpolate(l, [0, 10], [0, 1], { ...clamp, easing: inOut });
  let clip, tx = 0, band = null;
  if (s.trans === 'slash' && p < 1) {
    const e = 130 - p * 130;
    clip = `polygon(${e}% 0, 100% 0, 100% 100%, ${e - 30}% 100%)`;
    band = <div style={{ position: 'absolute', inset: 0, background: WHITE, clipPath: `polygon(${e - 5}% 0, ${e}% 0, ${e - 30}% 100%, ${e - 35}% 100%)`, zIndex: 5 }} />;
  }
  if (s.trans === 'circle' && p < 1) clip = `circle(${p * 140}% at 50% 60%)`;
  if (s.trans === 'push') tx = (1 - p) * -1080;
  let zb = 0, zs = 1 + l * 0.0012;
  if (s.big) { const z = interpolate(l, [0, 6], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }); zb = z * 16; zs *= 1 + z * 0.3; }
  return (
    <>
      <AbsoluteFill style={{ background: s.bg, clipPath: clip, transform: `translateX(${tx}px) scale(${zs})`, filter: zb > 0.5 ? `blur(${zb}px)` : undefined, overflow: 'hidden' }}>
        <Decor s={s} l={l} f={f} />
        {s.big && <BigWord s={s} l={l} />}
        {s.prod && <Product s={s} l={l} f={f} />}
        {s.orbit && <Orbit l={l} f={f} />}
        {!s.big && s.phrases.map((ph) => f >= ph.from && f < ph.to + 1 && <Headline key={ph.i} p={ph} f={f} ink={s.ink} acc={s.acc} top={s.phone ? 150 : 200} />)}
      </AbsoluteFill>
      {band}
    </>
  );
}

// ---------- الافتتاحية: منتجات تدور حول المشاهد بعمق ----------
const ORBIT = [
  { prod: 'sorrah', x: 540, y: 1180, w: 760, z: 1, d: 0 },
  { prod: 'shield-gold', x: 190, y: 860, w: 380, z: 0.55, d: 3 },
  { prod: 'tumblers', x: 880, y: 1560, w: 420, z: 0.6, d: 5 },
  { prod: 'mug-hilal', x: 900, y: 760, w: 260, z: 0.4, d: 7 },
  { prod: 'sevra', x: 170, y: 1580, w: 340, z: 0.5, d: 9 },
];
function Orbit({ l, f }) {
  const lv = P.find((p) => p.s === 'site').from;
  const out = interpolate(f, [lv - 8, lv], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return ORBIT.map((o, i) => {
    const p = spring({ frame: l + 6 - o.d, fps: FPS, config: { damping: 14, stiffness: 90 } });
    const ang = (i * 72 + f * (0.4 + o.z * 0.3)) * (Math.PI / 180);
    const dx = Math.cos(ang) * 30 * (1 - o.z + 0.3), dy = Math.sin(ang) * 24;
    const fromX = (o.x - 540) * 2.2, fromY = (o.y - 1100) * 2.2;
    const far = 1 - o.z;
    return (
      <div key={i} style={{ position: 'absolute', left: o.x - o.w / 2, top: o.y - o.w / 2, width: o.w, height: o.w, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: Math.round(o.z * 10),
        transform: `translate(${(1 - p) * fromX + dx + out * fromX * 0.6}px, ${(1 - p) * fromY + dy + out * fromY * 0.6}px) rotate(${(1 - p) * 40 * (i % 2 ? 1 : -1) + Math.sin(f / 20 + i) * 4}deg) scale(${(0.4 + p * 0.6) * (1 + out * 0.5)})`,
        opacity: p * (1 - out), filter: `drop-shadow(0 30px 40px rgba(0,0,0,.6)) blur(${far * 5 + out * 10}px) brightness(${1 - far * 0.35})` }}>
        <Img src={staticFile(`adcut/${o.prod}.webp`)} style={{ maxWidth: '100%', maxHeight: '100%' }} />
      </div>
    );
  });
}

// ---------- الجوال: موقعنا ثم إنستقرام ----------
const SITE = P.find((p) => p.s === 'site').from;
const INSTA = P.find((p) => p.s === 'insta').from;
const PH_FROM = SITE, PH_TO = P.find((p) => p.s === 'h1').from;
const TAP = P.find((p) => p.s === 'site' && p.fx === 'pop').from;
const LIKE = P.find((p) => p.s === 'insta' && p.fx === 'pop').from;
const PW = 540, PHt = Math.round(540 * 1646 / 760) + 36;

function Ripple({ at, f, x, y }) {
  const d = f - at;
  if (d < -6 || d > 22) return null;
  const pre = interpolate(d, [-6, 0], [0, 1], clamp);
  const q = interpolate(d, [0, 20], [0, 1], clamp);
  return (
    <>
      <div style={{ position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: '50%', background: 'rgba(255,255,255,.85)', transform: `scale(${d < 0 ? 1.4 - pre * 0.4 : 1 - q * 0.3})`, opacity: d < 0 ? pre : 1 - q, boxShadow: '0 6px 18px rgba(0,0,0,.4)' }} />
      <div style={{ position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: '50%', border: '4px solid rgba(255,255,255,.9)', transform: `scale(${1 + q * 2.2})`, opacity: d < 0 ? 0 : 1 - q }} />
    </>
  );
}

function Insta({ f }) {
  const l = f - INSTA;
  const tiles = ['hand-acrylic', 'shield-gold', 'tumblers', 'sevra', 'sorrah', 'hackathon-arch', 'mug-hilal', 'acrylic-trio', 'flags', 'madrasati', 'ribbon', 'shield-bronze', 'hackathon-boxes', 'qu-sign', 'hackathon-box'];
  const scroll = interpolate(l, [18, 80], [0, 380], { ...clamp, easing: inOut });
  const followed = f >= LIKE + 4;
  const heart = f - LIKE;
  const hs = spring({ frame: heart - 2, fps: FPS, config: { damping: 9, stiffness: 200 } });
  const W = PW - 36, tile = (W - 4) / 3;
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#000', direction: 'rtl', color: '#fff', fontFamily: BODY, overflow: 'hidden' }}>
      <div style={{ transform: `translateY(${-scroll}px)` }}>
        <div style={{ height: 70 }} />
        <div style={{ padding: '0 26px', font: `800 30px ${BODY}`, direction: 'ltr', textAlign: 'left' }}>agwa_dayatee</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '26px 26px 10px' }}>
          <div style={{ width: 130, height: 130, borderRadius: '50%', padding: 5, background: 'conic-gradient(#ffb347, #ff3b4e, #c2185b, #ffb347)', flex: 'none' }}>
            <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: '#6e1626', border: '4px solid #000', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `700 25px/1.1 "Reem Kufi"`, color: '#f1e4cc', textAlign: 'center' }}>أجواء<br />دعايتي</div>
          </div>
          <div>
            <div style={{ font: `800 30px ${BODY}` }}>أجواء دعايتي</div>
            <div style={{ font: `700 21px/1.5 ${BODY}`, color: '#bbb', marginTop: 6 }}>مطبعة ودعاية · تصميم · طباعة · تنفيذ<br />دروع · أكواب · تغليف · لوحات</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, padding: '14px 26px 22px' }}>
          <div style={{ flex: 1, height: 58, borderRadius: 14, background: followed ? '#262626' : '#e11d2e', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 24px ${BODY}`, transform: `scale(${f >= LIKE && f < LIKE + 5 ? 0.94 : 1})` }}>{followed ? 'تتابعه ✓' : 'متابعة'}</div>
          <div style={{ flex: 1, height: 58, borderRadius: 14, background: '#262626', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 24px ${BODY}` }}>مراسلة</div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          {tiles.map((t, i) => {
            const p = spring({ frame: l - 2 - i * 1.2, fps: FPS, config: { damping: 13, stiffness: 160 } });
            return (
              <div key={t} style={{ width: tile, height: tile, overflow: 'hidden', background: '#111', transform: `scale(${0.3 + p * 0.7})`, opacity: p }}>
                <Img src={staticFile(`ad/${t}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            );
          })}
        </div>
      </div>
      {heart >= 0 && heart < 30 && (
        <svg width="220" height="220" viewBox="0 0 24 24" style={{ position: 'absolute', left: W / 2 - 110, top: 760, transform: `scale(${hs * (1 + interpolate(heart, [18, 30], [0, 0.3], clamp))})`, opacity: interpolate(heart, [20, 30], [1, 0], clamp), filter: 'drop-shadow(0 10px 20px rgba(0,0,0,.5))' }}>
          <path d="M12 21s-7.5-4.6-10-9.3C.4 8.4 2.3 4.5 6 4.5c2.2 0 3.6 1.3 4.5 2.6.3.4.7.4 1 0 .9-1.3 2.3-2.6 4.5-2.6 3.7 0 5.6 3.9 4 7.2C19.5 16.4 12 21 12 21z" fill="#ff2d55" />
        </svg>
      )}
      <Ripple at={LIKE} f={f} x={W * 0.75} y={70 + 46 + 175 + 14 + 29 - scroll} />
    </div>
  );
}

function Badge({ at, f, x, y, text, dir }) {
  const p = spring({ frame: f - at, fps: FPS, config: { damping: 11, stiffness: 180 } });
  const out = interpolate(f, [INSTA - 6, INSTA], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', left: x, top: y + Math.sin((f + at) / 14) * 10, padding: '20px 30px', borderRadius: 26, background: 'rgba(20,20,20,.75)', border: '2px solid rgba(255,255,255,.18)', backdropFilter: 'blur(10px)', color: '#fff', font: `800 34px ${BODY}`, direction: 'rtl', whiteSpace: 'nowrap', boxShadow: '0 20px 40px rgba(0,0,0,.5)', transform: `translateX(${(1 - p) * 200 * dir}px) scale(${p * (1 - out)})`, opacity: p * (1 - out) }}>
      {text}
    </div>
  );
}

function Phone({ f }) {
  const inP = spring({ frame: f - PH_FROM, fps: FPS, config: { damping: 15, stiffness: 90 } });
  const flip = f < INSTA ? interpolate(f, [INSTA - 6, INSTA], [0, 90], { ...clamp, easing: Easing.in(Easing.cubic) }) : interpolate(f, [INSTA, INSTA + 8], [-90, 0], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const out = interpolate(f, [PH_TO - 6, PH_TO + 2], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const tiltY = Math.sin(f / 30) * 7, tiltX = 8 + Math.cos(f / 40) * 3;
  const y = (1 - inP) * 1500 - out * 1600;
  const showSite = f < INSTA;
  return (
    <AbsoluteFill style={{ zIndex: 20 }}>
      <div style={{ position: 'absolute', left: 540 - PW / 2, top: 450, width: PW, height: PHt, transform: `translateY(${y}px) perspective(2200px) rotateX(${tiltX * (1 - inP) * 3 + tiltX}deg) rotateY(${tiltY + flip}deg) rotate(${(1 - inP) * -12 + out * 18}deg)`, borderRadius: 86, background: 'linear-gradient(145deg, #3a3a3a, #0d0d0d 40%, #1f1f1f)', padding: 18, boxShadow: '0 80px 120px -30px rgba(0,0,0,.85), 0 0 0 2px rgba(255,255,255,.08) inset, 0 0 120px rgba(225,29,46,.25)' }}>
        <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 70, overflow: 'hidden', background: '#000' }}>
          {showSite ? (
            <>
              <MapScreen f={f} />
              <Ripple at={TAP} f={f} x={PW * 0.62} y={PHt - 36 - 22 - 26 - 32} />
            </>
          ) : <Insta f={f} />}
          <div style={{ position: 'absolute', top: 18, left: '50%', marginLeft: -70, width: 140, height: 40, borderRadius: 24, background: '#000' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(255,255,255,.14), transparent 35%)', pointerEvents: 'none' }} />
        </div>
      </div>
      {showSite && <>
        <Badge at={SITE + 12} f={f} x={40} y={720} text="حيّاك عندنا" dir={-1} />
        <Badge at={SITE + 20} f={f} x={660} y={1120} text="تصميم وطباعة" dir={1} />
        <Badge at={TAP + 2} f={f} x={60} y={1420} text="تسليم وتركيب" dir={-1} />
      </>}
    </AbsoluteFill>
  );
}

// ---------- خريطة مرسومة (بدون خدمات خارجية): مسار ينرسم ودبوس ينزل على المقر ----------
const ADDRESS = 'حي التغيرة، بريدة';
const LANDMARK = 'جانب مطابع القدس';
function MapScreen({ f }) {
  const l = f - SITE;
  const W = PW - 36, H = PHt - 36;
  const cam = interpolate(l, [0, 70], [1.25, 1.55], { ...clamp, easing: inOut });
  const rot = interpolate(l, [0, 70], [-8, 4], { ...clamp, easing: inOut });
  const route = interpolate(l, [6, 34], [1, 0], { ...clamp, easing: inOut });
  const pin = spring({ frame: l - 30, fps: FPS, config: { damping: 8, stiffness: 160 } });
  const card = spring({ frame: l - 38, fps: FPS, config: { damping: 15, stiffness: 140 } });
  const px = W * 0.58, py = H * 0.40;
  const roads = [];
  for (let i = -4; i < 14; i++) roads.push(<line key={'h' + i} x1={-200} y1={i * 110 + 30} x2={W + 200} y2={i * 110 + 60} stroke="#2a2a2a" strokeWidth={i % 3 ? 6 : 14} />);
  for (let i = -4; i < 10; i++) roads.push(<line key={'v' + i} x1={i * 120 + 20} y1={-200} x2={i * 120 - 30} y2={H + 200} stroke="#2a2a2a" strokeWidth={i % 4 ? 6 : 16} />);
  const routeD = `M ${W * 0.3} ${H + 40} L ${W * 0.3} ${H * 0.78} L ${W * 0.47} ${H * 0.62} L ${W * 0.47} ${H * 0.5} L ${px} ${py + 20}`;
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#141414', overflow: 'hidden', direction: 'rtl', fontFamily: BODY }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${cam}) rotate(${rot}deg)`, transformOrigin: `${px}px ${py}px` }}>
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#161616" />
          {[...Array(40)].map((_, i) => <rect key={i} x={(i % 6) * 120 - 80 + 14} y={Math.floor(i / 6) * 110 - 40 + 14} width={92} height={76} rx={8} fill={i % 7 === 3 ? '#1c2a1f' : '#1d1d1d'} />)}
          {roads}
          <path d={`M -200 ${H * 0.55} C ${W * 0.3} ${H * 0.45}, ${W * 0.7} ${H * 0.7}, ${W + 200} ${H * 0.52}`} stroke="#3a3a3a" strokeWidth={22} fill="none" />
          <path d={routeD} stroke="#ff3b4e" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1 2" strokeDashoffset={route} style={{ filter: 'drop-shadow(0 0 10px rgba(255,59,78,.8))' }} />
          <circle cx={W * 0.3} cy={H * 0.78} r={14} fill="#4aa3ff" stroke="#fff" strokeWidth={5} opacity={interpolate(l, [2, 8], [0, 1], clamp)} />
        </svg>
        {[0, 1].map((k) => { const q = ((l - 34 - k * 12) % 36) / 36; return l > 34 + k * 12 && <div key={k} style={{ position: 'absolute', left: px - 60, top: py - 20, width: 120, height: 60, borderRadius: '50%', border: '4px solid #ff3b4e', transform: `scale(${0.4 + q * 2})`, opacity: 1 - q }} />; })}
        <svg width="90" height="120" viewBox="0 0 24 32" style={{ position: 'absolute', left: px - 45, top: py - 112, transform: `translateY(${(1 - pin) * -500}px) scaleY(${l > 30 && l < 36 ? 0.85 : 1})`, transformOrigin: '50% 100%', opacity: pin > 0.02 ? 1 : 0, filter: 'drop-shadow(0 12px 10px rgba(0,0,0,.6))' }}>
          <path d="M12 0C5.4 0 0 5.2 0 11.7 0 20 12 32 12 32s12-12 12-20.3C24 5.2 18.6 0 12 0z" fill="#e11d2e" />
          <circle cx="12" cy="11.5" r="5" fill="#fff" />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 18, right: 18, bottom: 22, padding: '26px 28px', borderRadius: 34, background: '#1f1f1f', border: '1px solid #333', color: '#fff', transform: `translateY(${(1 - card) * 360}px)`, boxShadow: '0 -10px 40px rgba(0,0,0,.5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 74, height: 74, borderRadius: 20, background: '#6e1626', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `700 17px/1.1 "Reem Kufi"`, color: '#f1e4cc', textAlign: 'center' }}>أجواء<br />دعايتي</div>
          <div>
            <div style={{ font: `800 32px ${BODY}` }}>أجواء دعايتي</div>
            <div style={{ font: `700 22px ${BODY}`, color: '#ccc', marginTop: 6 }}>📍 {ADDRESS}</div>
            <div style={{ font: `700 19px ${BODY}`, color: '#999', marginTop: 4 }}>{LANDMARK}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 22 }}>
          <div style={{ flex: 1.3, height: 64, borderRadius: 18, background: '#e11d2e', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 26px ${BODY}`, transform: `scale(${f >= TAP && f < TAP + 5 ? 0.94 : 1})` }}>الاتجاهات ➤</div>
          <div style={{ flex: 1, height: 64, borderRadius: 18, background: '#2c2c2c', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 26px ${BODY}` }}>اتصال</div>
        </div>
      </div>
    </div>
  );
}

// ---------- جدار نصوص قبل الشعار ----------
function Wall({ f }) {
  const l = f - WALL;
  const rows = 12, h = 1920 / rows;
  const items = ['أجواء دعايتي', 'تصميم', 'طباعة', 'تنفيذ', 'دروع', 'أكواب', 'تغليف', 'لوحات'];
  return (
    <AbsoluteFill style={{ background: '#070707', overflow: 'hidden' }}>
      {[...Array(rows)].map((_, i) => {
        const dir = i % 2 ? 1 : -1;
        const e = interpolate(l - i * 0.6, [0, 7], [0, 1], { ...clamp, easing: outQ });
        const x = (1 - e) * 1400 * dir + l * 14 * dir - 600;
        return (
          <div key={i} style={{ position: 'absolute', top: i * h, height: h, left: 0, display: 'flex', gap: 46, alignItems: 'center', font: `800 ${h * 0.62}px/${h}px ${DISPLAY}`, color: i % 3 === 1 ? 'rgba(255,255,255,.9)' : RED, transform: `translateX(${x}px)` }}>
            {[...Array(12)].map((_, k) => <span key={k} style={{ whiteSpace: 'nowrap', display: 'inline-block' }}>{items[(k + i * 3) % items.length]}</span>)}
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

// ---------- الشعار (نص الهوية — الشعار الأصلي ما ينعدل) ----------
function Strips({ text, size, top, at, color, n = 11 }) {
  const f = useCurrentFrame();
  const W = 1000, h = size * 1.6, sw = W / n;
  return (
    <div style={{ position: 'absolute', top, left: 40, width: W, height: h }}>
      {[...Array(n)].map((_, i) => {
        const d = at + ((i * 7) % n) * 1.1;
        const y = interpolate(f, [d, d + 10], [1.05, 0], { ...clamp, easing: inOut });
        return (
          <div key={i} style={{ position: 'absolute', left: i * sw, width: sw + 0.8, height: h, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: -i * sw, width: W, height: h, textAlign: 'center', font: `800 ${size}px/${h}px ${DISPLAY}`, color, transform: `translateY(${(i % 2 ? -y : y) * 100}%)`, whiteSpace: 'nowrap' }}>{text}</div>
          </div>
        );
      })}
    </div>
  );
}

function BurgScene({ f }) {
  const l = f - LOGO;
  const r = interpolate(l, [0, 10], [0, 150], { ...clamp, easing: Easing.out(Easing.exp) });
  const c = f - CTA;
  const logoUp = interpolate(c, [0, 14], [0, 1], { ...clamp, easing: inOut });
  const line = interpolate(l, [10, 26], [0, 1], { ...clamp, easing: outC });
  const sub = interpolate(l, [16, 30], [0, 1], { ...clamp, easing: outC });
  const sweep = interpolate(l, [14, 40], [-0.3, 1.3], clamp);
  const pulse = interpolate(l, [0, 18], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ clipPath: `circle(${r}% at 50% 50%)`, background: `radial-gradient(900px 900px at 50% 40%, ${BURG}, ${DEEP})` }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.16, backgroundImage: 'radial-gradient(rgba(241,228,204,.6) 1.3px, transparent 1.5px)', backgroundSize: '44px 44px', backgroundPosition: `${l}px ${l * 1.5}px` }} />
      {[0, 1, 2].map((k) => {
        const q = interpolate(l - k * 5, [0, 30], [0, 1], clamp);
        return <div key={k} style={{ position: 'absolute', left: 540 - 300, top: 835 - 300, width: 600, height: 600, borderRadius: '50%', border: `3px solid ${GOLD}`, opacity: (1 - q) * 0.6 * (1 - logoUp), transform: `scale(${0.5 + q * 1.6})` }} />;
      })}
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-logoUp * 720}px) scale(${(1 - logoUp * 0.5) * (1 + (1 - pulse) * 0.15)})` }}>
        <Strips text="أجواء دعايتي" size={168} top={700} at={LOGO + 1} color={CREAM} />
        <div style={{ position: 'absolute', top: 700, left: 40, width: 1000, height: 270, background: `linear-gradient(105deg, transparent ${sweep * 100 - 12}%, rgba(255,240,210,.55) ${sweep * 100}%, transparent ${sweep * 100 + 12}%)`, mixBlendMode: 'overlay' }} />
        <div style={{ position: 'absolute', top: 990, left: 340, width: 400, height: 5, background: GOLD, transform: `scaleX(${line})`, borderRadius: 4 }} />
        <div style={{ position: 'absolute', top: 1025, width: '100%', textAlign: 'center', font: `800 40px ${BODY}`, letterSpacing: 18, color: GOLD, opacity: sub, transform: `translateY(${(1 - sub) * 30}px)` }}>AGWA DAYATI</div>
      </div>
      {f >= CTA && <Cta f={f} />}
    </AbsoluteFill>
  );
}

function Cta({ f }) {
  const c = f - CTA;
  const pill = spring({ frame: c - 14, fps: FPS, config: { damping: 12, stiffness: 170 } });
  const num = '0507300162';
  const shown = Math.floor(interpolate(c, [18, 36], [0, num.length], clamp));
  const pulse = c > 40 ? 1 + Math.max(0, Math.sin((c - 40) / 5)) * 0.04 : 1;
  const handle = interpolate(c, [34, 48], [0, 1], { ...clamp, easing: outC });
  const ph = P.filter((p) => p.s === 'cta');
  const cur = ph.find((p) => f >= p.from && f < p.to) || ph[ph.length - 1];
  const thumbs = ['shield-gold', 'tumblers', 'hackathon-box', 'sevra'];
  return (
    <>
      <Headline key={cur.i} p={{ ...cur, to: cur === ph[ph.length - 1] ? 1e9 : cur.to }} f={f} ink={CREAM} acc={GOLD} top={330} />
      <div style={{ position: 'absolute', top: 640, left: 130, width: 820, height: 200, borderRadius: 110, background: CREAM, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34, transform: `scale(${pill * pulse})`, boxShadow: '0 30px 70px -20px rgba(0,0,0,.6)' }}>
        <svg width="92" height="92" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#25a35a" /><path d="M7 16.8l.8-2.6A5.4 5.4 0 1 1 10 16.3z" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /><path d="M10 9.6c.2 1.7 1.6 3.2 3.4 3.6l.8-.8 1.2.6-.3 1.1c-2.8.2-5.6-2.5-5.6-5.3l1.1-.3.6 1.2z" fill="#fff" /></svg>
        <div style={{ font: `800 90px ${BODY}`, color: DEEP, letterSpacing: 3, direction: 'ltr', minWidth: 540 }}>{num.slice(0, shown)}<span style={{ opacity: shown < num.length && c % 10 < 5 ? 1 : 0, color: BURG }}>|</span></div>
      </div>
      <div style={{ position: 'absolute', top: 890, width: '100%', textAlign: 'center', font: `800 54px ${BODY}`, color: GOLD, direction: 'ltr', opacity: handle, transform: `translateY(${(1 - handle) * 30}px)` }}>@agwa_dayatee</div>
      <div style={{ position: 'absolute', top: 970, width: '100%', textAlign: 'center', font: `700 34px ${BODY}`, color: CREAM, opacity: handle * 0.85, direction: 'rtl' }}>تيك توك · انستقرام · واتساب</div>
      {thumbs.map((t, i) => {
        const s = spring({ frame: c - 6 - i * 3, fps: FPS, config: { damping: 13, stiffness: 120 } });
        const x = (i - 1.5) * 240, rot = (i - 1.5) * 7;
        return (
          <div key={t} style={{ position: 'absolute', top: 1150 + Math.abs(i - 1.5) * 40, left: 540 - 150 + x, width: 300, height: 340, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', filter: 'drop-shadow(0 30px 30px rgba(0,0,0,.5))', transform: `translateY(${(1 - s) * 800 + Math.sin((c + i * 12) / 14) * 10}px) rotate(${rot}deg)` }}>
            <Img src={staticFile(`adcut/${t}.webp`)} style={{ maxWidth: '100%', maxHeight: '100%' }} />
          </div>
        );
      })}
    </>
  );
}

// ---------- لمسات: حبيبات، فلاش، تظليل، شريط تقدّم ----------
function Grain() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'overlay', opacity: 0.12 }}>
      <svg width="1080" height="1920"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 12} /></filter><rect width="1080" height="1920" filter="url(#g)" /></svg>
    </AbsoluteFill>
  );
}

const LEAKS = [...SCENES.filter((s) => ['slash', 'circle'].includes(s.trans) || s.id === 'insta').map((s) => s.from), LOGO, CTA];
function LightLeak({ f }) {
  const at = LEAKS.find((a) => f >= a - 4 && f < a + 22);
  if (at === undefined) return null;
  const q = (f - at + 4) / 26;
  const o = Math.sin(Math.PI * q) * 0.75;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'screen', opacity: o, background: `radial-gradient(700px 1100px at ${110 - q * 120}% ${30 + q * 30}%, rgba(255,170,90,.9), rgba(255,90,60,.35) 45%, transparent 70%), radial-gradient(500px 600px at ${-10 + q * 90}% ${80 - q * 20}%, rgba(255,220,150,.6), transparent 70%)` }} />
  );
}

function Flash({ f }) {
  let o = 0;
  for (const h of HITS) { const d = f - h.at; if (d >= 0 && d < 5) o = Math.max(o, (1 - d / 5) * 0.3 * h.k); }
  return o > 0 ? <AbsoluteFill style={{ background: '#fff8ec', opacity: o, mixBlendMode: 'screen' }} /> : null;
}

export const Ad = ({ voice }) => {
  useFonts();
  const f = useCurrentFrame();
  const sh = shake(f);
  return (
    <AbsoluteFill style={{ background: '#050505', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) rotate(${sh.r}deg) scale(1.03)` }}>
        {f < WALL + 8 && SCENES.filter((s) => f >= s.from && f < s.to + 12).map((s) => <Scene key={s.n} s={s} f={f} />)}
        {f >= PH_FROM && f < PH_TO + 8 && <Phone f={f} />}
        {f >= WALL && f < LOGO + 12 && <Wall f={f} />}
        {f >= LOGO && <BurgScene f={f} />}
      </AbsoluteFill>
      <Flash f={f} />
      <Grain />
      <AbsoluteFill style={{ pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 50%, transparent 58%, rgba(30,12,8,.32))' }} />
      <div style={{ position: 'absolute', top: 0, right: 0, height: 8, width: `${(f / AD_TOTAL) * 100}%`, background: GOLD }} />
      <Audio src={staticFile('ad-sfx.wav')} volume={voice ? 0.55 : 0.9} />
      {voice && <Sequence from={F(0)}><Audio src={staticFile('ad-voice.mp3')} /></Sequence>}
    </AbsoluteFill>
  );
};
