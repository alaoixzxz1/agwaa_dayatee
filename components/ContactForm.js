'use client';
import { waLink } from '@/lib/links';

/** نموذج بسيط يجهّز رسالة واتساب ويفتحها. ما يُرسل شيء للسيرفر ولا يُخزَّن. */
export default function ContactForm({ services, defaultService = '', whatsapp }) {
  function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const clip = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n);
    const lines = ['السلام عليكم،'];
    if (clip(f.name, 60)) lines.push(`معك ${clip(f.name, 60)}`);
    if (clip(f.service, 60)) lines.push(`أبي أستفسر عن: ${clip(f.service, 60)}`);
    if (clip(f.message, 1000)) lines.push('', clip(f.message, 1000));
    window.open(waLink(whatsapp, lines.join('\n')), '_blank', 'noopener');
  }
  return (
    <form className="form" onSubmit={submit} id="form">
      <div className="row">
        <div className="field"><label htmlFor="cf-name">اسمك</label><input id="cf-name" name="name" autoComplete="name" maxLength={60} /></div>
        <div className="field"><label htmlFor="cf-service">وش تحتاج؟</label>
          <select id="cf-service" name="service" defaultValue={defaultService}>
            <option value="">اختر</option>
            {services.map((s) => <option key={s.id} value={s.title}>{s.title}</option>)}
            <option value="شي ثاني">شي ثاني</option>
          </select>
        </div>
      </div>
      <div className="field"><label htmlFor="cf-msg">احكِ لنا عن فكرتك</label><textarea id="cf-msg" name="message" required maxLength={1000} placeholder="الكمية، المقاس، ومتى تحتاجه تقريباً..." /></div>
      <div><button className="btn">أرسلها لنا على واتساب</button></div>
      <p className="form-note">تنفتح لك محادثة واتساب والرسالة جاهزة، تقدر تعدّل عليها قبل الإرسال.</p>
    </form>
  );
}
