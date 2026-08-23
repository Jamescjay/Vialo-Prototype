import type { IconName } from '../components/icons';

export interface NavEntry {
  to: string;
  label: string;
  icon: IconName;
}

export const ADMIN_NAV: NavEntry[] = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: 'home' },
  { to: '/admin/inventory', label: 'Inventory / Stocks', icon: 'box' },
  { to: '/admin/customers', label: 'Customers', icon: 'user' },
  { to: '/admin/suppliers', label: 'Suppliers', icon: 'truck' },
  { to: '/admin/finance', label: 'Account & Finance', icon: 'card' },
  { to: '/admin/analytics', label: 'Analytics', icon: 'graph' },
  { to: '/admin/reports', label: 'Reports', icon: 'report' },
  { to: '/admin/administration', label: 'Administration', icon: 'insights' },
];

export const CASHIER_NAV: NavEntry[] = [
  { to: '/cashier/dashboard', label: 'Dashboard', icon: 'home' },
  { to: '/cashier/stocks', label: 'View Stocks', icon: 'box' },
  { to: '/cashier/customers', label: 'Customers', icon: 'user' },
  { to: '/cashier/sales', label: 'Sales', icon: 'eye' },
  { to: '/cashier/pos', label: 'POS', icon: 'cart' },
];
