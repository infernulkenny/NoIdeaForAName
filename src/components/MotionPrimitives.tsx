import React, { useCallback, useEffect, useRef, useState } from 'react';

/**
 * MotionPrimitives
 *
 * Reusable, GPU-accelerated tactile physics primitives for THE OBSIDIAN ATHENAEUM.
 * All primitives respect prefers-reduced-motion: reduce.
 *
 * 1. SquashToggle — spring squash-and-stretch on theme switcher, genre pills, soundscape toggles
 * 2. HoldToDeleteButton — crimson fill bar over 900ms on pointer hold, cancels on release/leave
 * 3. GlidingTabs — luminous pill indicator slides under active tab
 * 4. StackingActionMenu — fanned-out vertical action card stack from a trigger button
 * 5. ProgressActionButton — morphs into 0%→100% progress bar with slashed-zero counter, settles to ✓ Saved
 * 6. ElasticSearchBar — unrolls input horizontally, drag/focus overscroll with rubber-band resistance
 * 7. LiquidHeartButton — SVG clipPath heart with wavy liquid crimson fill, celebratory pulse ring
 */

const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ─────────────────────────────────────────────────────────────────────────────
// 1. SquashToggle — spring squash-and-stretch (320ms)
// scale(1,1) → scale(1.18,0.82) → scale(0.94,1.06) → scale(1,1)
// cubic-bezier(0.34, 1.56, 0.64, 1)
export const SquashToggle: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  pressed?: boolean;
}> = ({ children, className = '', onClick, pressed = false }) => {
  const [squash, setSquash] = useState(false);

  const handleClick = useCallback((e: React.MouseEvent) => {
    if (REDUCED) { onClick?.(e); return; }
    setSquash(true);
    setTimeout(() => setSquash(false), 320);
    onClick?.(e);
  }, [onClick]);

  const scale = squash
    ? 'scale(1,1) scale(1.18,0.82) scale(0.94,1.06) scale(1,1)'
    : 'scale(1,1)';

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`relative inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all duration-320 ${className}`}
      style={{
        transform: scale,
        transition: REDUCED ? 'none' : 'transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
      aria-pressed={pressed}
    >
      {children}
    </button>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 2. HoldToDeleteButton — crimson fill bar 0%→100% over 900ms on hold
// Releases/cancels on pointer up or leave, smoothly springs bar back to 0%
export const HoldToDeleteButton: React.FC<{
  children: React.ReactNode;
  className?: string;
  onDelete?: () => void;
  holdMs?: number;
}> = ({ children, className = '', onDelete, holdMs = 900 }) => {
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isHolding, setIsHolding] = useState(false);

  const startHold = useCallback(() => {
    if (REDUCED) return;
    setIsHolding(true);
    setProgress(0);
    let elapsed = 0;
    const tick = () => {
      elapsed += 16;
      const p = Math.min(100, (elapsed / holdMs) * 100);
      setProgress(p);
      if (p < 100) {
        timerRef.current = setTimeout(tick, 16);
      } else {
        setIsHolding(false);
        onDelete?.();
      }
    };
    timerRef.current = setTimeout(tick, 16);
  }, [holdMs, onDelete]);

  const cancelHold = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsHolding(false);
    // Smoothly spring back to 0%
    setProgress(0);
  }, []);

  useEffect(() => {
    if (!isHolding && progress === 0 && timerRef.current === null) return;
    // When not holding and progress > 0, animate back to 0
    if (!isHolding && progress > 0) {
      const t = setTimeout(() => setProgress(0), 300);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [isHolding, progress]);

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      className={`relative inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 overflow-hidden rounded-full ${className}`}
      style={{ transform: REDUCED ? 'none' : `scale(${isHolding ? 0.96 : 1})` }}
    >
      {children}
      <div
        className="absolute left-0 top-0 h-full bg-[#EF4444] transition-[width] duration-300 ease-out"
        style={{ width: `${progress}%` }}
        aria-hidden="true"
      />
    </button>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 3. GlidingTabs — luminous pill indicator slides under active tab
// 320ms cubic-bezier(0.22, 1, 0.36, 1)
export const GlidingTabs: React.FC<{
  tabs: { id: string; label: string }[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}> = ({ tabs, activeId, onChange, className = '' }) => {
  const [pillX, setPillX] = useState(0);
  const [pillW, setPillW] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeIndex = tabs.findIndex((t) => t.id === activeId);

  useEffect(() => {
    if (REDUCED || !containerRef.current) { setPillX(0); setPillW(0); return; }
    const activeEl = containerRef.current.querySelector(`[data-tab-id="${activeId}"]`);
    if (!activeEl) return;
    const rect = activeEl.getBoundingClientRect();
    const containerRect = containerRef.current.getBoundingClientRect();
    setPillX(rect.left - containerRect.left);
    setPillW(rect.width);
  }, [activeId, REDUCED]);

  const handleTabClick = (id: string) => {
    onChange(id);
  };

  return (
    <div className={`relative flex flex-wrap gap-2 min-w-0 ${className}`} ref={containerRef}>
      <div
        className="absolute top-0 z-0 h-[2.5rem] rounded-full bg-[#8B5CF6]/15 shadow-[0_0_16px_rgba(139,92,246,0.45)] transition-all duration-320 cubic-bezier(0.22, 1, 0.36, 1)"
        style={{
          transform: REDUCED ? 'none' : `translateX(${pillX}px)`,
          width: pillW,
        }}
        aria-hidden="true"
      />
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          data-tab-id={tab.id}
          onClick={() => handleTabClick(tab.id)}
          className={`relative z-10 px-5 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${tab.id === activeId ? 'bg-[#8B5CF6] text-white shadow-md' : 'bg-white/5 border border-white/10 text-[#B2B0C2] hover:bg-white/10 hover:text-[#F8F9F4]'}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 4. StackingActionMenu — fanned-out vertical action card stack from trigger button
// 45ms stagger, translateY + scale(0.88 → 1) + opacity
export const StackingActionMenu: React.FC<{
  trigger: React.ReactNode;
  actions: { id: string; label: string; icon?: React.ReactNode; onClick: () => void }[];
  className?: string;
}> = ({ trigger, actions, className = '' }) => {
  const [open, setOpen] = useState(false);
  const [mountedIds, setMountedIds] = useState<Set<string>>(new Set());

  const toggle = useCallback(() => setOpen((prev) => {
    const next = !prev;
    if (next) {
      setMountedIds(new Set(actions.map((a) => a.id)));
    } else {
      setMountedIds(new Set());
    }
    return next;
  }), [actions]);

  const handleActionClick = (id: string) => {
    const action = actions.find((a) => a.id === id);
    action?.onClick();
    setOpen(false);
    setMountedIds(new Set());
  };

  return (
    <div className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={toggle}
        className="relative inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
      >
        {trigger}
        {open && <span className="text-[10px] font-bold">▲</span>}
      </button>

      {open && (
        <div
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-64 flex flex-col gap-1 z-[50]"
          style={{ transformOrigin: 'bottom center' }}
        >
          {actions.map((action, idx) => {
            const isMounted = mountedIds.has(action.id);
            if (!isMounted) return null;
            // 45ms stagger
            const stagger = idx * 45;
            return (
              <div
                key={action.id}
                className="flex flex-col items-start gap-1"
                style={{
                  transform: REDUCED
                    ? 'none'
                    : `translateY(${open ? 0 : 20}px) scale(${open ? 1 : 0.88})`,
                  opacity: open ? 1 : 0,
                  transition: `all 320ms cubic-bezier(0.22, 1, 0.36, 1) ${stagger}ms`,
                }}
              >
                <button
                  type="button"
                  onClick={() => handleActionClick(action.id)}
                  className="flex items-center justify-between w-full px-4 py-3 rounded-xl bg-[#FFFFFF] border border-[#DCD8CC] text-[#141318] text-sm font-medium shadow-[0_12px_28px_rgba(0,0,0,0.15)] hover:bg-[#EBE8E0] transition-colors whitespace-nowrap"
                >
                  <div className="flex items-center gap-2">
                    {action.icon && <span className="shrink-0">{action.icon}</span>}
                    <span className="min-w-0 truncate">{action.label}</span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 5. ProgressActionButton — morphs into 0%→100% progress bar with slashed-zero counter
// Settles into ✓ Saved
export const ProgressActionButton: React.FC<{
  label: string;
  savingLabel?: string;
  savedLabel?: string;
  className?: string;
  onSave?: () => void;
  durationMs?: number;
}> = ({ label, savingLabel = 'Saving…', savedLabel = '✓ Saved', className = '', onSave, durationMs = 1000 }) => {
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startSaving = useCallback(() => {
    if (REDUCED) { setState('saved'); onSave?.(); return; }
    setState('saving');
    setProgress(0);
    onSave?.();
    let elapsed = 0;
    intervalRef.current = setInterval(() => {
      elapsed += 50;
      const p = Math.min(100, (elapsed / durationMs) * 100);
      setProgress(p);
      if (p >= 100) {
        setState('saved');
        if (intervalRef.current) clearInterval(intervalRef.current);
        timerRef.current = setTimeout(() => setState('idle'), 1500);
      }
    }, 50);
  }, [durationMs, onSave]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const slashed = (n: number) => String(n).replace(/0/g, '0̸');

  return (
    <button
      type="button"
      onClick={startSaving}
      disabled={state === 'saving'}
      className={`relative inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 overflow-hidden rounded-full transition-all duration-300 ${className}`}
      style={{
        width: state === 'idle' ? 'auto' : 96,
      }}
    >
      {state === 'idle' && (
        <span className="text-xs font-medium whitespace-nowrap">{label}</span>
      )}
      {state === 'saving' && (
        <>
          <div className="absolute left-0 top-0 h-full w-full bg-[#8B5CF6]/20 transition-[width] duration-100 ease-linear" style={{ width: `${progress}%` }} />
          <span className="relative z-10 text-[10px] font-mono font-bold whitespace-nowrap">
            {slashed(Math.round(progress))}%
          </span>
        </>
      )}
      {state === 'saved' && (
        <span className="text-xs font-medium text-[#10B981] whitespace-nowrap">{savedLabel}</span>
      )}
    </button>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 6. ElasticSearchBar — unrolls input horizontally, drag/focus overscroll with rubber-band
// 350ms cubic-bezier(0.22, 1, 0.36, 1); scaleX up to 1.045 before snapping back
export const ElasticSearchBar: React.FC<{
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  onSubmit?: (v: string) => void;
}> = ({ value, onChange, placeholder = 'Search…', className = '', onSubmit }) => {
  const [unrolled, setUnrolled] = useState(false);
  const [scaleX, setScaleX] = useState(1);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFocus = () => {
    if (REDUCED) { setUnrolled(true); return; }
    setUnrolled(true);
  };

  const handleBlur = () => {
    setScaleX(1);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (REDUCED) return;
    const startX = e.clientX;
    const startScale = 1;
    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / 120;
      setScaleX(Math.min(1.045, Math.max(0.95, 1 + dx)));
    };
    const onUp = () => {
      setScaleX(1);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      onSubmit?.(value);
    }
  };

  return (
    <div
      className={`relative inline-flex items-center min-w-0 transition-all duration-350 cubic-bezier(0.22, 1, 0.36, 1) ${className}`}
      style={{ transform: REDUCED ? 'none' : `scaleX(${scaleX})` }}
    >
      <div className={`relative flex-1 min-w-0 transition-all duration-350 ${unrolled ? 'opacity-100' : 'opacity-0 w-0'}`}>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onPointerDown={handlePointerDown}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full min-w-0 pl-9 pr-4 py-2.5 rounded-full border border-white/20 bg-[#111015]/90 text-[#F8F9F4] placeholder-[#9E9CAC] text-sm focus:outline-none focus:border-[#8B5CF6] transition-colors"
        />
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 7. LiquidHeartButton — SVG clipPath heart with wavy liquid crimson fill
// #EF4444 → #F43F5E rising bottom→top (480ms) + celebratory pulse ring
export const LiquidHeartButton: React.FC<{
  isFilled: boolean;
  className?: string;
  onToggle: () => void;
  size?: number;
}> = ({ isFilled, className = '', onToggle, size = 24 }) => {
  const [filled, setFilled] = useState(isFilled);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    setFilled(isFilled);
  }, [isFilled]);

  const handleClick = () => {
    const next = !filled;
    setFilled(next);
    if (next && !REDUCED) {
      setPulse(true);
      setTimeout(() => setPulse(false), 600);
    }
    onToggle();
  };

  const liquidHeight = filled ? 100 : 0;
  const liquidPath = filled
    ? 'M0,100 Q50,80 100,100 Q50,60 100,100 Q50,40 100,100 Q50,20 100,100 V100 H0 Z'
    : 'M0,100 Q50,80 100,100 V100 H0 Z';

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`relative inline-flex items-center justify-center p-2 rounded-full whitespace-nowrap shrink-0 transition-all duration-480 ${className}`}
      style={{
        transform: REDUCED ? 'none' : filled ? 'scale(1.05)' : 'scale(1)',
      }}
      aria-pressed={filled}
      aria-label={filled ? 'Remove from favourites' : 'Add to favourites'}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="shrink-0 transition-all duration-480"
        style={{ transform: REDUCED ? 'none' : filled ? 'scale(1.1)' : 'scale(1)' }}
      >
        <defs>
          <clipPath id="liquid-heart-clip">
            <path d={filled ? 'M12,2 C7.58,2 4,5.58 4,9 C4,10.5 6,12 8,13 C9,14 11,16 12,16 C13,16 15,14 16,13 C18,12 20,10.5 20,9 C20,5.58 16.42,2 12,2 Z' : 'M12,2 C7.58,2 4,5.58 4,9 C4,10.5 6,12 8,13 C9,14 11,16 12,16 C13,16 15,14 16,13 C18,12 20,10.5 20,9 C20,5.58 16.42,2 12,2 Z'} />
          </clipPath>
          <linearGradient id="liquid-gradient" x1="0" x2="0" y1="1" y2="0">
            <stop offset="0%" stopColor="#F43F5E" />
            <stop offset="100%" stopColor="#EF4444" />
          </linearGradient>
        </defs>
        <path
          d="M12,2 C7.58,2 4,5.58 4,9 C4,10.5 6,12 8,13 C9,14 11,16 12,16 C13,16 15,14 16,13 C18,12 20,10.5 20,9 C20,5.58 16.42,2 12,2 Z"
          fill="#EF4444"
          fillOpacity={filled ? 1 : 0}
        />
        <path
          d={liquidPath}
          fill="url(#liquid-gradient)"
          fillOpacity={filled ? 1 : 0}
          clipPath="url(#liquid-heart-clip)"
        />
        <path
          d="M12,2 C7.58,2 4,5.58 4,9 C4,10.5 6,12 8,13 C9,14 11,16 12,16 C13,16 15,14 16,13 C18,12 20,10.5 20,9 C20,5.58 16.42,2 12,2 Z"
          fill="none"
          stroke={filled ? '#EF4444' : '#B2B0C2'}
          strokeWidth="2"
        />
      </svg>
      {pulse && !REDUCED && (
        <div
          className="absolute inset-0 rounded-full border-2 border-[#F43F5E]/20"
          style={{
            animation: 'pulseRing 800ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
          }}
          aria-hidden="true"
        />
      )}
    </button>
  );
};
