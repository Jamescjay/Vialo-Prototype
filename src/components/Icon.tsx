import { Icon as Iconify } from '@iconify/react';
import { ICONS, type IconName } from './icons';

export type { IconName };

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  color?: string;
}

export function Icon({ name, size = 20, className, color }: IconProps) {
  return (
    <Iconify
      icon={ICONS[name]}
      width={size}
      height={size}
      className={className}
      style={color ? { color } : undefined}
    />
  );
}
