import React, { useEffect, useRef, useCallback } from 'react';

/**
 * Number odometer: digit-roll (translateY strip per digit) on value change.
 * Static under prefers-reduced-motion. Pure presentational wrapper — no logic change.
 */
export interface NumericProps {
  value: number | string;
  /** number of fractional digits to show (for currency-like values) */
  decimals?: number;
  /** prefix/suffix text */
  prefix?: string;
  suffix?: string;
  className?: string;
}

function formatValue(value: number | string, decimals?: number): string {
  const n = typeof value === 'string' ? Number(value) : value;
  if (!Number.isFinite(n)) return String(value);
  if (decimals !== undefined) return n.toFixed(decimals);
  return String(Math.round(n));
}

function splitDigits(formatted: string): string[] {
  return formatted.split('');
}

export function Numeric({
  value,
  decimals,
  prefix,
  suffix,
  className,
}: NumericProps) {
  const prevFormattedRef = useRef<string>('');
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const formatted = formatValue(value, decimals);
  const digits = splitDigits(formatted);

  // Animate when value changes (not on first mount).
  useEffect(() => {
    const prev = prevFormattedRef.current;
    prevFormattedRef.current = formatted;
    if (prev === '' || prev === formatted || reduced || !containerRef.current) return;

    const rows = containerRef.current.querySelectorAll('.numeric-digit');
    rows.forEach((row, i) => {
      const rowEl = row as HTMLElement;
      const prevDigit = prev[i] ?? '';
      const nextDigit = digits[i] ?? '';
      if (prevDigit === nextDigit) return;
      const span = rowEl.querySelector('.numeric-digit-char') as HTMLElement | null;
      if (!span) return;
      // Clone to create outgoing/incoming digit strips.
      const out = span.cloneNode(true) as HTMLElement;
      const inn = span.cloneNode(true) as HTMLElement;
      out.textContent = prevDigit;
      inn.textContent = nextDigit;
      out.style.position = 'absolute';
      out.style.top = '0';
      out.style.left = '0';
      out.style.width = '100%';
      out.style.height = '100%';
      out.style.display = 'flex';
      out.style.alignItems = 'center';
      out.style.justifyContent = 'center';
      inn.style.position = 'absolute';
      inn.style.top = '100%';
      inn.style.left = '0';
      inn.style.width = '100%';
      inn.style.height = '100%';
      inn.style.display = 'flex';
      inn.style.alignItems = 'center';
      inn.style.justifyContent = 'center';
      rowEl.style.position = 'relative';
      rowEl.style.overflow = 'hidden';
      rowEl.appendChild(out);
      rowEl.appendChild(inn);
      const dur = 240;
      out.style.transition = `transform ${dur}ms cubic-bezier(0.22,1,0.36,1), opacity ${dur}ms ease`;
      inn.style.transition = `transform ${dur}ms cubic-bezier(0.22,1,0.36,1), opacity ${dur}ms ease`;
      requestAnimationFrame(() => {
        out.style.transform = 'translateY(-100%)';
        out.style.opacity = '0';
        inn.style.transform = 'translateY(0)';
        inn.style.opacity = '1';
      });
      setTimeout(() => {
        span.textContent = nextDigit;
        out.remove();
        inn.remove();
        rowEl.style.position = '';
        rowEl.style.overflow = '';
      }, dur);
    });
  }, [formatted, digits, reduced]);

  return (
    <span
      ref={containerRef}
      className={[
        'font-mono numeric text-[var(--text-primary)]',
        className || '',
      ].join(' ').trim()}
      style={{ fontVariantNumeric: 'slashed-zero tabular-nums' }}
    >
      {prefix && <span className="mr-1 opacity-80">{prefix}</span>}
      {digits.map((d, i) => (
        <span key={i} className="numeric-digit inline-block h-[1em]">
          <span className="numeric-digit-char block">{d}</span>
        </span>
      ))}
      {suffix && <span className="ml-1 opacity-80">{suffix}</span>}
    </span>
  );
}
