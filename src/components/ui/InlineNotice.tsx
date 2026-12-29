import React from 'react';

export interface InlineNoticeProps {
  type: 'error' | 'success' | 'info' | 'warning';
  message: string;
  /** Optional action label (e.g. "Retry", "Dismiss") */
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

/** Renders an inline, actionable notice adjacent to a triggering control. */
export function InlineNotice({
  type,
  message,
  actionLabel,
  onAction,
  className,
}: InlineNoticeProps) {
  const variants: Record<string, { bg: string; border: string; text: string; icon: React.ReactNode }> = {
    error: {
      bg: 'var(--status-error-soft)',
      border: 'var(--status-error)',
      text: 'var(--status-error)',
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>,
    },
    success: {
      bg: 'var(--status-success-soft)',
      border: 'var(--status-success)',
      text: 'var(--status-success)',
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /><circle cx="12" cy="12" r="10" /></svg>,
    },
    info: {
      bg: 'var(--accent-primary-soft)',
      border: 'var(--accent-primary)',
      text: 'var(--accent-primary)',
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>,
    },
    warning: {
      bg: 'var(--accent-secondary-soft)',
      border: 'var(--accent-secondary-strong)',
      text: 'var(--accent-secondary-strong)',
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0" /><circle cx="12" cy="12" r="10" /></svg>,
    },
  };

  const v = variants[type];
  return (
    <div
      role="alert"
      aria-live="polite"
      className={[
        'flex items-center gap-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] p-3 text-[var(--text-meta-size)] leading-none',
        className || '',
      ].join(' ').trim()}
      style={{
        backgroundColor: v.bg,
        borderColor: v.border,
        color: v.text,
      }}
    >
      <span className="shrink-0" aria-hidden="true">{v.icon}</span>
      <span className="flex-1">{message}</span>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="ml-2 shrink-0 text-xs font-medium border border-current px-2 py-0.5 rounded hover:opacity-80 transition-opacity"
          style={{ color: v.text }}
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
