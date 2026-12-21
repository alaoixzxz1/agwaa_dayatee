import '@fontsource/almarai/arabic-700.css';
import '@fontsource/almarai/arabic-800.css';
import '@fontsource/almarai/latin-800.css';
import '@fontsource/reem-kufi/arabic-700.css';
import { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, Easing, random } from 'remotion';
import T from './story-timing.json';

/*
 * مقطع القصة — فاتح، ورق مقصوص وأنيميشن يدوي (حركة ستوب موشن خفيفة) بدون صور.
 * المشكلة: محتار وضايع ومافي أحد يساعدك ← الحل: علينا الفكرة والتصميم والطباعة لين يوصلك جاهز.
 * الرسومات كلها مرسومة هنا بالكود.
 */
export const SFPS = 30;
export const STORY_TOTAL = Math.round(T.end * SFPS);
const PAPER = '#efe6d8', INK = '#2b2622', RED = '#c0392b', MUST = '#e2b13c', SAGE = '#7fa38a', SKY = '#7eb6d9', CARD = '#fbf7f0';
const FONT = '"Almarai", sans-serif';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const outC = Easing.out(Easing.cubic), inOut = Easing.bezier(0.7, 0, 0.3, 1);
const F = (t) => Math.round((t + T.voiceOffset) * SFPS);
const P = T.phrases.map((p, i) => ({ ...p, i, from: i === 0 ? 0 : F(p.t), to: i + 1 < T.phrases.length ? F(T.phrases[i + 1].t) : STORY_TOTAL }));
const SC = {};
for (const p of P) { if (!SC[p.s]) SC[p.s] = { from: p.from, to: p.to, ph: [p] }; else { SC[p.s].to = p.to; SC[p.s].ph.push(p); } }
const sm = (n) => Math.floor(n / 2) * 2; // حركة يدوية: كل فريمين صورة
const boil = (f, k, a = 2) => ({ x: (random(`bx${k}${sm(f)}`) - 0.5) * a, y: (random(`by${k}${sm(f)}`) - 0.5) * a });

function useFonts() {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['800 60px "Almarai"', '700 60px "Almarai"', '700 60px "Reem Kufi"'].map((x) => document.fonts.load(x, 'محتار 05'))).then(() => document.fonts.ready).then(() => continueRender(h));
  }, [h]);
}

// حافة ورق ممزّق
function torn(seed, n = 26, amp = 2.2) {
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${random(`t${seed}${i}`) * amp}%`);
  for (let i = n; i >= 0; i--) pts.push(`${(i / n) * 100}% ${100 - random(`b${seed}${i}`) * amp}%`);
  return `polygon(${pts.join(',')})`;
}

// ---------- الكلام كلمة كلمة ----------
function Words({ p, f, top = 300, size = 92, color = INK, acc = RED, center = true }) {
  const words = p.text.split(' ');
  const out = interpolate(f, [p.to - 4, p.to], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', top, left: 70, right: 70, display: 'flex', flexWrap: 'wrap', justifyContent: center ? 'center' : 'flex-start', direction: 'rtl', gap: '6px 22px' }}>
      {words.map((w, k) => {
        const at = p.from + k * 4;
        const s = spring({ frame: f - at, fps: SFPS, config: { damping: 11, stiffness: 200 } });
        const key = p.key && w.replace(/[.،!؟…]/g, '').includes(p.key);
        const hl = interpolate(f - at, [4, 12], [0, 1], { ...clamp, easing: outC });
        return (
          <span key={k} style={{ position: 'relative', display: 'inline-block', font: `800 ${size}px/1.35 ${FONT}`, color: key ? acc : color, opacity: Math.min(1, s * 2) * (1 - out), transform: `translateY(${(1 - s) * 40 - out * 30}px) scale(${0.6 + s * 0.4}) rotate(${(1 - s) * (k % 2 ? 8 : -8)}deg)`, whiteSpace: 'nowrap' }}>
            {key && <span style={{ position: 'absolute', left: -8, right: -8, bottom: size * 0.16, height: size * 0.3, background: MUST, opacity: 0.55, transformOrigin: 'right', transform: `scaleX(${hl}) rotate(-1deg)`, zIndex: -1, borderRadius: 4 }} />}
            {w}
          </span>
        );
      })}
    </div>
  );
}

const Show = ({ id, f, children }) => { const s = SC[id]; return f >= s.from && f < s.to + 2 ? children(f - s.from, s) : null; };
const enter = (l, d = 0) => spring({ frame: sm(l - d), fps: SFPS, config: { damping: 12, stiffness: 140 } });

// ---------- ١: محتار؟ — علامات استفهام تطلع حوالين ----------
function SQ({ f }) {
  return <Show id="q" f={f}>{(l, s) => (
    <>
      <Words p={s.ph[0]} f={f} top={820} size={190} />
      {[[200, 560, 150, -14], [820, 620, 120, 12], [300, 1250, 110, 18], [790, 1220, 170, -8], [560, 420, 90, 6]].map(([x, y, sz, r], i) => {
        const e = enter(l, 2 + i * 2); const b = boil(f, i, 4);
        return <div key={i} style={{ position: 'absolute', left: x - sz / 2, top: y - sz / 2, font: `800 ${sz}px ${FONT}`, color: i % 2 ? RED : INK, opacity: e, transform: `translate(${b.x}px, ${b.y + Math.sin(sm(f) / 6 + i) * 10}px) rotate(${r + Math.sin(sm(f) / 8 + i) * 8}deg) scale(${e})` }}>؟</div>;
      })}
    </>
  )}</Show>;
}

// ---------- ٢: من وين تبدأ — خربشة متشابكة تنرسم ----------
const KNOT = 'M140 520 C 300 380, 520 700, 600 520 S 380 260, 300 420 S 640 760, 760 600 S 520 300, 470 500 S 880 640, 940 470 C 980 360, 700 330, 640 450 S 300 700, 240 560 S 520 380, 860 560';
function SStart({ f }) {
  return <Show id="start" f={f}>{(l, s) => {
    const d = interpolate(sm(l), [0, 40], [1, 0], { ...clamp, easing: outC });
    const b = boil(f, 'k', 3);
    return (
      <>
        <Words p={s.ph[0]} f={f} top={330} size={96} />
        <svg width="1080" height="1100" viewBox="0 0 1080 1100" style={{ position: 'absolute', top: 520, left: 0, transform: `translate(${b.x}px, ${b.y}px)` }}>
          <path d={KNOT} transform="translate(0 0) scale(1 1.1)" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" pathLength="1" strokeDasharray="1 1" strokeDashoffset={d} />
          <circle cx="140" cy="572" r="22" fill={RED} opacity={interpolate(l, [0, 6], [0, 1], clamp)} />
          <text x="140" y="660" textAnchor="middle" style={{ font: `800 40px ${FONT}` }} fill={RED} opacity={interpolate(l, [4, 10], [0, 1], clamp)}>أنت</text>
          <text x="880" y="700" textAnchor="middle" style={{ font: `800 40px ${FONT}` }} fill={INK} opacity={interpolate(l, [30, 40], [0, 1], clamp)}>؟؟</text>
        </svg>
      </>
    );
  }}</Show>;
}

// ---------- ٣: ضايع بين الأفكار — أوراق تتطاير ----------
const SHEETS = [
  { x: 210, y: 820, w: 300, h: 380, r: -16, c: CARD, k: 'swatch' },
  { x: 760, y: 760, w: 280, h: 340, r: 12, c: '#fdeee2', k: 'aa' },
  { x: 480, y: 1150, w: 340, h: 260, r: -6, c: CARD, k: 'shapes' },
  { x: 260, y: 1420, w: 260, h: 300, r: 18, c: '#eef5f0', k: 'lines' },
  { x: 820, y: 1360, w: 300, h: 260, r: -20, c: CARD, k: 'logo' },
];
function SheetArt({ k }) {
  if (k === 'swatch') return <div style={{ display: 'flex', gap: 10, padding: 24, flexWrap: 'wrap' }}>{[RED, MUST, SAGE, SKY, INK, '#d98f6b'].map((c) => <div key={c} style={{ width: 70, height: 70, borderRadius: 12, background: c }} />)}</div>;
  if (k === 'aa') return <div style={{ font: `800 150px ${FONT}`, color: INK, textAlign: 'center', marginTop: 40 }}>أ ب</div>;
  if (k === 'shapes') return <svg width="100%" height="100%" viewBox="0 0 340 260"><circle cx="90" cy="130" r="60" fill={MUST} /><rect x="170" y="70" width="110" height="110" rx="10" fill={SKY} /><path d="M60 230 L120 170 L180 230Z" fill={RED} /></svg>;
  if (k === 'lines') return <div style={{ padding: 30 }}>{[90, 70, 85, 50, 75].map((w, i) => <div key={i} style={{ height: 14, width: `${w}%`, background: '#c8d6cc', borderRadius: 7, marginBottom: 22 }} />)}</div>;
  return <svg width="100%" height="100%" viewBox="0 0 300 260"><circle cx="150" cy="110" r="70" fill="none" stroke={INK} strokeWidth="8" strokeDasharray="14 12" /><text x="150" y="230" textAnchor="middle" style={{ font: `800 34px ${FONT}` }} fill={RED}>شعار؟</text></svg>;
}
function SLost({ f }) {
  return <Show id="lost" f={f}>{(l, s) => (
    <>
      <Words p={s.ph[0]} f={f} top={300} size={88} />
      {SHEETS.map((sh, i) => {
        const e = enter(l, i * 3);
        const b = boil(f, 's' + i, 3);
        const spin = Math.sin(sm(f) / 10 + i * 2) * 10;
        const fx = (i % 2 ? 1 : -1) * (1 - e) * 900;
        return (
          <div key={i} style={{ position: 'absolute', left: sh.x - sh.w / 2, top: sh.y - sh.h / 2, width: sh.w, height: sh.h, background: sh.c, clipPath: torn(i, 18, 1.6), boxShadow: '0 20px 30px rgba(0,0,0,.15)', filter: 'drop-shadow(0 14px 16px rgba(60,40,20,.25))', transform: `translate(${fx + b.x}px, ${(1 - e) * -500 + b.y + Math.sin(sm(f) / 9 + i) * 18}px) rotate(${sh.r + spin + (1 - e) * 90}deg)` }}>
            <SheetArt k={sh.k} />
          </div>
        );
      })}
    </>
  )}</Show>;
}

// ---------- ٤: ومافي أحد يساعدك — محادثة بدون رد ----------
function SAlone({ f }) {
  return <Show id="alone" f={f}>{(l, s) => {
    const card = enter(l, 0);
    const m1 = enter(l, 6), m2 = enter(l, 14);
    const typing = l > 22 && l < 44;
    const gone = l >= 44;
    const b = boil(f, 'c', 2);
    return (
      <>
        <Words p={s.ph[0]} f={f} top={300} size={92} />
        <div style={{ position: 'absolute', left: 120, top: 640, width: 840, height: 860, borderRadius: 50, background: CARD, boxShadow: '0 30px 60px rgba(60,40,20,.18)', transform: `translate(${b.x}px, ${(1 - card) * 1200 + b.y}px) rotate(${(1 - card) * 10 - 1.5}deg)`, direction: 'rtl', overflow: 'hidden' }}>
          <div style={{ height: 120, background: '#e9dfcf', display: 'flex', alignItems: 'center', gap: 22, padding: '0 40px' }}>
            <div style={{ width: 70, height: 70, borderRadius: '50%', background: '#cbbfae' }} />
            <div style={{ font: `800 36px ${FONT}`, color: INK }}>المصمّم</div>
            <div style={{ font: `700 26px ${FONT}`, color: '#998', marginRight: 'auto' }}>{gone ? 'آخر ظهور: من أسبوع' : 'متصل'}</div>
          </div>
          {[['عندي فكرة لمحلّي، تقدر تساعدني؟', m1], ['متى تقدر ترد؟ 🙏', m2]].map(([t, e], i) => (
            <div key={i} style={{ margin: '34px 40px 0', marginLeft: 'auto', width: 'fit-content', maxWidth: 620, padding: '22px 30px', borderRadius: '30px 30px 8px 30px', background: '#d9ecd6', font: `700 36px/1.5 ${FONT}`, color: INK, transform: `scale(${e})`, transformOrigin: 'right bottom', opacity: e }}>
              {t}<span style={{ font: `700 24px ${FONT}`, color: '#8a9', marginRight: 14 }}>✓✓</span>
            </div>
          ))}
          <div style={{ margin: '40px 40px 0', width: 150, height: 74, borderRadius: 37, background: '#ece6dc', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: typing ? 1 : 0 }}>
            {[0, 1, 2].map((k) => <div key={k} style={{ width: 16, height: 16, borderRadius: '50%', background: '#a89f92', transform: `translateY(${Math.sin(sm(f) / 3 + k) * 6}px)` }} />)}
          </div>
          {gone && <div style={{ position: 'absolute', bottom: 70, width: '100%', textAlign: 'center', font: `800 40px ${FONT}`, color: '#b5ab9c', opacity: interpolate(l, [44, 52], [0, 1], clamp) }}>... ولا رد</div>}
        </div>
      </>
    );
  }}</Show>;
}

// ---------- ٥: خلاص لا تشيل هم — الخربشة تنفك لخط مستقيم ----------
function SCalm({ f }) {
  return <Show id="calm" f={f}>{(l, s) => {
    const k = interpolate(sm(l), [4, 26], [0, 1], { ...clamp, easing: inOut });
    const pts = 40;
    let d = '';
    for (let i = 0; i <= pts; i++) {
      const t = i / pts;
      const x0 = 140 + t * 800, yk = 560 + Math.sin(t * 19) * 170 * Math.cos(t * 7), xk = x0 + Math.sin(t * 23) * 160;
      const x = xk + (x0 - xk) * k, y = yk + (560 - yk) * k;
      d += (i ? ' L ' : 'M ') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    const smile = interpolate(l, [26, 36], [0, 1], { ...clamp, easing: outC });
    return (
      <>
        <Words p={s.ph[0]} f={f} top={330} size={104} />
        <svg width="1080" height="1100" style={{ position: 'absolute', top: 520 }}>
          <path d={d} fill="none" stroke={k > 0.95 ? RED : INK} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="140" cy="560" r="22" fill={RED} />
          <circle cx="940" cy="560" r={22 * smile} fill={SAGE} />
          <path d="M900 640 l30 30 l60 -70" fill="none" stroke={SAGE} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - smile} />
        </svg>
      </>
    );
  }}</Show>;
}

// ---------- ٦: علينا الفكرة والتصميم والطباعة — ثلاث كروت ----------
function Icon({ k }) {
  if (k === 0) return <svg width="150" height="150" viewBox="0 0 100 100"><circle cx="50" cy="42" r="26" fill={MUST} /><rect x="38" y="66" width="24" height="16" rx="4" fill={INK} /><path d="M50 8v-6M80 20l5-5M20 20l-5-5M88 46h6M6 46h6" stroke={INK} strokeWidth="5" strokeLinecap="round" /></svg>;
  if (k === 1) return <svg width="150" height="150" viewBox="0 0 100 100"><rect x="14" y="16" width="72" height="68" rx="8" fill="#fff" stroke={INK} strokeWidth="5" /><circle cx="36" cy="40" r="10" fill={SKY} /><path d="M24 74 L44 54 L58 66 L66 58 L78 74Z" fill={SAGE} /><path d="M70 6 L92 28 L60 60 L46 62 L48 48Z" fill={RED} stroke={INK} strokeWidth="4" strokeLinejoin="round" /></svg>;
  return <svg width="150" height="150" viewBox="0 0 100 100"><rect x="26" y="8" width="48" height="26" fill="#fff" stroke={INK} strokeWidth="5" /><rect x="8" y="32" width="84" height="38" rx="8" fill={INK} /><circle cx="78" cy="46" r="4" fill={MUST} /><rect x="26" y="58" width="48" height="36" fill="#fff" stroke={INK} strokeWidth="5" /><path d="M34 70h32M34 80h22" stroke={RED} strokeWidth="5" strokeLinecap="round" /></svg>;
}
function SSteps({ f }) {
  const s = SC.steps;
  if (f < s.from || f >= s.to + 2) return null;
  const labels = ['الفكرة', 'التصميم', 'الطباعة'];
  const cur = s.ph.find((p) => f >= p.from && f < p.to) || s.ph[2];
  return (
    <>
      <Words p={cur} f={f} top={300} size={110} />
      {s.ph.map((p, i) => {
        const l = f - p.from;
        const e = l < 0 ? 0 : enter(l, 0);
        const b = boil(f, 'st' + i, 2.5);
        const tick = interpolate(l, [6, 14], [0, 1], { ...clamp, easing: outC });
        const y = 640 + i * 330;
        return (
          <div key={i} style={{ position: 'absolute', left: 150, top: y, width: 780, height: 280, background: CARD, clipPath: torn(30 + i, 20, 2.5), filter: 'drop-shadow(0 16px 18px rgba(60,40,20,.2))', display: 'flex', alignItems: 'center', gap: 40, padding: '0 60px', direction: 'rtl', transform: `translate(${(1 - e) * (i % 2 ? -1200 : 1200) + b.x}px, ${b.y}px) rotate(${(i - 1) * 2}deg)` }}>
            <Icon k={i} />
            <div style={{ font: `800 80px ${FONT}`, color: INK }}>{labels[i]}</div>
            <svg width="90" height="90" viewBox="0 0 50 50" style={{ marginRight: 'auto' }}><circle cx="25" cy="25" r="22" fill={SAGE} opacity={tick} /><path d="M14 26 l7 7 l15 -16" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - tick} /></svg>
          </div>
        );
      })}
    </>
  );
}

// ---------- ٧: لين يوصلك جاهز — صندوق يطيح وختم ----------
function SDeliver({ f }) {
  return <Show id="deliver" f={f}>{(l, s) => {
    const drop = spring({ frame: sm(l), fps: SFPS, config: { damping: 9, stiffness: 120 } });
    const squash = interpolate(l, [10, 13, 20], [0, 1, 0], clamp);
    const st = spring({ frame: l - 22, fps: SFPS, config: { damping: 10, stiffness: 300 } });
    const b = boil(f, 'd', 2);
    return (
      <>
        <Words p={s.ph[0]} f={f} top={300} size={96} />
        <div style={{ position: 'absolute', left: 540 - 300, top: 1530, width: 600, height: 50, borderRadius: '50%', background: 'rgba(60,40,20,.18)', transform: `scale(${0.4 + drop * 0.6})` }} />
        <svg width="620" height="620" viewBox="0 0 200 200" style={{ position: 'absolute', left: 230, top: 930, transformOrigin: '50% 100%', transform: `translate(${b.x}px, ${(1 - drop) * -1300 + b.y}px) scale(${1 + squash * 0.1}, ${1 - squash * 0.12})` }}>
          <path d="M20 70 L100 40 L180 70 L180 160 L100 190 L20 160Z" fill="#d9a36a" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M20 70 L100 100 L180 70 M100 100 L100 190" fill="none" stroke={INK} strokeWidth="4" />
          <path d="M60 55 L140 85 L140 120" fill="none" stroke={RED} strokeWidth="12" />
          <path d="M100 40 C 80 10, 60 30, 100 42 C 140 30, 120 10, 100 40" fill={RED} stroke={INK} strokeWidth="3" />
        </svg>
        <div style={{ position: 'absolute', left: 600, top: 880, padding: '16px 34px', border: `8px solid ${RED}`, borderRadius: 18, color: RED, font: `800 76px ${FONT}`, transform: `rotate(-14deg) scale(${st > 0.01 ? 2.2 - st * 1.2 : 0})`, opacity: Math.min(1, st * 3) * 0.92, mixBlendMode: 'multiply' }}>جاهز ✓</div>
      </>
    );
  }}</Show>;
}

// ---------- ٨: الشعار على شريط ورق ----------
function SLogo({ f }) {
  return <Show id="logo" f={f}>{(l) => {
    const e = interpolate(sm(l), [0, 8], [0, 1], { ...clamp, easing: outC });
    const t = spring({ frame: l - 6, fps: SFPS, config: { damping: 12, stiffness: 160 } });
    return (
      <>
        <div style={{ position: 'absolute', left: -60, right: -60, top: 760, height: 360, background: '#8a1c2b', clipPath: torn(77, 30, 6), transform: `translateX(${(1 - e) * 1300}px) rotate(-4deg)`, filter: 'drop-shadow(0 20px 20px rgba(0,0,0,.25))' }} />
        <div style={{ position: 'absolute', top: 820, width: '100%', textAlign: 'center', font: `700 150px/1.4 "Reem Kufi"`, color: '#f6ecdc', transform: `rotate(-4deg) scale(${t})` }}>أجواء دعايتي</div>
        <div style={{ position: 'absolute', top: 1180, width: '100%', textAlign: 'center', font: `800 44px ${FONT}`, color: INK, opacity: interpolate(l, [14, 22], [0, 1], clamp) }}>تصميم · طباعة · تنفيذ</div>
      </>
    );
  }}</Show>;
}

// ---------- ٩: كلمنا واتساب ----------
function SCta({ f }) {
  return <Show id="cta" f={f}>{(l, s) => {
    const pill = spring({ frame: l - 8, fps: SFPS, config: { damping: 11, stiffness: 160 } });
    const num = '0507300162';
    const shown = Math.floor(interpolate(l, [14, 32], [0, num.length], clamp));
    const b = boil(f, 'p', 1.5);
    return (
      <>
        <Words p={{ ...s.ph[0], to: 1e9 }} f={f} top={420} size={104} />
        <div style={{ position: 'absolute', left: 130, top: 820, width: 820, height: 200, borderRadius: 100, background: '#25a35a', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, transform: `translate(${b.x}px, ${b.y}px) scale(${pill * (l > 40 ? 1 + Math.max(0, Math.sin((l - 40) / 5)) * 0.04 : 1)}) rotate(-1.5deg)`, boxShadow: '0 24px 40px rgba(20,80,40,.3)' }}>
          <svg width="90" height="90" viewBox="0 0 24 24"><path d="M5 19.5l1-3.2A7.3 7.3 0 1 1 9 19z" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" /><path d="M9.3 8.4c.2 2.2 2.1 4.2 4.4 4.7l1-1 1.5.8-.4 1.4c-3.6.3-7.2-3.2-7.2-6.8l1.4-.4.8 1.5z" fill="#fff" /></svg>
          <div style={{ font: `800 92px ${FONT}`, color: '#fff', direction: 'ltr', minWidth: 540, letterSpacing: 2 }}>{num.slice(0, shown)}</div>
        </div>
        <div style={{ position: 'absolute', top: 1080, width: '100%', textAlign: 'center', font: `800 54px ${FONT}`, color: '#8a1c2b', direction: 'ltr', opacity: interpolate(l, [30, 40], [0, 1], clamp) }}>@agwa_dayatee</div>
        <div style={{ position: 'absolute', top: 1160, width: '100%', textAlign: 'center', font: `700 36px ${FONT}`, color: '#6d6358', direction: 'rtl', opacity: interpolate(l, [34, 44], [0, 1], clamp) }}>تيك توك · انستقرام</div>
      </>
    );
  }}</Show>;
}

// ---------- خلفية ورق ----------
function Paper() {
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity: 0.55, mixBlendMode: 'multiply' }}>
        <filter id="pp"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed="4" /><feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.47  0 0 0 0 0.38  0 0 0 0.35 0" /></filter>
        <rect width="1080" height="1920" filter="url(#pp)" />
      </svg>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(120,90,60,.18))' }} />
    </AbsoluteFill>
  );
}

// انتقال: ورقة تمسح الشاشة بين المشاهد
const WIPES = ['lost', 'calm', 'steps', 'logo', 'cta'].map((k) => SC[k].from);
function Wipe({ f }) {
  const at = WIPES.find((a) => f >= a - 7 && f < a + 7);
  if (at === undefined) return null;
  const q = interpolate(f, [at - 7, at + 7], [0, 1], { ...clamp, easing: inOut });
  return <div style={{ position: 'absolute', top: -200, bottom: -200, width: 1500, left: interpolate(q, [0, 1], [1200, -1700]), background: '#e6d9c4', clipPath: torn(at, 30, 3).replace('polygon', 'polygon'), transform: 'rotate(8deg)', filter: 'drop-shadow(-20px 0 30px rgba(60,40,20,.2))' }} />;
}

export const Story = ({ voice }) => {
  useFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Paper />
      <SQ f={f} /><SStart f={f} /><SLost f={f} /><SAlone f={f} /><SCalm f={f} /><SSteps f={f} /><SDeliver f={f} /><SLogo f={f} /><SCta f={f} />
      <Wipe f={f} />
      <Audio src={staticFile('story-sfx.wav')} volume={voice ? 0.6 : 0.95} />
      {voice && <Sequence from={F(0)}><Audio src={staticFile('story-voice.mp3')} /></Sequence>}
    </AbsoluteFill>
  );
};
