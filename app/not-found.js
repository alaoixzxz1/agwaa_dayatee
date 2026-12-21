import Link from 'next/link';
export default function NotFound() {
  return (
    <main className="notfound">
      <div>
        <h1>ما لقينا الصفحة</h1>
        <p>يمكن الرابط تغيّر أو فيه خطأ بسيط.</p>
        <Link href="/" className="btn">ارجع للرئيسية</Link>
      </div>
    </main>
  );
}
