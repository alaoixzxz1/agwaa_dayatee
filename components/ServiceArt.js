/**
 * مكان صورة مؤقت يظهر حتى ترفع صور الأعمال الحقيقية من لوحة التحكم.
 * رسم خطي بسيط لنوع المنتج مع وسم واضح — ليس صورة مولّدة.
 */
export const GLYPHS = {
  sign: <g><rect x="-70" y="-34" width="140" height="56" rx="6" /><path d="M-50 22v30M50 22v30M-46 -8h92M-30 6h60" /></g>,
  shield: <g><path d="M0 -60c22 14 40 16 50 16v34c0 30-22 52-50 64-28-12-50-34-50-64v-34c10 0 28-2 50-16Z" /><rect x="-40" y="58" width="80" height="12" rx="3" /><path d="M-18 6l12 12 26-26" /></g>,
  box: <g><path d="M-56 -14l56-26 56 26-56 26z" /><path d="M-56 -14v52l56 26 56-26v-52M0 12v52" /><path d="M-28 -27l56 26" /></g>,
  banner: <g><rect x="-36" y="-64" width="72" height="116" rx="3" /><path d="M-44 52h88M-20 -40h40M-24 -20h48M-16 0h32" /><path d="M-30 52l-10 18M30 52l10 18" /></g>,
  card: <g><rect x="-62" y="-34" width="112" height="66" rx="6" transform="rotate(-8)" /><rect x="-48" y="-22" width="112" height="66" rx="6" /><path d="M-34 -2h40M-34 12h60M-34 26h28" /></g>,
  cup: <g><path d="M-38 -44h76l-10 104h-56z" /><path d="M-42 -56h84v12h-84z" /><path d="M-30 0h60" /><circle cx="0" cy="20" r="12" /></g>,
  booth: <g><path d="M-80 50v-90h160v90" /><path d="M-80 -40l20-20h120l20 20" /><rect x="-30" y="10" width="60" height="40" /><path d="M-60 -20h120" /></g>,
  print: <g><rect x="-60" y="-14" width="120" height="50" rx="8" /><path d="M-40 -14v-40h80v40M-40 22h80v46h-80z" /><path d="M-28 38h56M-28 52h40" /><circle cx="42" cy="6" r="4" /></g>,
  gift: <g><rect x="-54" y="-14" width="108" height="76" rx="4" /><rect x="-62" y="-34" width="124" height="22" rx="4" /><path d="M0 -34v96M0 -34c-10-26-44-30-40-8M0 -34c10-26 44-30 40-8" /></g>,
  tshirt: <g><path d="M-24 -58c6 12 42 12 48 0l42 20-16 34-18-8v80h-64v-80l-18 8-16-34z" /><path d="M-18 -4h36M-14 10h28" /></g>,
  sticker: <g><path d="M-50 -50h70l30 30v70h-100z" /><path d="M20 -50v30h30" /><circle cx="-10" cy="4" r="20" /></g>,
};

export default function ServiceArt({ icon = 'print', label = 'صورة توضيحية', showBadge = true, style }) {
  return (
    <div className="ph" style={style} role="img" aria-label={`${label} — مكان صورة حقيقية`}>
      <svg viewBox="-100 -100 200 200" aria-hidden fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {GLYPHS[icon] || GLYPHS.print}
      </svg>
      {showBadge && <span className="ph-tag">صورة من أعمالكم</span>}
    </div>
  );
}
