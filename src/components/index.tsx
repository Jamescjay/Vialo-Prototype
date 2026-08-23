import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { classNames } from '../utils/format';
import { Icon, type IconName } from './Icon';
import './ui.css';

export { Icon };
export type { IconName };
export { CapsuleMark } from './CapsuleMark';
export { Brand, Copyright } from './Brand';

/* ------------------------------------------------------------------ Button */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'soft';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
  icon?: IconName;
  block?: boolean;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  block,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      className={classNames(
        'btn',
        `btn--${variant}`,
        size === 'sm' && 'btn--sm',
        block && 'btn--block',
        className,
      )}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 15 : 17} />}
      {children}
    </button>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
  small?: boolean;
  active?: boolean;
}

export function IconButton({ icon, label, small, active, className, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={classNames('icon-btn', small && 'icon-btn--sm', active && 'icon-btn--active', className)}
      {...rest}
    >
      <Icon name={icon} size={small ? 16 : 20} />
    </button>
  );
}

/* -------------------------------------------------------------------- Pill */

export type Tone = 'success' | 'warn' | 'danger' | 'info' | 'neutral';

export function Pill({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`pill pill--${tone}`}>{children}</span>;
}

export function Delta({ value, direction }: { value: string; direction: 'up' | 'down' }) {
  return (
    <span className={`delta delta--${direction}`}>
      {direction === 'up' ? '↗' : '↘'} {value}
    </span>
  );
}

/* -------------------------------------------------------------- Stat card */

interface StatCardProps {
  label: string;
  value: string;
  caption: string;
  delta?: string;
  direction?: 'up' | 'down';
  icon?: IconName;
  accent?: string;
  active?: boolean;
  onClick?: () => void;
}

export function StatCard({
  label,
  value,
  caption,
  delta,
  direction = 'up',
  icon = 'pulse',
  accent = 'accent-teal',
  active,
  onClick,
}: StatCardProps) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      className={classNames('stat-card', onClick && 'stat-card--clickable', active && 'stat-card--active')}
      style={{ ['--stat-accent' as string]: `var(--${accent})` }}
      onClick={onClick}
      type={onClick ? 'button' : undefined}
    >
      <div className="stat-card__top">
        <span className="stat-card__icon">
          <Icon name={icon} size={18} />
        </span>
        {delta && <Delta value={delta} direction={direction} />}
      </div>
      <span className="stat-card__label">{label}</span>
      <span className="stat-card__value">{value}</span>
      <span className="stat-card__caption">{caption}</span>
    </Tag>
  );
}

/* ------------------------------------------------------------------- Card */

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={classNames('card', className)}>{children}</section>;
}

export function CardHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="card__header">
      <div className="card__titles">
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="card__actions">{actions}</div>}
    </header>
  );
}

/* ----------------------------------------------------------------- Entity */

export function Entity({
  initials,
  name,
  sub,
  photo,
}: {
  initials: string;
  name: string;
  sub?: string;
  photo?: boolean;
}) {
  return (
    <div className="entity">
      <span className={classNames('avatar', photo && 'avatar--photo')}>{photo ? '' : initials}</span>
      <div style={{ minWidth: 0 }}>
        <div className="entity__name">{name}</div>
        {sub && <div className="entity__sub">{sub}</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- Pagination */

export function Pagination({
  from,
  to,
  total,
  noun,
  page,
  pages,
  onPage,
}: {
  from: number;
  to: number;
  total: number;
  noun: string;
  page: number;
  pages: number;
  onPage: (page: number) => void;
}) {
  const numbers = Array.from({ length: pages }, (_, i) => i + 1).slice(0, 5);
  return (
    <div className="pagination">
      <span>
        Showing {from}–{to} of {total.toLocaleString('en-KE')} {noun}
      </span>
      <div className="pagination__pages">
        <button className="page-btn" onClick={() => onPage(page - 1)} disabled={page <= 1} aria-label="Previous page">
          ‹
        </button>
        {numbers.map((n) => (
          <button
            key={n}
            className={classNames('page-btn', n === page && 'page-btn--active')}
            onClick={() => onPage(n)}
          >
            {n}
          </button>
        ))}
        <button
          className="page-btn"
          onClick={() => onPage(page + 1)}
          disabled={page >= pages}
          aria-label="Next page"
        >
          ›
        </button>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- Fields */

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export function Field({ label, hint, error, className, ...rest }: FieldProps) {
  return (
    <label className={classNames('field', className)}>
      <span className="field__label">{label}</span>
      <input className="field__control" {...rest} />
      {error ? <span className="field__error">{error}</span> : hint && <span className="field__hint">{hint}</span>}
    </label>
  );
}

export function SelectField({
  label,
  hint,
  options,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <select className="field__control" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  );
}

export function TextAreaField({
  label,
  hint,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <textarea
        className="field__control"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder = 'Search…',
  autoFocus,
  onFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  onFocus?: () => void;
}) {
  return (
    <div className="search">
      <Icon name="search" size={18} />
      <input
        value={value}
        placeholder={placeholder}
        autoFocus={autoFocus}
        onFocus={onFocus}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange('')} className="btn--ghost" style={{ display: 'flex', border: 0, background: 'transparent' }}>
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- Overlays */

export function Modal({
  title,
  subtitle,
  width = 520,
  onClose,
  children,
  actions,
}: {
  title: string;
  subtitle?: string;
  width?: number;
  onClose: () => void;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="modal" style={{ ['--modal-w' as string]: `${width}px` }} role="dialog" aria-modal="true">
        <div>
          <h2 className="modal__title">{title}</h2>
          {subtitle && <p className="modal__sub">{subtitle}</p>}
        </div>
        {children}
        {actions && <div className="modal__actions">{actions}</div>}
      </div>
    </>
  );
}

export function Drawer({
  title,
  subtitle,
  width = 440,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  width?: number;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside className="drawer" style={{ ['--drawer-w' as string]: `${width}px` }} role="dialog" aria-modal="true">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <h2 className="drawer__title">{title}</h2>
            {subtitle && <p className="drawer__sub">{subtitle}</p>}
          </div>
          <IconButton icon="close" label="Close" small onClick={onClose} />
        </div>
        {children}
      </aside>
    </>
  );
}

export function Popover({
  children,
  onClose,
  align = 'right',
  width = 280,
  className,
}: {
  children: ReactNode;
  onClose: () => void;
  align?: 'left' | 'right';
  width?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    // Defer so the click that opened it doesn't immediately close it.
    const id = window.setTimeout(() => document.addEventListener('mousedown', onDown), 0);
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      className={classNames('popover', className)}
      style={{
        ['--pop-w' as string]: `${width}px`,
        top: 'calc(100% + 8px)',
        [align]: 0,
      }}
    >
      {children}
    </div>
  );
}

export function PopoverLabel({ children }: { children: ReactNode }) {
  return <div className="popover__label">{children}</div>;
}

export function PopoverItem({
  title,
  sub,
  active,
  onClick,
}: {
  title: string;
  sub?: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className={classNames('popover__item', active && 'popover__item--active')}
      onClick={onClick}
    >
      <span className="popover__dot" />
      <span className="popover__text">
        <span className="popover__title">{title}</span>
        {sub && <span className="popover__sub" style={{ display: 'block' }}>{sub}</span>}
      </span>
    </button>
  );
}

/** Wraps a trigger + popover and manages open state. */
export function PopoverHost({
  trigger,
  children,
  align = 'right',
  width = 280,
}: {
  trigger: (open: boolean, toggle: () => void) => ReactNode;
  children: (close: () => void) => ReactNode;
  align?: 'left' | 'right';
  width?: number;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      {trigger(open, () => setOpen((o) => !o))}
      {open && (
        <Popover onClose={() => setOpen(false)} align={align} width={width}>
          {children(() => setOpen(false))}
        </Popover>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ Misc */

export function KeyValue({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <div className="kv">
      {rows.map(([k, v]) => (
        <div key={k} className="kv__row">
          <span className="kv__key">{k}</span>
          <span className="kv__val">{v}</span>
        </div>
      ))}
    </div>
  );
}

export function Tiles({ items }: { items: [string, string][] }) {
  return (
    <div className="tiles">
      {items.map(([value, label]) => (
        <div key={label} className="tile">
          <div className="tile__value">{value}</div>
          <div className="tile__label">{label}</div>
        </div>
      ))}
    </div>
  );
}

export function Callout({
  title,
  children,
  tone = 'brand',
}: {
  title?: string;
  children: ReactNode;
  tone?: 'brand' | 'warn' | 'danger';
}) {
  return (
    <div className={classNames('callout', tone !== 'brand' && `callout--${tone}`)}>
      {title && <span className="callout__title">{title}</span>}
      <span>{children}</span>
    </div>
  );
}

export function Tabs({
  items,
  value,
  onChange,
}: {
  items: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="tabs">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          className={classNames('tab', item === value && 'tab--active')}
          onClick={() => onChange(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

export function EmptyState({
  icon = 'search',
  title,
  sub,
  action,
}: {
  icon?: IconName;
  title: string;
  sub?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <span className="empty__icon">
        <Icon name={icon} size={24} />
      </span>
      <span className="empty__title">{title}</span>
      {sub && <span className="empty__sub">{sub}</span>}
      {action}
    </div>
  );
}

export function TableSkeleton({ rows = 6, cols = 6 }: { rows?: number; cols?: number }) {
  return (
    <div style={{ padding: '8px 24px 20px' }}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} style={{ display: 'flex', gap: 16, padding: '12px 0' }}>
          {Array.from({ length: cols }).map((__, c) => (
            <div
              key={c}
              className="skeleton"
              style={{ height: 16, flex: c === 0 ? 2 : 1, opacity: 1 - r * 0.1 }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function BarRow({
  label,
  value,
  share,
  colorToken,
}: {
  label: string;
  value: string;
  share: number;
  colorToken: string;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              background: `var(--${colorToken})`,
            }}
          />
          {label}
        </span>
        <span style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <strong style={{ fontSize: 13 }}>{value}</strong>
          <span className="tiny" style={{ minWidth: 30, textAlign: 'right' }}>
            {share}%
          </span>
        </span>
      </div>
      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${share}%`, background: `var(--${colorToken})` }} />
      </div>
    </div>
  );
}
