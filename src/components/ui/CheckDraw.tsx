import React, { useEffect, useRef } from 'react';

/**
 * Checkmark draw: SVG stroke-dashoffset animation (300ms) replacing instant glyph swap.
 * Used on correct quiz option, cipher solved, token applied, payment success,
 * goal saved, copy-link confirmation. Disabled under prefers-reduced-motion.
 */
export interface CheckDrawProps {
  /** whether the check is currently active/drawn */
  checked: boolean;
  size?: 14 | 16 | 20 | 24 | 32;
  className?: string;
  color?: string;
  /** ms duration of the draw animation */
  duration?: number;
}

const SIZE_MAP: Record<number, string> = {
  14: 'w-3.5 h-3.5',
  16: 'w-4 h-4',
  20: 'w-5 h-5',
  24: 'w-6 h-6',
  32: 'w-8 h-8',
};

export function CheckDraw({
  checked,
  size = 20,
  className,
  color,
  duration = 300,
}: CheckDrawProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const prevChecked = useRef(checked);
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (prevChecked.current === checked) return;
    prevChecked.current = checked;
    if (!checked || reduced || !svgRef.current) return;

    const path = svgRef.current.querySelector<SVGPathElement>('path');
    if (!path) return;
    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length} ${length}`;
    path.style.strokeDashoffset = String(length);
    path.style.transition = `stroke-dashoffset ${duration}ms cubic-bezier(0.22,1,0.36,1)`;
    void path.offsetHeight; // reflow
    path.style.strokeDashoffset = '0';
  }, [checked, duration, reduced]);

  return (
    <svg
      ref={svgRef}
      className={[
        SIZE_MAP[size] || SIZE_MAP[20],
        'text-[var(--accent-primary)] shrink-0',
        className || '',
      ].join(' ').trim()}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color || 'currentColor'}
      stroke-width="2.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
