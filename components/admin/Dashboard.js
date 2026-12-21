'use client';
import { useEffect, useState } from 'react';
import { ToastProvider, api } from './ui';
import Overview from './Overview';
import ServicesPanel from './ServicesPanel';
import PortfolioPanel from './PortfolioPanel';
import BannersPanel from './BannersPanel';
import ContentPanel from './ContentPanel';
import SectionsPanel from './SectionsPanel';
import BackgroundsPanel from './BackgroundsPanel';
import MessagesPanel from './MessagesPanel';
import SettingsPanel from './SettingsPanel';
import ProductsPanel from './ProductsPanel';
import OrdersPanel from './OrdersPanel';
import WhatsAppPanel from './WhatsAppPanel';
import BotPanel from './BotPanel';

const TABS = [
  ['overview', 'نظرة عامة والإحصائيات'],
  ['orders', 'الطلبات'],
  ['whatsapp', 'محادثات واتساب'],
  ['products', 'المنتجات والتصنيفات'],
  ['bot', 'البوت والمتجر'],
  ['services', 'الخدمات'],
  ['portfolio', 'معرض الأعمال'],
  ['banners', 'البانرات المتحركة'],
  ['content', 'محتوى الصفحة الرئيسية'],
  ['sections', 'ترتيب الأقسام'],
  ['backgrounds', 'الخلفيات والشعار'],
  ['messages', 'رسائل التواصل'],
  ['settings', 'الإعدادات والحساب'],
];

export default function Dashboard({ name }) {
  const [tab, setTab] = useState('overview');
  const [badges, setBadges] = useState({});
  const setBadge = (k, n) => setBadges((b) => ({ ...b, [k]: n }));
  const setUnread = (n) => setBadge('messages', n);
  useEffect(() => {
    const h = location.hash.slice(1); if (TABS.some(([k]) => k === h)) setTab(h);
    api('/api/admin/stats').then((s) => setBadges({ messages: s.unread, orders: s.newOrders, whatsapp: s.needsStaff })).catch(() => {});
  }, []);
  const go = (k) => { setTab(k); history.replaceState(null, '', '#' + k); window.scrollTo(0, 0); };
  const logout = async () => { await fetch('/api/admin/logout', { method: 'POST' }); location.href = '/admin/login'; };
  const P = { overview: Overview, services: ServicesPanel, portfolio: PortfolioPanel, banners: BannersPanel, content: ContentPanel, sections: SectionsPanel, backgrounds: BackgroundsPanel, messages: MessagesPanel, settings: SettingsPanel, products: ProductsPanel, orders: OrdersPanel, whatsapp: WhatsAppPanel, bot: BotPanel }[tab];
  return (
    <ToastProvider>
      <div className="adm">
        <aside className="adm-side">
          <div className="adm-brand wordmark"><b>أجواء دعايتي</b><small>DASHBOARD</small></div>
          {TABS.map(([k, l]) => (
            <button key={k} className={`adm-tab ${tab === k ? 'on' : ''}`} onClick={() => go(k)}>
              {l}{badges[k] > 0 && <span className="badge">{badges[k]}</span>}
            </button>
          ))}
          <div className="adm-foot">
            <a className="abtn" href="/" target="_blank">عرض الموقع ↗</a>
            <button className="abtn danger" onClick={logout}>تسجيل الخروج</button>
          </div>
        </aside>
        <main className="adm-main">
          <div className="adm-welcome">
            <div>
              <h1>Welcome <span>{name}</span></h1>
              <p className="hint">{TABS.find(([k]) => k === tab)[1]}</p>
            </div>
            <div style={{ display: 'flex', gap: 8 }} className="mobile-only">
              <a className="abtn" href="/" target="_blank">عرض الموقع ↗</a>
              <button className="abtn" onClick={logout}>خروج</button>
            </div>
          </div>
          <P onUnread={setUnread} onBadge={setBadge} go={go} />
        </main>
      </div>
    </ToastProvider>
  );
}
