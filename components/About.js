import { FeatQuality, FeatRange, FeatDetail, FeatCreative, FeatPro } from './Icons';

const QUALITIES = [
  [FeatQuality, 'جودة التنفيذ', 'نختار الخامة المناسبة لكل شغل، وما نسلّم شي ما نرضاه لأنفسنا.'],
  [FeatRange, 'تنوع الخدمات', 'من كرت العمل إلى بوث المعرض، كل شي عندنا بدون ما تتنقل بين أكثر من محل.'],
  [FeatDetail, 'الاهتمام بالتفاصيل', 'اللون والمقاس والتشطيب نطابقها مع التصميم المعتمد بالضبط.'],
  [FeatCreative, 'حلول إبداعية', 'إذا ما عندك تصميم، نقترح عليك أفكار تناسب نشاطك وجمهورك.'],
  [FeatPro, 'تنفيذ احترافي', 'نلتزم بالموعد اللي نتفق عليه، ونبلغك أول بأول وين وصل طلبك.'],
];

export default function About({ settings }) {
  return (
    <section id="about" className="section paper" aria-labelledby="about-title">
      <div className="container about-grid">
        <div className="body">
          <h2 id="about-title">{settings.about_title}</h2>
          {String(settings.about_text || '').split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <ul className="qualities">
          {QUALITIES.map(([Ic, t, d]) => (
            <li key={t}><span className="ic"><Ic /></span><div><b>{t}</b><span>{d}</span></div></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
