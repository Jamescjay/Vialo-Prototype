import { useMemo, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useStore } from '../store/AppDataProvider';
import { Sidebar } from './Sidebar';
import { ADMIN_NAV, CASHIER_NAV } from './nav';
import { Topbar } from './Topbar';
import './shell.css';

export function AppShell({ role }: { role: 'admin' | 'cashier' }) {
  const { session } = useStore();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const title = useMemo(() => {
    const nav = role === 'admin' ? ADMIN_NAV : CASHIER_NAV;
    const match = nav.find((n) => location.pathname.startsWith(n.to));
    return match?.label ?? 'Dashboard';
  }, [location.pathname, role]);

  if (!session) return <Navigate to="/" replace />;
  if (session.role !== role) {
    return <Navigate to={session.role === 'admin' ? '/admin/dashboard' : '/cashier/dashboard'} replace />;
  }

  return (
    <div className="shell">
      <Sidebar collapsed={collapsed} />
      <div className="main">
        <Topbar title={title} onToggleSidebar={() => setCollapsed((c) => !c)} />
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
