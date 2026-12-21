import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import Dashboard from '@/components/admin/Dashboard';

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect('/admin/login');
  return <Dashboard name={session.name || 'Engineer Ali'} />;
}
