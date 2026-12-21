const STEPS = [
  ['تكلّمنا', 'ترسل لنا فكرتك على واتساب أو من النموذج: وش تبي، كم الكمية، ومتى تحتاجه.'],
  ['نصمم ونعرض عليك', 'نجهز التصميم ونرسله لك تشوفه قبل الطباعة، ونعدّل لين يصير مثل ما تبي.'],
  ['ننفذ عندنا', 'نطبع ونصنّع بخامات نختارها بعناية، ونراجع كل قطعة قبل ما تطلع.'],
  ['نسلّمك أو نركّب', 'تستلم طلبك جاهز، ولو كان لوحة أو بوث نجي نركّبه لك في الموقع.'],
];

export default function Process() {
  return (
    <section className="section" aria-labelledby="process-title">
      <div className="container">
        <div className="section-title split">
          <h2 id="process-title">كيف نشتغل معك</h2>
          <p>ما يحتاج تكون مصمم أو تعرف مصطلحات الطباعة. قول لنا وش في بالك، والباقي علينا.</p>
        </div>
        <ol className="steps" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {STEPS.map(([t, d], i) => (
            <li className="step" key={t}>
              <span className="n" aria-hidden>{i + 1}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
