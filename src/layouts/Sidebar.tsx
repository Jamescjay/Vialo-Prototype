import { NavLink } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Button } from '../components';
import { useStore } from '../store/AppDataProvider';
import { classNames } from '../utils/format';
import { ADMIN_NAV, CASHIER_NAV } from './nav';
import './shell.css';

export function Sidebar({ collapsed }: { collapsed: boolean }) {
  const { session } = useStore();
  const isAdmin = session?.role === 'admin';
  const nav = isAdmin ? ADMIN_NAV : CASHIER_NAV;

  return (
    <aside className={classNames('sidebar', collapsed && 'sidebar--collapsed')}>
      <div className="sidebar__brand">
        <span className="sidebar__logo">✚</span>
        <div>
          <div className="sidebar__name">Vialo</div>
          <div className="sidebar__workspace">{isAdmin ? 'Admin workspace' : 'Cashier workspace'}</div>
        </div>
      </div>

      <div className="sidebar__section">Main menu</div>

      <nav className="sidebar__nav">
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => classNames('nav-item', isActive && 'nav-item--active')}
            title={collapsed ? item.label : undefined}
          >
            <Icon name={item.icon} size={20} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {isAdmin ? (
        <div className="promo">
          <div className="promo__title">Upgrade to Pro</div>
          <div className="promo__sub">Unlock advanced analytics &amp; AI insights</div>
          <Button variant="primary" size="sm" style={{ background: '#fff', color: 'var(--hero-to)' }}>
            Upgrade Now
          </Button>
        </div>
      ) : (
        <div className="promo">
          <div className="promo__title">Need help?</div>
          <div className="promo__sub">Contact your pharmacy administrator</div>
          <Button variant="primary" size="sm" style={{ background: '#fff', color: 'var(--hero-to)' }}>
            Get support
          </Button>
        </div>
      )}
    </aside>
  );
}
