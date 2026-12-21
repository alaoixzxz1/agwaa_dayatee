import '@fontsource/reem-kufi/arabic-700.css';
import '@fontsource/reem-kufi/latin-700.css';
import '@fontsource/almarai/arabic-400.css';
import '@fontsource/almarai/arabic-700.css';
import '@fontsource/almarai/arabic-800.css';
import '@fontsource/almarai/latin-700.css';
import { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';

/*
 * فيديو أجواء دعايتي (عمودي 1080×1920، 20 ثانية)
 * نفس هوية الموقع: بيج دافي، عنابي، بني غامق، كلمات كبيرة تدخل كشرائط، وأعمال معلّقة على خيوط.
 * الصور كلها من شغلهم الحقيقي.
 */
const BG = '#f3eadc', INK = '#2a1b14', BURG = '#6e1626', DEEP = '#4a0e19', GOLD = '#b98b4e', CREAM = '#e4d4ba';
const DISPLAY = '"Reem Kufi", sans-serif', BODY = '"Almarai", sans-serif';
const ease = Easing.bezier(0.65, 0, 0.35, 1);

function useFonts() {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['700 100px "Reem Kufi"', '400 40px "Almarai"', '700 40px "Almarai"', '800 40px "Almarai"'].map((f) => document.fonts.load(f, 'أجواء')))
      .then(() => document.fonts.ready).then(() => continueRender(h));
  }, [h]);
}

// ---------- كلمة كبيرة تدخل وتطلع كشرائط رأسية ----------
function order(n, seed) {
  const a = [...Array(n).keys()];
  let s = seed;
  for (let i = n - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function GiantWord({ word, size, width, top, enter = 0, exit = 1e9, color = BURG, strips = 9, seed = 7, align = 'center' }) {
  const f = useCurrentFrame();
  const sw = width / strips, h = size * 1.7;
  const ord = order(strips, seed);
  return (
    <div style={{ position: 'absolute', top, left: (1080 - width) / 2, width, height: h }}>
      {ord.map((r, i) => {
        const din = enter + r * 2.4, dout = exit + r * 2.4;
        const pin = interpolate(f, [din, din + 11], [1.05, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
        const pout = interpolate(f, [dout, dout + 10], [0, -1.05], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
        const y = f < exit ? pin : pout;
        return (
          <div key={i} style={{ position: 'absolute', left: i * sw, width: sw + 0.6, top: 0, height: h, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: -i * sw, width, height: h, transform: `translateY(${y * 100}%)`, textAlign: align, font: `700 ${size}px/${h}px ${DISPLAY}`, color, whiteSpace: 'nowrap' }}>{word}</div>
          </div>
        );
      })}
    </div>
  );
}

// ---------- نص يطلع من تحت ----------
function Rise({ at, children, style, out = 1e9, dist = 40 }) {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 16], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const q = interpolate(f, [out, out + 10], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <div style={{ position: 'absolute', opacity: p * q, transform: `translateY(${(1 - p) * dist}px)`, ...style }}>{children}</div>;
}

// ---------- صورة معلّقة على خيط (مثل الموقع) ----------
function Print({ src, x, y, w, at, rot = 0, out = 1e9 }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 11, stiffness: 70, mass: 0.9 } });
  const lift = interpolate(f, [out, out + 18], [0, -2200], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) });
  const ty = (1 - s) * -1900 + lift;
  const sway = Math.sin((f - at) / 14) * 1.6 * Math.max(0, 1 - (f - at) / 90);
  const pad = w * 0.035;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, transform: `translateY(${ty}px) rotate(${rot + sway}deg)`, transformOrigin: '50% -2000px' }}>
      <div style={{ position: 'absolute', left: '50%', bottom: '100%', width: 4, height: 3000, marginLeft: -2, background: '#6b4f3f' }} />
      <div style={{ position: 'absolute', left: '50%', top: -10, width: w * 0.12, height: 26, marginLeft: -w * 0.06, background: '#3a2a20', borderRadius: 3, zIndex: 2 }} />
      <div style={{ background: '#fbf7f0', padding: pad, boxShadow: '0 30px 60px rgba(42,27,20,.28), 0 6px 14px rgba(42,27,20,.18)' }}>
        <Img src={staticFile(src)} style={{ display: 'block', width: '100%', aspectRatio: '1', objectFit: 'cover' }} />
      </div>
    </div>
  );
}

function Wordmark({ color = BURG, size = 54 }) {
  return <div style={{ font: `700 ${size}px ${DISPLAY}`, color }}>أجواء دعايتي</div>;
}

// ---------- المشاهد ----------
function S1({ L }) {
  // اسم المحل يتجمع من شرائط
  return (
    <AbsoluteFill style={{ background: BG, direction: 'rtl' }}>
      <GiantWord word="أجواء" size={330} width={1000} top={560} enter={6} exit={L - 16} seed={3} />
      <GiantWord word="دعايتي" size={330} width={1000} top={900} enter={14} exit={L - 12} seed={11} />
      <Rise at={40} out={L - 18} style={{ top: 1520, width: '100%', textAlign: 'center', font: `700 54px ${BODY}`, color: INK }}>مطبعة ودعاية</Rise>
    </AbsoluteFill>
  );
}

function S2({ L }) {
  // الأعمال تنزل معلّقة
  return (
    <AbsoluteFill style={{ background: BG, direction: 'rtl' }}>
      <Print src="cups-tumblers.webp" x={330} y={170} w={430} at={2} rot={-2} out={L - 20} />
      <Print src="shield-ribbon.webp" x={770} y={300} w={400} at={9} rot={2} out={L - 24} />
      <Print src="gifts-sorrah-set.webp" x={300} y={720} w={380} at={16} rot={1.5} out={L - 28} />
      <Print src="packaging-sevra.webp" x={740} y={820} w={440} at={23} rot={-1.5} out={L - 32} />
      <Rise at={42} out={L - 26} style={{ top: 1420, right: 80, left: 80, font: `800 96px/1.25 ${BODY}`, color: DEEP }}>فكرتك تبدأ هنا</Rise>
      <Rise at={52} out={L - 26} style={{ top: 1560, right: 80, left: 80, font: `400 46px/1.6 ${BODY}`, color: INK }}>نصمم ونطبع وننفذ كل شي يحمل اسم علامتك.</Rise>
    </AbsoluteFill>
  );
}

const CUPS = [['cup-burgundy.webp', 'عنابي'], ['cup-cream.webp', 'كريمي'], ['cup-olive.webp', 'زيتوني']];
function S3({ L }) {
  // كوب ياسمين يدخل ويلف ويتبدل لونه
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 4, fps, config: { damping: 14, stiffness: 60 } });
  const swaps = [0, Math.round(L * 0.36), Math.round(L * 0.64)];
  let idx = 0;
  swaps.forEach((at, i) => { if (f >= at + 6) idx = i; });
  // قلبة أفقية حول كل تبديل
  let flip = 1;
  swaps.slice(1).forEach((at) => { const d = f - at; if (d >= 0 && d < 12) flip = Math.abs(Math.cos((d / 12) * Math.PI)); });
  const outP = interpolate(f, [L - 14, L - 2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) });
  const bob = Math.sin(f / 16) * 10;
  return (
    <AbsoluteFill style={{ background: BG, direction: 'rtl' }}>
      <GiantWord word="من شغلنا" size={250} width={1040} top={1370} enter={10} exit={L - 16} seed={5} />
      <div style={{ position: 'absolute', left: 540 - 270, top: 240, width: 540, height: 1000, transform: `translateY(${(1 - s) * 1400 - outP * 1500 + bob}px) rotate(${(1 - s) * 30}deg)` }}>
        <div style={{ position: 'absolute', left: '8%', right: '8%', bottom: -10, height: 60, background: 'radial-gradient(closest-side, rgba(42,27,20,.3), transparent)' }} />
        <Img src={staticFile(CUPS[idx][0])} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'bottom', transform: `scaleX(${Math.max(0.04, flip)})`, filter: 'drop-shadow(0 30px 30px rgba(42,27,20,.22))' }} />
      </div>
      <div style={{ position: 'absolute', top: 1290, width: '100%', display: 'flex', justifyContent: 'center', gap: 30, opacity: interpolate(f, [20, 32, L - 18, L - 10], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
        {['#7a1f2b', '#e9dfcf', '#7d7330'].map((c, i) => (
          <div key={c} style={{ width: 54, height: 54, borderRadius: '50%', background: c, boxShadow: i === idx ? `0 0 0 6px ${BG}, 0 0 0 10px ${INK}` : 'inset 0 0 0 2px rgba(42,27,20,.25)' }} />
        ))}
      </div>
      <Rise at={14} out={L - 18} style={{ top: 110, width: '100%', textAlign: 'center', font: `800 64px ${BODY}`, color: DEEP }}>نطبع اسمك على كل شي</Rise>
    </AbsoluteFill>
  );
}

const CATS = [
  ['الدروع', 'shield-wood-gold.webp'],
  ['التغليف', 'packaging-hackathon.webp'],
  ['الهدايا', 'gifts-desk-flags.webp'],
  ['الأكواب', 'cups-alhilal-mug.webp'],
];
function S4({ L }) {
  const PER = Math.floor((L - 8) / CATS.length);
  // شريط الأقسام: صورة كبيرة وكلمة تتبدل
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG, direction: 'rtl' }}>
      {CATS.map(([name, src], i) => {
        const a = i * PER, b = a + PER;
        const pin = interpolate(f, [a, a + 14], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
        const pout = interpolate(f, [b, b + 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
        if (f < a - 1 || f > b + 16) return null;
        const last = i === CATS.length - 1;
        const zoom = interpolate(f, [a, b + 14], [1.12, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <div key={name}>
            <div style={{ position: 'absolute', left: 90, right: 90, top: 200, height: 1000, overflow: 'hidden', clipPath: `inset(${pin * 100}% 0 ${last ? 0 : pout * 100}% 0)`, boxShadow: '0 30px 70px rgba(42,27,20,.22)' }}>
              <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})` }} />
            </div>
            <GiantWord word={name} size={260} width={1000} top={1260} enter={a + 4} exit={last ? 1e9 : b} seed={i * 4 + 2} />
          </div>
        );
      })}
      <Rise at={4} style={{ top: 92, width: '100%', textAlign: 'center', font: `700 46px ${BODY}`, color: INK, letterSpacing: 0 }}>وعندنا ١١ خدمة تحت سقف واحد</Rise>
    </AbsoluteFill>
  );
}

function Row({ at, label, value }) {
  return (
    <Rise at={at} dist={30} style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '2px solid rgba(228,212,186,.28)', padding: '28px 0', width: 860 }}>
      <span style={{ font: `700 44px ${BODY}`, color: CREAM }}>{label}</span>
      <span style={{ font: `700 48px ${BODY}`, color: '#fff', direction: 'ltr' }}>{value}</span>
    </Rise>
  );
}
function S5({ L }) {
  // الختام العنابي
  const f = useCurrentFrame();
  const wipe = interpolate(f, [0, 14], [100, 0], { extrapolateRight: 'clamp', easing: ease });
  return (
    <AbsoluteFill style={{ background: BG, direction: 'rtl' }}>
      <AbsoluteFill style={{ background: BURG, clipPath: `inset(${wipe}% 0 0 0)` }}>
        <Rise at={12} style={{ top: 300, right: 110, left: 110, font: `800 118px/1.2 ${BODY}`, color: '#fff' }}>عندك فكرة؟</Rise>
        <Rise at={20} style={{ top: 450, right: 110, left: 110, font: `800 118px/1.2 ${BODY}`, color: CREAM }}>خلنا ننفذها.</Rise>
        <div style={{ position: 'absolute', top: 760, right: 110, display: 'flex', flexDirection: 'column' }}>
          <Row at={34} label="واتساب" value="0507300162" />
          <Row at={40} label="إنستغرام" value="@agwa_dayatee" />
          <Row at={46} label="تيك توك" value="@agwaa_dayatee" />
        </div>
        <GiantWord word="أجواء دعايتي" size={170} width={1000} top={1460} enter={52} color={CREAM} seed={9} strips={11} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// طول كل مشهد على قد جملته في التعليق الصوتي (ElevenLabs، صوت سعد) بالإطارات، 30 إطار بالثانية.
// الجمل تبدأ في الملف عند 0 / 3.16 / 8.72 / 12.2 / 17.88 ثانية، والصوت يبدأ عند الإطار 10.
export const SCENES = [99, 171, 102, 168, 165];
const VO_AT = 10;
const COMPS = [S1, S2, S3, S4, S5];
export const TOTAL = SCENES.reduce((a, b) => a + b, 0);

export const Promo = ({ voice = false }) => {
  useFonts();
  let t = 0;
  return (
    <AbsoluteFill style={{ background: BG }}>
      {voice && <Sequence from={VO_AT}><Audio src={staticFile('voiceover.mp3')} /></Sequence>}
      {COMPS.map((C, i) => {
        const from = t, L = SCENES[i];
        t += L;
        return (
          <Sequence key={i} from={Math.max(0, from - (i === 1 ? 4 : 0))} durationInFrames={L + (i === 1 ? 4 : 0)}>
            <C L={L} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
