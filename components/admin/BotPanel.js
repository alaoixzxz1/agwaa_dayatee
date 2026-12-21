'use client';
import { useEffect, useState } from 'react';
import { api, useAction } from './ui';

const FIELDS = [
  ['bot_name', 'اسم البوت (يعرّف نفسه به)', 'input'],
  ['bot_hours', 'أوقات الدوام', 'input'],
  ['bot_delivery', 'الاستلام والتوصيل', 'textarea'],
  ['bot_instructions', 'تعليمات إضافية للبوت (عروض، أسعار تقريبية، أشياء لا يقولها…)', 'textarea'],
  ['store_title', 'عنوان صفحة المتجر', 'input'],
  ['store_subtitle', 'وصف صفحة المتجر', 'textarea'],
];

export default function BotPanel() {
  const [s, setS] = useState(null);
  const [st, setSt] = useState(null);
  const [run, busy] = useAction();
  useEffect(() => {
    api('/api/admin/settings').then(setS).catch(() => {});
    api('/api/admin/whatsapp').then((r) => setSt({ configured: r.configured, ai: r.ai })).catch(() => {});
  }, []);
  if (!s) return <div className="panel">جارٍ التحميل…</div>;
  const save = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    body.bot_enabled = e.currentTarget.bot_enabled.checked ? '1' : '0';
    const r = await run(() => api('/api/admin/settings', { method: 'PATCH', body }), 'تم حفظ إعدادات البوت');
    if (r) setS(r);
  };
  return (
    <form className="panel form" onSubmit={save}>
      <h2>البوت والمتجر</h2>
      {st && (
        <div className="order-facts" style={{ marginBottom: 14 }}>
          <span>ربط واتساب: <b>{st.configured ? 'مفعّل' : 'غير مفعّل'}</b></span>
          <span>الذكاء الاصطناعي: <b>{st.ai ? 'مفعّل' : 'غير مفعّل'}</b></span>
        </div>
      )}
      <label className="check"><input type="checkbox" name="bot_enabled" defaultChecked={s.bot_enabled === '1'} /> تشغيل الرد الآلي على رسائل واتساب</label>
      <p className="hint">البوت يرد من بيانات المتجر فقط: يعرّف بالمنتجات، يسأل عن التفاصيل (الكمية، المقاس، الشعار…)، يسجل الطلب، ثم يحوّله لك لتأكيد السعر والدفع. ما يعطي أسعار نهائية ولا يأكد مواعيد من عنده.</p>
      {FIELDS.map(([k, l, t]) => (
        <div className="field" key={k}>
          <label>{l}</label>
          {t === 'input' ? <input name={k} defaultValue={s[k]} maxLength={600} /> : <textarea name={k} defaultValue={s[k]} maxLength={6000} />}
        </div>
      ))}
      <div><button className="abtn primary" disabled={busy}>حفظ</button></div>
    </form>
  );
}
