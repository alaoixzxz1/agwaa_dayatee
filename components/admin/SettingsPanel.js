'use client';
import SettingsForm from './SettingsForm';
import { api, useAction } from './ui';

function Account() {
  const [run, busy] = useAction();
  async function save(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    if (body.next && body.next !== body.confirm) return run(async () => { throw new Error('تأكيد كلمة المرور غير مطابق'); });
    const r = await run(() => api('/api/admin/password', { method: 'POST', body }), 'تم تحديث بيانات الدخول');
    if (r) e.target.reset();
  }
  return (
    <form className="panel form" onSubmit={save}>
      <h2>بيانات الدخول</h2>
      <div className="grid2">
        <div className="field"><label>اسم المستخدم الجديد (اختياري)</label><input name="username" dir="ltr" autoComplete="username" /></div>
        <div className="field"><label>كلمة المرور الحالية</label><input name="current" type="password" dir="ltr" required autoComplete="current-password" /></div>
        <div className="field"><label>كلمة المرور الجديدة</label><input name="next" type="password" dir="ltr" autoComplete="new-password" minLength={12} /></div>
        <div className="field"><label>تأكيد كلمة المرور الجديدة</label><input name="confirm" type="password" dir="ltr" autoComplete="new-password" /></div>
      </div>
      <div><button className="abtn primary" disabled={busy}>تحديث</button></div>
    </form>
  );
}

export default function SettingsPanel() {
  return (
    <>
      <SettingsForm title="روابط التواصل" hint="تُستخدم في جميع أزرار الموقع." fields={[
        ['whatsapp', 'رقم واتساب', 'text', { ltr: true, placeholder: '0507300162', help: 'يمكن كتابته محلياً (05…) وسيُحوَّل تلقائياً للصيغة الدولية' }],
        ['instagram', 'حساب إنستغرام', 'text', { ltr: true }],
        ['tiktok', 'حساب تيك توك', 'text', { ltr: true }],
        ['maps_url', 'رابط الموقع على خرائط Google', 'text', { ltr: true, help: 'افتح موقع المحل في خرائط Google ← مشاركة ← نسخ الرابط' }],
        ['city', 'المدينة / العنوان'],
        ['email', 'البريد الإلكتروني (اختياري)', 'text', { ltr: true }],
      ]} />
      <Account />
    </>
  );
}
