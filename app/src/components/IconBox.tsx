import type { CSSProperties } from 'react';
import type { LucideIcon } from 'lucide-react';

type IconBoxProps = {
  icon: LucideIcon;
  size?: number;
  strokeWidth?: number;
  className?: string;
  style?: CSSProperties;
};

/**
 * Fixed-size, locked-aspect-ratio wrapper for every Lucide icon in the app.
 * Never let an icon inherit `w-full`/`h-full` from a flex/auto-layout parent —
 * a prior build pass stretched icons this way. Always size both the box and
 * the icon itself explicitly.
 */
export default function IconBox({ icon: Icon, size = 18, strokeWidth = 2, className = '', style }: IconBoxProps) {
  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size, aspectRatio: '1 / 1', ...style }}
    >
      <Icon size={size} strokeWidth={strokeWidth} color="currentColor" />
    </div>
  );
}
