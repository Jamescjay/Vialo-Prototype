import type { Medicine, StockStatus } from '../api/types';

export function formatKes(value: number, opts: { compact?: boolean } = {}): string {
  const abs = Math.abs(value);
  if (opts.compact && abs >= 1_000_000) {
    return `KES ${(value / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`;
  }
  if (opts.compact && abs >= 1_000) {
    return `KES ${Math.round(value / 1_000)}k`;
  }
  return `KES ${value.toLocaleString('en-KE')}`;
}

export function formatSignedKes(value: number): string {
  const sign = value < 0 ? '−' : '+';
  return `${sign} ${formatKes(Math.abs(value))}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString('en-KE');
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatMonthYear(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** Mirrors the status rules used across the Figma screens. */
export function stockStatus(m: Pick<Medicine, 'stock' | 'reorderLevel'>): StockStatus {
  if (m.stock === 0) return 'out_of_stock';
  if (m.stock <= m.reorderLevel * 0.4 && m.stock < 50) return 'critical';
  if (m.stock < m.reorderLevel) return 'low_stock';
  return 'in_stock';
}

export const STOCK_LABEL: Record<StockStatus, string> = {
  in_stock: 'In stock',
  low_stock: 'Low stock',
  critical: 'Critical',
  out_of_stock: 'Out of stock',
};

export const STOCK_TONE: Record<StockStatus, 'success' | 'warn' | 'danger' | 'neutral'> = {
  in_stock: 'success',
  low_stock: 'warn',
  critical: 'danger',
  out_of_stock: 'danger',
};

export function isExpiringSoon(iso: string, days = 90): boolean {
  const d = new Date(iso).getTime();
  const now = new Date('2026-08-23').getTime();
  return d - now <= days * 86_400_000;
}

export function initialsOf(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

export function timeNow(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function classNames(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ');
}

export function paginate<T>(items: T[], page: number, perPage: number) {
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(1, page), pages);
  const start = (safePage - 1) * perPage;
  const slice = items.slice(start, start + perPage);
  return {
    slice,
    page: safePage,
    pages,
    total,
    from: total === 0 ? 0 : start + 1,
    to: Math.min(start + perPage, total),
  };
}

export function nextId(prefix: string, existing: string[]): string {
  const nums = existing
    .map((id) => Number.parseInt(id.replace(/\D+/g, ''), 10))
    .filter((n) => !Number.isNaN(n));
  const max = nums.length ? Math.max(...nums) : 0;
  return `${prefix}-${max + 1}`;
}

export function randomRef(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  let out = '';
  for (let i = 0; i < 8; i += 1) out += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}${out}`;
}
