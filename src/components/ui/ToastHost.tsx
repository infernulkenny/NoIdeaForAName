import React, { createContext, useContext, useCallback, useState, useEffect, useRef, ReactNode } from 'react';

export type NoticeType = 'error' | 'success' | 'info' | 'warning';

export interface Notice {
  id: string;
  type: NoticeType;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  /** ms before auto-dismiss; 0 = persist until dismissed */
  ttl?: number;
}

interface NoticeBusContextValue {
  push: (notice: Omit<Notice, 'id'>) => void;
  dismiss: (id: string) => void;
}

const NoticeBusContext = createContext<NoticeBusContextValue>({
  push: () => {},
  dismiss: () => {},
});

let nextId = 0;

/**
 * Global notice bus. Any component can call noticeBus.push(...) to surface an
 * inline/actionable toast. Successes/status use toasts; actionable errors stay
 * inline adjacent to the trigger (see InlineNotice) — this host is for off-screen
 * or global triggers where an inline notice isn't reachable.
 */
export const noticeBus: NoticeBusContextValue = {
  push: () => {},
  dismiss: () => {},
};

const MAX_VISIBLE = 4;
const DEFAULT_TTL = 5000;

export function ToastHost({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState<Notice[]>([]);

  const push = useCallback((notice: Omit<Notice, 'id'>) => {
    const id = `notice-${++nextId}`;
    const entry: Notice = { ...notice, id, ttl: notice.ttl ?? DEFAULT_TTL };
    setNotices((prev) => {
      const updated = [entry, ...prev].slice(0, MAX_VISIBLE);
      return updated;
    });
    if (entry.ttl && entry.ttl > 0) {
      setTimeout(() => {
        setNotices((prev) => prev.filter((n) => n.id !== id));
      }, entry.ttl);
    }
  }, []);

  const dismiss = useCallback((id: string) => {
    setNotices((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Expose on the module-level bus so non-React call sites can push too.
  noticeBus.push = push;
  noticeBus.dismiss = dismiss;

  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <NoticeBusContext.Provider value={{ push, dismiss }}>
      {children}
      <div className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom,0))] right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {notices.map((n) => {
          const enter = reduced ? 0 : 300;
          const exit = reduced ? 0 : 220;
          return (
            <div
              key={n.id}
              className="pointer-events-auto surface-floating w-full max-w-xs p-3 shadow-[var(--shadow-floating)] animate-[fade-in_300ms_ease-out]"
              style={{
                opacity: 0,
                transform: 'translateY(12px)',
                transition: `opacity ${enter}ms ease-out, transform ${enter}ms ease-out`,
              }}
            >
              <div
                className="flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] p-3 text-[var(--text-meta-size)] leading-none"
                style={{
                  backgroundColor:
                    n.type === 'error'
                      ? 'var(--status-error-soft)'
                      : n.type === 'success'
                        ? 'var(--status-success-soft)'
                        : n.type === 'warning'
                          ? 'var(--accent-secondary-soft)'
                          : 'var(--accent-primary-soft)',
                  borderColor:
                    n.type === 'error'
                      ? 'var(--status-error)'
                      : n.type === 'success'
                        ? 'var(--status-success)'
                        : n.type === 'warning'
                          ? 'var(--accent-secondary-strong)'
                          : 'var(--accent-primary)',
                  color:
                    n.type === 'error'
                      ? 'var(--status-error)'
                      : n.type === 'success'
                        ? 'var(--status-success)'
                        : n.type === 'warning'
                          ? 'var(--accent-secondary-strong)'
                          : 'var(--accent-primary)',
                }}
                role="status"
                aria-live="polite"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="shrink-0 mt-0.5" aria-hidden="true">
                  {n.type === 'error' ? (
                    <>
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4M12 16h.01" />
                    </>
                  ) : n.type === 'success' ? (
                    <polyline points="20 6 9 17 4 12" />
                  ) : n.type === 'warning' ? (
                    <>
                      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0" />
                      <circle cx="12" cy="12" r="10" />
                    </>
                  ) : (
                    <circle cx="12" cy="12" r="10" />
                  )}
                </svg>
                <div className="flex-1 min-w-0">{n.message}</div>
                {n.actionLabel && n.onAction ? (
                  <button
                    type="button"
                    onClick={() => {
                      n.onAction();
                      dismiss(n.id);
                    }}
                    className="ml-2 shrink-0 text-xs font-medium border border-current px-2 py-0.5 rounded hover:opacity-80"
                    style={{ color: 'inherit' }}
                  >
                    {n.actionLabel}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => dismiss(n.id)}
                  className="ml-2 shrink-0 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded hover:bg-[var(--bg-recessed)]"
                  aria-label="Dismiss notice"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </NoticeBusContext.Provider>
  );
}

export const useNoticeBus = () => useContext(NoticeBusContext);
