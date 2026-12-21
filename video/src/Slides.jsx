import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import '@fontsource/ibm-plex-sans-arabic/latin-500.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/aref-ruqaa/arabic-700.css';
import { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, Easing } from 'remotion';
import T from './slides-timing.json';

/*
 * مقطع الشرائح — نفس تصاميم العميل (بيج + عنابي) لكن متحرّكة:
 * حروف تنرسم، صور تنكشف، مسار خطوات ينرسم، تصويت بضغطة، قلب يتعبّى، وزر اتصال ينسحب.
 */
export const SLFPS = 30;
export const SLIDES_TOTAL = Math.round(T.end * SLFPS);
const BG = '#f3ebe1', BUR = '#5c0f1b', TXT = '#2a1e1c', CREAM = '#f3ebe1';
const AR = '"IBM Plex Sans Arabic", sans-serif', LAT = '"Cormorant Garamond", serif', RUQ = '"Aref Ruqaa", serif';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const outE = Easing.out(Easing.cubic), io = Easing.bezier(0.65, 0, 0.35, 1), outX = Easing.out(Easing.exp);
const F = (t) => Math.round((t + T.voiceOffset) * SLFPS);
const S = T.slides.map((s, i) => ({ ...s, from: i === 0 ? 0 : F(s.t), to: i + 1 < T.slides.length ? F(T.slides[i + 1].t) : SLIDES_TOTAL }));
const CALL = S.find((x) => x.id === 'call');
const TR = 10; // طول الانتقال (سريع)

function useFonts() {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['500 60px "IBM Plex Sans Arabic"', '600 60px "IBM Plex Sans Arabic"', '400 60px "IBM Plex Sans Arabic"', '600 60px "Cormorant Garamond"', '700 60px "Aref Ruqaa"'].map((x) => document.fonts.load(x, 'سؤال D&A 01')))
      .then(() => document.fonts.ready).then(() => continueRender(h));
  }, [h]);
}

const p = (l, a, b, e = outE) => interpolate(l, [a, b], [0, 1], { ...clamp, easing: e });
// نص يطلع من قناع
function Rise({ l, at = 0, dur = 16, children, style, dist = 110 }) {
  const e = p(l, at, at + dur, outX);
  return (
    <div style={{ position: 'absolute', overflow: 'hidden', paddingBottom: 14, ...style }}>
      <div style={{ transform: `translateY(${(1 - e) * dist}%)`, opacity: Math.min(1, e * 1.6) }}>{children}</div>
    </div>
  );
}
const txt = (size, w = 500, color = BUR, extra = {}) => ({ font: `${w} ${size}px/1.35 ${AR}`, color, direction: 'rtl', whiteSpace: 'nowrap', ...extra });

// ---------- ١: D & A ----------
function SDA({ l }) {
  const dD = p(l, 0, 34, io), fD = p(l, 22, 40);
  const amp = spring({ frame: l - 14, fps: SLFPS, config: { damping: 14, stiffness: 120 } });
  const aA = spring({ frame: l - 22, fps: SLFPS, config: { damping: 15, stiffness: 110 } });
  const L = (t, x, y, size, dash, d, f) => <text x={x} y={y} style={{ font: `600 ${size}px ${LAT}` }} fill={BUR} fillOpacity={f} stroke={BUR} strokeWidth="3" strokeDasharray={dash} strokeDashoffset={dash * (1 - d)}>{t}</text>;
  return (
    <>
      <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
        {L('D', -60, 1040, 1280, 5200, dD, fD)}
        <g style={{ transform: `translate(${(1 - amp) * -120}px, ${(1 - amp) * 160}px)`, opacity: amp }}>{L('&', 300, 1380, 560, 2400, 1, 1)}</g>
        <g style={{ transform: `translateY(${(1 - aA) * 700}px)` }}>{L('A', 560, 2080, 1080, 4000, 1, 1)}</g>
      </svg>
      <Rise l={l} at={8} style={{ top: 110, right: 270 }}><div style={txt(52, 500)}>الدعاية والمطبوعات</div></Rise>
      <Rise l={l} at={30} style={{ top: 1515, right: 465 }}><div style={txt(40, 400)}>اسألنا عن مطبوعاتك الإعلانية!</div></Rise>
    </>
  );
}

// ---------- ٢: المطبوعات الإعلانية ----------
function SIdn({ l }) {
  const rev = p(l, 10, 34, io);
  const items = ['كتالوجات', 'بروشورات', 'هويات ورقية', 'تغليف', 'لوحات'];
  const pill = p(l, 48, 62, io);
  return (
    <>
      <Rise l={l} at={0} style={{ top: 70, width: '100%', textAlign: 'center' }}><div style={txt(104, 500)}>المطبوعات الإعلانية</div></Rise>
      <Rise l={l} at={6} style={{ top: 210, width: '100%', textAlign: 'center' }}><div style={txt(96, 500)}>هوية علامتك التجارية</div></Rise>
      <div style={{ position: 'absolute', left: 147, top: 663, width: 786, height: 798, overflow: 'hidden', clipPath: `inset(${(1 - rev) * 100}% 0 0 0)` }}>
        <Img src={staticFile('slides/stationery.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.18 - rev * 0.12 + l * 0.0006})` }} />
      </div>
      <div style={{ position: 'absolute', top: 1525, width: '100%', display: 'flex', justifyContent: 'center', direction: 'rtl', gap: 14 }}>
        {items.map((it, i) => { const e = p(l, 28 + i * 4, 40 + i * 4); return <span key={i} style={{ ...txt(44, 400, TXT), opacity: e, transform: `translateY(${(1 - e) * 24}px)`, display: 'inline-block' }}>{it}{i < items.length - 1 ? '  |' : ''}</span>; })}
      </div>
      <div style={{ position: 'absolute', left: 327, top: 1760, width: 426, height: 92, borderRadius: 46, border: `2px solid ${BUR}`, clipPath: `inset(0 ${(1 - pill) * 100}% 0 0)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={txt(27, 500, TXT)}>احجز مطبوعاتك الآن | الرابط في البايو</div>
      </div>
    </>
  );
}

// ---------- ٣: سؤال ----------
function SQ({ l }) {
  const ring = p(l, 0, 30, io), tail = p(l, 16, 40, io);
  const lines = ['الورق المناسب يرفع قيمة علامتك التجارية.', 'نساعدك في اختيار الخامات، الأوزان،', 'وتقنيات الختم الفاخرة التي تترك انطباعاً', 'لا يُنسى. جودة تلامسها الحواس.'];
  const q = spring({ frame: l - 10, fps: SLFPS, config: { damping: 12, stiffness: 130 } });
  return (
    <>
      <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
        <ellipse cx="540" cy="330" rx="535" ry="500" fill="none" stroke={BUR} strokeWidth="130" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - ring} transform="rotate(100 540 330)" />
        <path d="M -60 1010 C 160 860, 340 800, 560 880 S 900 1110, 1160 950" fill="none" stroke={BUR} strokeWidth="105" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - tail} />
        <path d="M 330 770 C 180 790, 80 860, 10 935" fill="none" stroke={BUR} strokeWidth="38" strokeLinecap="round" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - tail} />
      </svg>
      <div style={{ position: 'absolute', top: 175, width: '100%', textAlign: 'center', font: `700 170px/1.3 ${RUQ}`, color: BUR, transform: `scale(${q})`, opacity: Math.min(1, q * 2) }}>سؤال</div>
      <Rise l={l} at={20} style={{ top: 455, width: '100%', textAlign: 'center' }}><div style={txt(48, 500)}>كيف تختار خامات مطبوعاتك؟</div></Rise>
      {lines.map((t, i) => <Rise key={i} l={l} at={34 + i * 6} style={{ top: 1265 + i * 66, right: 170 }}><div style={txt(43, 400, TXT)}>{t}</div></Rise>)}
    </>
  );
}

// ---------- ٤: صناعة المطبوعات ----------
function SCraft({ l }) {
  const card = spring({ frame: l - 6, fps: SLFPS, config: { damping: 16, stiffness: 90 } });
  const ph = p(l, 16, 36, io), arrow = p(l, 30, 42, io);
  return (
    <>
      <Rise l={l} at={0} style={{ top: 90, width: '100%', textAlign: 'center' }}><div style={txt(196, 500)}>صناعة</div></Rise>
      <Rise l={l} at={5} style={{ top: 310, width: '100%', textAlign: 'center' }}><div style={txt(196, 500)}>المطبوعات</div></Rise>
      <div style={{ position: 'absolute', left: 231, top: 722, width: 618, height: 1068, background: BUR, transform: `translateY(${(1 - card) * 1300}px)` }}>
        <div style={{ position: 'absolute', left: 49, top: 31, width: 520, height: 512, overflow: 'hidden', clipPath: `inset(0 0 0 ${(1 - ph) * 100}%)` }}>
          <Img src={staticFile('slides/catalog.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.15 - ph * 0.1})` }} />
        </div>
        <Rise l={l} at={26} style={{ top: 560, left: 80 }}><div style={{ font: `500 240px/1 ${LAT}`, color: CREAM }}>01</div></Rise>
        <svg width="120" height="60" style={{ position: 'absolute', left: 405, top: 690 }}><path d="M5 30 H110 M85 6 L110 30 L85 54" fill="none" stroke={CREAM} strokeWidth="3" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - arrow} /></svg>
        <Rise l={l} at={34} style={{ top: 830, right: 160 }}><div style={txt(40, 400, CREAM)}>من الفكرة الإبداعية إلى</div></Rise>
        <Rise l={l} at={38} style={{ top: 888, right: 160 }}><div style={txt(40, 400, CREAM)}>المطبوع الفاخر</div></Rise>
        <Rise l={l} at={46} style={{ top: 975, right: 160 }}><div style={txt(40, 400, CREAM)}>إتقان وجودة في كل تفصيل</div></Rise>
      </div>
    </>
  );
}

// ---------- ٥: ٦ خطوات — المسار ينرسم والنقاط تطلع ----------
const PATH = 'M270 876 H860 A112 112 0 0 1 860 1100 H253 A114 114 0 0 0 253 1328 H682';
const NODES = [[270, 876, 0, 'تصميم الهوية'], [692, 876, 422, 'اختيار الخامات'], [842, 1100, 960, 'تدقيق الألوان'], [453, 1100, 1349, 'عينة تجريبية'], [295, 1328, 1949, 'الطباعة والقص'], [682, 1328, 2336, 'التغليف والتسليم']];
const NUM = ['١', '٢', '٣', '٤', '٥', '٦'];
function SSteps({ l }) {
  const draw = interpolate(l, [16, 70], [0, 2336], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <>
      <Rise l={l} at={0} style={{ top: 300, width: '100%', textAlign: 'center' }}><div style={txt(190, 500)}>٦ خطوات</div></Rise>
      <Rise l={l} at={6} style={{ top: 545, width: '100%', textAlign: 'center' }}><div style={txt(64, 500)}>لمطبوعات إعلانية مثالية</div></Rise>
      <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
        <path d={PATH} fill="none" stroke={BUR} strokeWidth="3" strokeDasharray="2336 3000" strokeDashoffset={2336 - draw} />
        {NODES.map(([x, y, at], i) => {
          const s = spring({ frame: l - 16 - Math.round((at / 2336) * 54), fps: SLFPS, config: { damping: 10, stiffness: 220 } });
          return <g key={i} transform={`translate(${x} ${y}) scale(${draw >= at - 1 ? s : 0})`}><circle r="23" fill={BUR} /><text y="10" textAnchor="middle" style={{ font: `500 28px ${AR}` }} fill={CREAM}>{NUM[i]}</text></g>;
        })}
      </svg>
      {NODES.map(([x, y, at, label], i) => {
        const e = p(l, 20 + (at / 2336) * 54, 30 + (at / 2336) * 54);
        return <div key={i} style={{ position: 'absolute', left: x - 200, width: 400, top: y + 34, textAlign: 'center', ...txt(38, 400, TXT), opacity: e, transform: `translateY(${(1 - e) * 20}px)` }}>{label}</div>;
      })}
    </>
  );
}

// ---------- ٦: تصويت ----------
function SPoll({ l }) {
  const card = spring({ frame: l - 12, fps: SLFPS, config: { damping: 15, stiffness: 110 } });
  const tag = spring({ frame: l, fps: SLFPS, config: { damping: 13, stiffness: 160 } });
  const TAP = 44;
  const tapD = l - TAP;
  const pick = p(l, TAP + 2, TAP + 12);
  const opt = (y, t, sel) => (
    <div style={{ position: 'absolute', left: 47, top: y, width: 556, height: 116, borderRadius: 58, background: sel ? `linear-gradient(90deg, #e8cf8e ${pick * 100}%, ${CREAM} ${pick * 100}%)` : CREAM, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, transform: `scale(${sel && tapD >= 0 && tapD < 6 ? 0.95 : 1})` }}>
      <div style={txt(39, 500, TXT)}>{t}</div>
      {sel && pick > 0.5 && <svg width="40" height="40" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill={BUR} /><path d="M7 12.5l3 3 7-7" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" /></svg>}
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 352, top: 153, width: 376, height: 78, borderRadius: 16, background: BUR, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${tag})` }}><div style={txt(38, 500, CREAM)}>تصويت</div></div>
      <Rise l={l} at={4} style={{ top: 490, width: '100%', textAlign: 'center' }}><div style={txt(170, 500)}>أيهما تفضل؟</div></Rise>
      <Rise l={l} at={10} style={{ top: 705, width: '100%', textAlign: 'center' }}><div style={txt(64, 500)}>لهوية مشروعك الإعلانية</div></Rise>
      <div style={{ position: 'absolute', left: 215, top: 1178, width: 650, height: 482, borderRadius: 52, background: BUR, transform: `translateY(${(1 - card) * 900}px)` }}>
        <div style={{ position: 'absolute', top: 58, width: '100%', textAlign: 'center', font: `500 40px ${AR}`, color: CREAM, letterSpacing: 1 }}>YOUR PREFERENCE</div>
        {opt(160, 'طباعة مطفية (Matte)', false)}
        {opt(310, 'لمسة ذهبية/لامعة (Gold Foil)', true)}
        {tapD > -6 && tapD < 20 && <div style={{ position: 'absolute', left: 280, top: 330, width: 80, height: 80, borderRadius: '50%', background: 'rgba(92,15,27,.25)', transform: `scale(${tapD < 0 ? 1.3 : 1 + tapD * 0.15})`, opacity: tapD < 0 ? p(tapD, -6, 0) : 1 - tapD / 20 }} />}
      </div>
      <Rise l={l} at={30} style={{ top: 1695, width: '100%', textAlign: 'center' }}><div style={txt(40, 500)}>شاركنا رأيك</div></Rise>
    </>
  );
}

// ---------- ٧: خدمات الطباعة ----------
function SServices({ l }) {
  const rows = ['كروت شخصية ومراسلات فاخرة', 'كتالوجات وبروشورات تسويقية', 'علب وتغليف منتجات متكامل', 'لوحات وبنرات إعلانية'];
  const ph = spring({ frame: l - 10, fps: SLFPS, config: { damping: 17, stiffness: 80 } });
  return (
    <>
      <Rise l={l} at={0} style={{ top: 125, width: '100%', textAlign: 'center' }}><div style={txt(150, 500)}>خدمات الطباعة</div></Rise>
      <Rise l={l} at={6} style={{ top: 280, width: '100%', textAlign: 'center' }}><div style={txt(64, 500)}>دليل المطبوعات التجارية</div></Rise>
      {rows.map((r, i) => {
        const at = 14 + i * 7;
        const e = p(l, at, at + 12), ln = p(l, at + 2, at + 16, io), ck = p(l, at + 6, at + 14);
        const y = 490 + i * 92;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', right: 283, top: y, ...txt(42, 400, TXT), opacity: e, transform: `translateX(${(1 - e) * -40}px)` }}>{r}</div>
            <svg width="54" height="54" viewBox="0 0 24 24" style={{ position: 'absolute', left: 258, top: y + 6 }}><circle cx="12" cy="12" r="10" fill="none" stroke={BUR} strokeWidth="1.4" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - ck} /><path d="M7.5 12.5l3 3 6-7" fill="none" stroke={BUR} strokeWidth="1.6" strokeLinecap="round" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - ck} /></svg>
            <div style={{ position: 'absolute', left: 259, top: y + 80, width: 563, height: 2, background: '#c9a3a9', transformOrigin: 'right', transform: `scaleX(${ln})` }} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 157, top: 996, width: 766, height: 924, overflow: 'hidden', transform: `translateY(${(1 - ph) * 1000}px)` }}>
        <Img src={staticFile('slides/cards.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.08 - l * 0.0008})` }} />
      </div>
    </>
  );
}

// ---------- ٨: تغليف جديد (بوست) ----------
function SPost({ l }) {
  const pill = spring({ frame: l, fps: SLFPS, config: { damping: 13, stiffness: 150 } });
  const card = spring({ frame: l - 6, fps: SLFPS, config: { damping: 15, stiffness: 100 } });
  const ph = p(l, 14, 30, io);
  const H = 40, heart = spring({ frame: l - H, fps: SLFPS, config: { damping: 8, stiffness: 240 } });
  const liked = l >= H;
  const save = l >= H + 10;
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 280, width: 800, height: 122, borderRadius: 30, background: BUR, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scaleX(${pill})` }}><div style={txt(46, 500, CREAM)}>تغليف جديد</div></div>
      <div style={{ position: 'absolute', left: 140, top: 468, width: 800, height: 1150, borderRadius: 46, background: BUR, overflow: 'hidden', boxShadow: '0 30px 50px -20px rgba(60,10,20,.45)', transform: `translateY(${(1 - card) * 1300}px) rotate(${(1 - card) * 6}deg)` }}>
        <div style={{ position: 'absolute', top: 38, left: 55, font: `500 42px ${AR}`, color: CREAM }}>@agwa_dayatee</div>
        <div style={{ position: 'absolute', top: 130, left: 0, width: 800, height: 756, overflow: 'hidden', clipPath: `inset(0 ${(1 - ph) * 100}% 0 0)` }}>
          <Img src={staticFile('slides/packaging.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.12 - ph * 0.08 + l * 0.0005})` }} />
        </div>
        <svg width="90" height="90" viewBox="0 0 24 24" style={{ position: 'absolute', left: 125, top: 920, transform: `scale(${liked ? 0.8 + heart * 0.2 + (heart < 1 ? (1 - heart) * 0.5 : 0) : 1})` }}><path d="M12 21s-7.5-4.6-10-9.3C.4 8.4 2.3 4.5 6 4.5c2.2 0 3.6 1.3 4.5 2.6.3.4.7.4 1 0 .9-1.3 2.3-2.6 4.5-2.6 3.7 0 5.6 3.9 4 7.2C19.5 16.4 12 21 12 21z" fill={liked ? '#ff3b5c' : CREAM} /></svg>
        {liked && l < H + 16 && [...Array(8)].map((_, k) => { const a = (k / 8) * Math.PI * 2, r = 40 + (l - H) * 5; return <div key={k} style={{ position: 'absolute', left: 170 + Math.cos(a) * r - 5, top: 965 + Math.sin(a) * r - 5, width: 10, height: 10, borderRadius: 5, background: '#ff8fa3', opacity: 1 - (l - H) / 16 }} />; })}
        <svg width="84" height="84" viewBox="0 0 24 24" style={{ position: 'absolute', left: 290, top: 922 }}><path d="M12 3a9 8 0 1 0 4.5 15l4.5 2-1.4-4A8 8 0 0 0 12 3z" fill={CREAM} /></svg>
        <svg width="84" height="84" viewBox="0 0 24 24" style={{ position: 'absolute', left: 440, top: 922 }}><path d="M2 4l20 0-11 18-1-9z M10 13 L22 4" fill={CREAM} stroke={BUR} strokeWidth="1" /></svg>
        <svg width="74" height="84" viewBox="0 0 20 24" style={{ position: 'absolute', left: 610, top: 922 }}><path d="M3 2h14v20l-7-5-7 5z" fill={save ? '#e8cf8e' : CREAM} /></svg>
        <Rise l={l} at={24} style={{ top: 1030, width: '100%', textAlign: 'center' }}><div style={txt(35, 500, CREAM)}>جودة الطباعة والتغليف | تفاصيل تصنع الفرق</div></Rise>
      </div>
    </>
  );
}

// ---------- ٩: طلبك جاهز — اسحب للاتصال ----------
function SCall({ l, s }) {
  const CA = s.caller_at ?? 72, RA = s.reply_at ?? 158;
  const bub = (at) => spring({ frame: l - at, fps: SLFPS, config: { damping: 13, stiffness: 170 } });
  const b1 = bub(CA), b2 = bub(RA);
  const sheet = spring({ frame: l - 14, fps: SLFPS, config: { damping: 16, stiffness: 100 } });
  const SW = 62; // لحظة السحب (الرد)
  const slide = interpolate(l, [SW - 12, SW], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const ring = l > 18 && l < SW - 12 ? Math.sin(l * 2.4) * 14 : 0;
  const shimmer = ((l * 14) % 900) - 200;
  const done = slide >= 1;
  return (
    <>
      <Rise l={l} at={0} style={{ top: 190, width: '100%', textAlign: 'center' }}><div style={txt(38, 500, TXT)}>الآن</div></Rise>
      <Rise l={l} at={4} style={{ top: 430, width: '100%', textAlign: 'center' }}><div style={txt(160, 500)}>طلبك جاهز</div></Rise>
      <Rise l={l} at={9} style={{ top: 620, width: '100%', textAlign: 'center' }}><div style={txt(160, 500)}>للاستلام</div></Rise>
      <Rise l={l} at={16} style={{ top: 800, width: '100%', textAlign: 'center' }}><div style={txt(48, 400)}>مطبوعاتك جاهزة للتسليم...</div></Rise>
      <div style={{ position: 'absolute', left: 70, top: 905, maxWidth: 760, padding: '22px 36px', borderRadius: '44px 44px 44px 10px', background: '#e4d7c6', opacity: Math.min(1, b1 * 2), transform: `translateY(${(1 - b1) * 40}px) scale(${0.85 + b1 * 0.15})`, transformOrigin: 'left bottom' }}>
        <div style={txt(42, 500, TXT)}>السلام عليكم، وش صار على الطلب؟</div>
      </div>
      <div style={{ position: 'absolute', right: 70, top: 1060, maxWidth: 820, padding: '22px 36px', borderRadius: '44px 44px 10px 44px', background: BUR, opacity: Math.min(1, b2 * 2), transform: `translateY(${(1 - b2) * 40}px) scale(${0.85 + b2 * 0.15})`, transformOrigin: 'right bottom' }}>
        <div style={txt(42, 500, CREAM)}>حياك الله، وعليكم السلام... طلبك جاهز ✓</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1245, bottom: -40, borderRadius: '120px 120px 0 0', background: BUR, transform: `translateY(${(1 - sheet) * 800}px)` }}>
        <div style={{ position: 'absolute', top: 50, left: 452, width: 176, height: 14, borderRadius: 7, background: CREAM }} />
        <div style={{ position: 'absolute', left: 157, top: 168, width: 770, height: 176, borderRadius: 88, background: `linear-gradient(90deg, rgba(243,235,225,${0.9 - slide * 0.6}) 0%, rgba(243,235,225,${0.55 - slide * 0.4}) 70%, rgba(243,235,225,.0) 100%)`, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 70, top: 22, font: `500 66px ${AR}`, color: BUR, opacity: 1 - slide, WebkitMaskImage: `linear-gradient(90deg, rgba(0,0,0,.55) ${shimmer}px, #000 ${shimmer + 120}px, rgba(0,0,0,.55) ${shimmer + 240}px)` }}>slide to answer</div>
          <div style={{ position: 'absolute', left: 100, top: 108, ...txt(32, 500, BUR), opacity: 1 - slide }}>اسحب للطلب والاستفسار</div>
          {done && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', font: `600 66px ${AR}`, color: CREAM, direction: 'ltr', opacity: p(l, SW + 2, SW + 10) }}>0507300162</div>}
        </div>
        <div style={{ position: 'absolute', left: 750 - slide * 590, top: 175, width: 162, height: 162, borderRadius: '50%', background: done ? '#25a35a' : CREAM, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${ring}deg)`, boxShadow: '0 10px 30px rgba(0,0,0,.25)' }}>
          <svg width="74" height="74" viewBox="0 0 24 24"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" fill={done ? '#fff' : BUR} /></svg>
        </div>
        <div style={{ position: 'absolute', top: 410, width: '100%', textAlign: 'center', font: `500 42px ${AR}`, color: CREAM, opacity: p(l, 24, 34) }}>@agwa_dayatee</div>
        {done && <div style={{ position: 'absolute', top: 480, width: '100%', textAlign: 'center', font: `500 34px ${AR}`, color: 'rgba(243,235,225,.75)', direction: 'ltr' }}>{`00:${String(Math.floor((l - SW) / 30)).padStart(2, '0')}`}</div>}
      </div>
    </>
  );
}

// ---------- جملة متحركة: الكلمات تنضرب على الشاشة وحدة وحدة ----------
const GOLD = '#b8893a';
function SKT({ l, s }) {
  if (s.style === 'lost') return <KLost l={l} s={s} />;
  if (s.style === 'foil') return <KFoil l={l} s={s} />;
  const n = s.words.length;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        {s.words.map((w, i) => {
          const at = s.wt ? s.wt[i] : 3 + i * 9;
          const k = spring({ frame: l - at, fps: SLFPS, config: { damping: 11, stiffness: 190, mass: 0.7 } });
          const e = p(l, at, at + 5);
          const hl = i === s.hl;
          const box = p(l, at + 3, at + 11, outX);
          const side = i % 2 ? 1 : -1;
          const big = hl ? 190 : 150;
          const shake = hl && l > at + 2 && l < at + 9 ? Math.sin(l * 9) * 6 : 0;
          return (
            <div key={i} style={{ position: 'relative', padding: '0 34px', opacity: e, filter: e < 1 ? `blur(${(1 - e) * 14}px)` : undefined,
              transform: `translate(${(1 - k) * side * 240 + shake}px, ${(1 - k) * 60}px) scale(${1.9 - k * 0.9}) rotate(${(1 - k) * side * -8}deg)` }}>
              {hl && <div style={{ position: 'absolute', inset: '14px 0 6px', background: s.gold ? GOLD : BUR, borderRadius: 18, transform: `scaleX(${box})`, transformOrigin: 'right' }} />}
              <div style={{ position: 'relative', ...txt(big, 600, BUR) }}>{w}</div>
              {hl && <div style={{ position: 'absolute', inset: 0, padding: '0 34px', ...txt(big, 600, CREAM), clipPath: `inset(0 0 0 ${(1 - box) * 100}%)` }}>{w}</div>}
            </div>
          );
        })}
        {(() => { const ue = (s.wt ? s.wt[n - 1] : 3 + (n - 1) * 9) + 9; const u = p(l, ue, ue + 12, io); return <svg width="520" height="40" style={{ marginTop: 10 }}><path d="M510 20 C 380 6, 160 34, 10 18" fill="none" stroke={s.gold ? GOLD : BUR} strokeWidth="7" strokeLinecap="round" strokeDasharray="560" strokeDashoffset={560 * (1 - u)} opacity={u > 0 ? 1 : 0} /></svg>; })()}
      </div>
    </>
  );
}

// محتار: الكلمات تايهة ومبعثرة ثم تنضبط في مكانها
function KLost({ l, s }) {
  const R = [[-260, -520, -18], [300, 120, 14], [-180, 560, -10]];
  const W = s.wt || [1, 6, 11]; const st = W[W.length - 1] + 8;
  const settle = spring({ frame: l - st, fps: SLFPS, config: { damping: 13, stiffness: 160 } });
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
      {s.words.map((w, i) => {
        const [x, y, r] = R[i % 3];
        const e = p(l, W[i], W[i] + 8);
        const free = 1 - settle;
        const wx = Math.sin(l / 7 + i * 2) * 50 * free, wy = Math.cos(l / 9 + i) * 40 * free;
        const hl = i === s.hl, box = p(l, st + 10, st + 18, outX);
        return (
          <div key={i} style={{ position: 'relative', padding: '0 34px', opacity: e, transform: `translate(${x * free + wx}px, ${y * free + wy}px) rotate(${(r + Math.sin(l / 6 + i) * 6) * free}deg) scale(${0.8 + e * 0.2 + (hl ? 0.15 * settle : 0)})` }}>
            {hl && <div style={{ position: 'absolute', inset: '14px 0 6px', background: BUR, borderRadius: 18, transform: `scaleX(${box})`, transformOrigin: 'right' }} />}
            <div style={{ position: 'relative', ...txt(hl ? 180 : 140, 600, hl && box > 0.5 ? CREAM : BUR) }}>{w}</div>
          </div>
        );
      })}
    </div>
  );
}

// مطفي ولا ذهبي: الأولى مطفية وهادية، و«ذهبية» تنكبس بختم ذهبي ويمر عليها لمعان
function KFoil({ l, s }) {
  const W = s.wt || [2, 11, 22];
  const a = p(l, W[0], W[0] + 12, io), b = p(l, W[2] + 8, W[2] + 20, outX);
  const press = spring({ frame: l - W[2], fps: SLFPS, config: { damping: 9, stiffness: 260, mass: 0.6 } });
  const shine = interpolate(l, [W[2] + 6, W[2] + 28], [-60, 160], clamp);
  const dim = p(l, W[2] + 4, W[2] + 18);
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <div style={{ ...txt(140, 500, '#8c7f76'), opacity: a * (1 - dim * 0.45), transform: `translateY(${(1 - a) * 30}px)` }}>{s.words[0]}</div>
      <Rise l={l} at={W[1]} style={{ position: 'relative' }}><div style={txt(130, 500)}>{s.words[1]}</div></Rise>
      <div style={{ opacity: l >= W[2] ? 1 : 0, transform: `scale(${1.35 - press * 0.35})`, filter: `drop-shadow(0 ${3 * press}px ${2 + 4 * press}px rgba(90,55,10,.35))` }}>
        <div style={{ ...txt(210, 700), color: 'transparent', WebkitBackgroundClip: 'text', backgroundClip: 'text', padding: '0 20px',
          backgroundImage: `linear-gradient(100deg, #8a6424 0%, #c99a45 ${shine - 40}%, #fff3cf ${shine}%, #c99a45 ${shine + 30}%, #8a6424 100%)` }}>{s.words[2]}</div>
      </div>
      <svg width="420" height="30" style={{ marginTop: 4, opacity: b }}><line x1="410" y1="15" x2={410 - 400 * p(l, W[2] + 12, W[2] + 24, io)} y2="15" stroke={GOLD} strokeWidth="5" strokeLinecap="round" /></svg>
    </div>
  );
}

const COMP = { kt: SKT, da: SDA, idn: SIdn, q: SQ, craft: SCraft, steps: SSteps, poll: SPoll, services: SServices, post: SPost, call: SCall };

// انتقال سريع (ويب): الشريحة الجديدة تنقذف من اليسار بسرعة مع ضبابية حركة وارتداد خفيف، والقديمة تندفع لليمين
const whipE = Easing.bezier(0.12, 0.9, 0.2, 1);
const inX = (l) => interpolate(l, [0, TR * 0.6, TR], [-1080, 14, 0], { ...clamp, easing: whipE });
const outX2 = (d) => interpolate(d, [0, TR * 0.7], [0, 1080], { ...clamp, easing: Easing.bezier(0.5, 0, 0.2, 1) });
function Stage({ s, i, f }) {
  const l = f - s.from;
  const C = COMP[s.kind || s.id];
  const first = i === 0, last = i === S.length - 1;
  const xi = first ? 0 : inX(l), vi = first ? 0 : Math.abs(inX(l + 0.5) - inX(l - 0.5));
  const d = f - s.to; const xo = last ? 0 : outX2(d), vo = last ? 0 : Math.abs(outX2(d + 0.5) - outX2(d - 0.5));
  const x = xi + xo, v = vi + vo;
  const blur = Math.min(18, v / 9);
  const op = last || d < 0 ? 1 : interpolate(d, [0, TR * 0.6], [1, 0.4], clamp);
  const skew = first ? 0 : interpolate(l, [0, TR * 0.6], [-6, 0], clamp);
  return (
    <AbsoluteFill style={{ background: BG, overflow: 'hidden', transform: `translateX(${x}px) skewX(${skew}deg) scale(${1 - (last ? 0 : interpolate(d, [0, TR * 0.6], [0, 0.08], clamp))})`, filter: blur > 0.3 || op < 1 ? `blur(${blur}px) brightness(${0.85 + op * 0.15})` : undefined, boxShadow: xi < -1 ? '40px 0 70px rgba(60,30,20,.3)' : undefined }}>
      <C l={l} s={s} />
    </AbsoluteFill>
  );
}

function Grain() {
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: 0.35, mixBlendMode: 'multiply' }}>
      <svg width="1080" height="1920"><filter id="sg"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.42  0 0 0 0 0.36  0 0 0 0.18 0" /></filter><rect width="1080" height="1920" filter="url(#sg)" /></svg>
    </AbsoluteFill>
  );
}

export const Slides = ({ voice }) => {
  useFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG }}>
      {S.map((s, i) => (f >= s.from && f < s.to + TR + 1 ? <Stage key={s.id} s={s} i={i} f={f} /> : null))}
      <Grain />
      <Audio src={staticFile('slides-sfx.wav')} volume={voice ? 0.55 : 0.9} />
      {voice && <Sequence from={F(0)}><Audio src={staticFile('slides-narr.wav')} /></Sequence>}
      {voice && <Sequence from={CALL.from + CALL.caller_at}><Audio src={staticFile('slides-caller.wav')} volume={0.38} /></Sequence>}
      {voice && <Sequence from={CALL.from + CALL.reply_at}><Audio src={staticFile('slides-reply.wav')} /></Sequence>}
    </AbsoluteFill>
  );
};
