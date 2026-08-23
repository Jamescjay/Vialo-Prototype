export type Role = 'admin' | 'cashier';

export type StockStatus = 'in_stock' | 'low_stock' | 'critical' | 'out_of_stock';

export interface Medicine {
  id: string;
  name: string;
  batch: string;
  category: string;
  form: string;
  shelf: string;
  stock: number;
  reorderLevel: number;
  price: number;
  cost: number;
  packSize: string;
  expiry: string;
  supplierId: string;
  prescription: boolean;
  allergens?: string[];
  soldThisMonth: number;
  lastRestocked: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  lastVisit: string;
  lifetimeSpend: number;
  balance: number;
  tier: 'Gold' | 'Silver' | 'Bronze';
  status: 'Active' | 'Dormant' | 'Inactive' | 'Owing';
  points: number;
  allergies: string[];
  memberSince: string;
  preferredPayment: string;
}

export interface Supplier {
  id: string;
  name: string;
  location: string;
  years: number;
  rating: number;
  contact: string;
  email: string;
  terms: string;
  status: string;
}

export type PurchaseOrderStatus = 'Awaiting' | 'Delayed' | 'Delivered' | 'Invoiced' | 'Cancelled';

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  items: number;
  ordered: string;
  expected: string;
  value: number;
  status: PurchaseOrderStatus;
  received: number;
  deliveryPoint: string;
}

export interface SaleLine {
  medicineId: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export type SaleStatus = 'Paid' | 'Pending' | 'Refunded';

export interface Sale {
  id: string;
  customerId: string | null;
  customerName: string;
  customerPhone: string;
  items: SaleLine[];
  itemCount: number;
  payment: 'M-Pesa' | 'Cash' | 'Card' | 'Insurance';
  reference: string;
  time: string;
  date: string;
  subtotal: number;
  vat: number;
  total: number;
  status: SaleStatus;
  servedBy: string;
  till: string;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'Administrator' | 'Cashier' | 'Stock Keeper' | 'Pharmacist';
  branch: string;
  till?: string;
  twoFactor: boolean;
  status: 'Active' | 'Pending login' | 'Suspended';
  presence: 'online' | 'offline' | 'leave' | 'never';
  presenceLabel: string;
  joined: string;
  lastSignIn: string;
  passwordChanged: string;
  createdBy: string;
  temporaryPassword?: string;
  passwordExpiresIn?: string;
  photo?: string | null;
}

export interface LedgerEntry {
  id: string;
  description: string;
  reference: string;
  category: string;
  date: string;
  method: string;
  amount: number;
  status: 'Cleared' | 'Pending' | 'Overdue';
}

export interface ReportItem {
  id: string;
  title: string;
  file: string;
  type: string;
  period: string;
  generatedBy: string;
  created: string;
  size: string;
  status: 'Ready' | 'Generating' | 'Failed';
  scheduled: boolean;
}

export interface ReportTemplate {
  id: string;
  title: string;
  description: string;
  icon: string;
  type: string;
  accent: string;
}

export interface Kpi {
  id: string;
  metric: string;
  scope: string;
  current: string;
  previous: string;
  change: string;
  direction: 'up' | 'down';
  target: string;
  status: 'On track' | 'Watch' | 'Off track';
  area: string;
}

export interface StatCardData {
  id: string;
  label: string;
  value: string;
  caption: string;
  delta: string;
  direction: 'up' | 'down';
  icon: string;
  accent: string;
}

export interface AlertItem {
  id: string;
  title: string;
  detail: string;
  tone: 'info' | 'warn' | 'danger';
  link: string;
}

export interface Session {
  role: Role;
  staffId: string;
  name: string;
  email: string;
  initials: string;
  roleLabel: string;
  branch: string;
  photo: string | null;
  signedInAt: string;
}

export interface RegisterState {
  open: boolean;
  till: string;
  openedAt: string | null;
  openingFloat: number;
  note?: string;
}
