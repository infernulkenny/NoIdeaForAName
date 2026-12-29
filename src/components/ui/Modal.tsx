import React, { useEffect, useRef, useCallback } from 'react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  /** max-width of the floating panel */
  maxW?: string;
  /** show a close button in the header */
  showClose?: boolean;
  children: React.ReactNode;
  'aria-label'?: string;
  'aria-describedby'?: string;
}

const FOCUSABLE_SELECTORS = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * Accessible floating modal shell.
 * - role="dialog", aria-modal, aria-labelledby/describedby
 * - focus trap (Tab/Shift+Tab), Escape closes
 * - initial focus to first focusable (or close button), focus return on close
 * - scrim + panel enter/exit motion honoring prefers-reduced-motion
 */
export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  maxW = 'min(92vw, 56rem)',
  showClose = true,
  children,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedby,
}: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const firstFocusableRef = useRef<HTMLElement>(null);
  const lastFocusableRef = useRef<HTMLElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);
  const dialogId = `obsidian-modal-${Math.random().toString(36).slice(2)}`;

  const reduced = useCallback(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  // Open: capture active element, set data-mode-aware attributes, trap focus.
  useEffect(() => {
    if (!isOpen) return;
    previousActiveElement.current = document.activeElement as HTMLElement | null;

    const root = document.documentElement;
    root.style.overflow = 'hidden';

    const overlay = overlayRef.current;
    const panel = panelRef.current;
    if (overlay && panel) {
      overlay.style.opacity = '0';
      panel.style.opacity = '0';
      panel.style.transform = 'translateY(8px) scale(0.985)';
      void overlay.offsetHeight; // force reflow
      overlay.style.transition = `opacity ${reduced() ? '0ms' : '180ms'} ease-out`;
      panel.style.transition = `opacity ${reduced() ? '0ms' : '240ms'} var(--ease-out), transform ${reduced() ? '0ms' : '240ms'} var(--ease-out)`;
      overlay.style.opacity = '1';
      panel.style.opacity = '1';
      panel.style.transform = 'translateY(0) scale(1)';
    }

    // Focus management after a frame so the panel is mounted.
    const raf = requestAnimationFrame(() => {
      const first = panelRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTORS);
      const target = showClose && closeBtnRef.current ? closeBtnRef.current : first || panelRef.current;
      target?.focus({ preventScroll: true });
    });

    return () => {
      cancelAnimationFrame(raf);
      root.style.overflow = '';
    };
  }, [isOpen, showClose, reduced]);

  // Close: restore focus, animate out.
  useEffect(() => {
    if (isOpen) return;
    const panel = panelRef.current;
    const overlay = overlayRef.current;
    if (!panel || !overlay) return;

    panel.style.transition = `opacity ${reduced() ? '0ms' : '180ms'} ease-in, transform ${reduced() ? '0ms' : '180ms'} ease-in`;
    overlay.style.transition = `opacity ${reduced() ? '0ms' : '180ms'} ease-in`;
    panel.style.opacity = '0';
    panel.style.transform = 'translateY(8px) scale(0.985)';
    overlay.style.opacity = '0';

    const timer = setTimeout(() => {
      const prev = previousActiveElement.current;
      prev?.focus({ preventScroll: true });
      previousActiveElement.current = null;
    }, reduced() ? 10 : 190);
    return () => clearTimeout(timer);
  }, [isOpen, reduced]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || document.activeElement === closeBtnRef.current) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    },
    [onClose],
  );

  const handleOverlayClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) onClose();
    },
    [onClose],
  );

  if (!isOpen) return null;

  return (
    <>
      <div
        ref={overlayRef}
        className="fixed inset-0 z-[60] bg-[var(--scrim)]"
        onClick={handleOverlayClick}
        onKeyDown={handleKeyDown}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? `${dialogId}-title` : undefined}
        aria-describedby={ariaDescribedby || (subtitle ? `${dialogId}-desc` : undefined)}
        aria-label={ariaLabel}
        className="fixed top-1/2 left-1/2 z-[70] -translate-x-1/2 -translate-y-1/2 w-full max-w-[var(--page-max,min(92vw,56rem))] p-0 outline-none"
        style={{ maxWidth: maxW }}
      >
        <div className="surface-floating p-0 overflow-hidden">
          {title || subtitle || showClose ? (
            <div
              className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            >
              <div className="flex flex-col gap-0.5">
                {title && (
                  <h2 id={`${dialogId}-title`} className="text-title font-display leading-none text-[var(--text-primary)]">
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p id={`${dialogId}-desc`} className="text-meta text-[var(--text-secondary)] leading-none">
                    {subtitle}
                  </p>
                )}
              </div>
              {showClose && (
                <button
                  ref={closeBtnRef}
                  type="button"
                  aria-label="Close modal"
                  className="btn-icon p-0 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-recessed)]"
                  onClick={onClose}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          ) : null}
          <div className="overflow-y-auto max-h-[85vh] pb-5 pt-4 px-5">{children}</div>
        </div>
      </div>
    </>
  );
}
