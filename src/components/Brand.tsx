import { classNames } from '../utils/format';

/**
 * Brand lockup from the Figma auth screens: mark + wordmark + tagline.
 * The tagline is part of the lockup on every screen it appears on.
 */
export function Brand({
  onDark,
  large,
  className,
}: {
  onDark?: boolean;
  large?: boolean;
  className?: string;
}) {
  return (
    <span className={classNames('brand', onDark && 'brand--on-dark', large && 'brand--lg', className)}>
      <span className="brand__mark">✚</span>
      <span className="brand__text">
        <span className="brand__name">Vialo</span>
        <span className="brand__tagline">Smart Pharmacy Management</span>
      </span>
    </span>
  );
}

export function Copyright({ onDark }: { onDark?: boolean }) {
  return (
    <span className={classNames('copyright', onDark && 'copyright--on-dark')}>
      © 2026 Vialo · Smart Pharmacy Management
    </span>
  );
}
