'use client';
import { useState } from 'react';

export default function LoginForm() {
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr('');
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
    if (r.ok) { location.href = '/admin'; return; }
    setErr((await r.json().catch(() => ({}))).error || 'تعذر تسجيل الدخول'); setBusy(false);
  }
  return (
    <form className="form" onSubmit={submit}>
      <div className="field"><label htmlFor="u">اسم المستخدم</label><input id="u" name="username" autoComplete="username" dir="ltr" required /></div>
      <div className="field"><label htmlFor="p">كلمة المرور</label><input id="p" name="password" type="password" autoComplete="current-password" dir="ltr" required /></div>
      {err && <div className="form-note err">{err}</div>}
      <button className="btn" disabled={busy}>{busy ? 'جارٍ الدخول…' : 'دخول'}</button>
    </form>
  );
}
