'use client';
import { useState } from 'react';

export default function ContactForm({ services, defaultService = '' }) {
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true); setStatus(null);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'تعذر الإرسال');
      setStatus({ ok: true, msg: 'وصلتنا رسالتك، وبنتواصل معك قريب إن شاء الله.' });
      e.target.reset();
    } catch (err) { setStatus({ ok: false, msg: err.message }); }
    setBusy(false);
  }
  return (
    <form className="form" onSubmit={submit} id="form" noValidate>
      <div className="row">
        <div className="field"><label htmlFor="cf-name">الاسم</label><input id="cf-name" name="name" required autoComplete="name" /></div>
        <div className="field"><label htmlFor="cf-phone">رقم الجوال</label><input id="cf-phone" name="phone" type="tel" inputMode="tel" dir="ltr" placeholder="05XXXXXXXX" autoComplete="tel" style={{ textAlign: 'right' }} /></div>
      </div>
      <div className="row">
        <div className="field"><label htmlFor="cf-email">البريد الإلكتروني (اختياري)</label><input id="cf-email" name="email" type="email" dir="ltr" autoComplete="email" style={{ textAlign: 'right' }} /></div>
        <div className="field"><label htmlFor="cf-service">الخدمة المطلوبة</label>
          <select id="cf-service" name="service" defaultValue={defaultService}>
            <option value="">اختر الخدمة</option>
            {services.map((s) => <option key={s.id} value={s.title}>{s.title}</option>)}
            <option value="أخرى">أخرى</option>
          </select>
        </div>
      </div>
      <div className="field"><label htmlFor="cf-msg">فكرتك أو تفاصيل الطلب</label><textarea id="cf-msg" name="message" required placeholder="الكمية، المقاسات، الموعد المطلوب..." /></div>
      <div className="hp" aria-hidden><label>الموقع<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {status && <div className={`form-note ${status.ok ? 'ok' : 'err'}`} role="status">{status.msg}</div>}
      <div><button className="btn" disabled={busy}>{busy ? 'جارٍ الإرسال…' : 'أرسل فكرتك'}</button></div>
    </form>
  );
}
