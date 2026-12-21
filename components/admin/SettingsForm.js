'use client';
import { useEffect, useState } from 'react';
import { api, useAction } from './ui';

/** نموذج عام لتعديل مجموعة من الإعدادات النصية */
export default function SettingsForm({ title, fields, hint }) {
  const [s, setS] = useState(null);
  const [run, busy] = useAction();
  useEffect(() => { api('/api/admin/settings').then(setS).catch(() => {}); }, []);
  if (!s) return <div className="panel">جارٍ التحميل…</div>;
  async function save(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const r = await run(() => api('/api/admin/settings', { method: 'PATCH', body }));
    if (r) setS(r);
  }
  return (
    <form className="panel form" onSubmit={save}>
      <h2>{title}</h2>
      {hint && <p className="hint">{hint}</p>}
      {fields.map(([k, label, type, extra]) => (
        <div className="field" key={k}>
          <label htmlFor={k}>{label}</label>
          {type === 'area' ? <textarea id={k} name={k} defaultValue={s[k]} /> : <input id={k} name={k} defaultValue={s[k]} dir={extra?.ltr ? 'ltr' : undefined} placeholder={extra?.placeholder} />}
          {extra?.help && <span className="hint">{extra.help}</span>}
        </div>
      ))}
      <div><button className="abtn primary" disabled={busy}>حفظ التغييرات</button></div>
    </form>
  );
}
