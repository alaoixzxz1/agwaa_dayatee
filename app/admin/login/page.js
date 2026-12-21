import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import LoginForm from '@/components/admin/LoginForm';
import { getSettings } from '@/lib/data';
import Logo from '@/components/Logo';

export default async function LoginPage() {
  if (await getSession()) redirect('/admin');
  const s = (await getSettings());
  return (
    <main className="login-wrap">
      <div className="login-card">
        <div style={{ height: 56, marginBottom: 22 }} className="brand"><Logo src={s.logo} /></div>
        <h1 style={{ fontSize: 24 }}>تسجيل الدخول</h1>
        <p className="hint" style={{ margin: '6px 0 22px' }}>لوحة تحكم موقع أجواء دعايتي</p>
        <LoginForm />
      </div>
    </main>
  );
}
