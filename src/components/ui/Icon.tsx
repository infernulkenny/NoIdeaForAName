import React from 'react';

/** Allowed lucide icon sizes per spec: 14 / 16 / 20 / 24 / 32 */
export type IconSize = 14 | 16 | 20 | 24 | 32;

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: IconSize;
  /** Default stroke width 1.75 (1.5 for decorative) */
  strokeWidth?: number;
  decorative?: boolean;
  className?: string;
}

const SIZE_MAP: Record<number, string> = {
  14: 'w-3.5 h-3.5',
  16: 'w-4 h-4',
  20: 'w-5 h-5',
  24: 'w-6 h-6',
  32: 'w-8 h-8',
};

/**
 * Consistent icon wrapper: lucide sizing scale, default stroke 1.75,
 * decorative icons get aria-hidden="true".
 */
export function Icon({
  size = 20,
  strokeWidth = 1.75,
  decorative = true,
  className,
  ...props
}: IconProps) {
  return (
    <svg
      {...props}
      className={[
        SIZE_MAP[size] || SIZE_MAP[20],
        'shrink-0',
        className || '',
      ].join(' ').trim()}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      aria-hidden={decorative}
    />
  );
}
