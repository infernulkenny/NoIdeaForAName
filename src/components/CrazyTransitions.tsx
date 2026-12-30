import React, { useEffect, useRef, useState, useCallback } from 'react';

/**
 * CrazyTransitions
 *
 * Wraps the page in wild, over-the-top transitions:
 * - Glitch text reveals on headings
 * - 3D card tilt toward cursor
 * - Staggered section reveal on scroll
 * - Scroll-driven page warp (scale/skew stretch)
 * - Magnetic buttons that snap to cursor
 * - Section wipe overlays between major blocks
 * - Mouse-following glow orb
 */

interface GlitchTextProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

const GLITCH_CHARS = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`';

const GlitchText: React.FC<GlitchTextProps> = ({
  children,
  className = '',
  delay = 0,
}) => {
  const [glitching, setGlitching] = useState(false);
  const text = String(children);

  const startGlitch = useCallback(() => {
    setGlitching(true);
    setTimeout(() => setGlitching(false), 700);
  }, []);

  useEffect(() => {
    const t = setTimeout(startGlitch, delay);
    return () => clearTimeout(t);
  }, [startGlitch, delay]);

  const glitchChar = (ch: string) => {
    if (ch === ' ' || ch === '\n') return ch;
    return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
  };

  const glitched = glitching
    ? text.split('').map(glitchChar).join('')
    : text;

  return (
    <span
      className={`inline-block relative ${className}`}
      onMouseEnter={startGlitch}
      style={{ display: 'inline-block' }}
    >
      {glitched}
      <span
        className="absolute inset-0 text-transparent bg-clip-text"
        style={{
          backgroundImage:
            'linear-gradient(90deg, #6852EB, #E08A7C, #F5B942)',
          backgroundSize: '200% auto',
          WebkitBackgroundClip: 'text',
          clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0% 100%)',
          mixBlendMode: 'difference',
          opacity: glitching ? 1 : 0,
          transition: 'opacity 0.15s ease',
        }}
        aria-hidden="true"
      />
    </span>
  );
};

interface RevealOnScrollProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

const RevealOnScroll: React.FC<RevealOnScrollProps> = ({
  children,
  className = '',
  delay = 0,
  y = 40,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setVisible(true), delay);
        }
      },
      { threshold: 0.12 },
    );
    const el = ref.current;
    if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      className={`reveal-wrapper transition-all duration-1000 ${className}`}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible
          ? 'translateY(0) scale(1)'
          : `translateY(${y}px) scale(0.92)`,
        transitionDelay: visible ? `${delay}ms` : '0ms',
      }}
    >
      {children}
    </div>
  );
};

interface Card3DTiltProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  onClick?: () => void;
}

const Card3DTilt: React.FC<Card3DTiltProps> = ({
  children,
  className = '',
  intensity = 12,
  onClick,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMove = useCallback(
    (e: MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
      setPos({ x, y });
    },
    [],
  );

  const handleLeave = useCallback(() => setPos({ x: 0, y: 0 }), []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.addEventListener('mousemove', handleMove);
    el.addEventListener('mouseleave', handleLeave);
    return () => {
      el.removeEventListener('mousemove', handleMove);
      el.removeEventListener('mouseleave', handleLeave);
    };
  }, [handleMove, handleLeave]);

  const rotateX = -pos.y * intensity;
  const rotateY = pos.x * intensity;

  return (
    <div
      ref={ref}
      className={`relative group transition-transform duration-100 ease-out ${className}`}
      onClick={onClick}
      style={{
        transform: `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1, 1, 1)`,
        transformOrigin: 'center',
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      {children}
    </div>
  );
};

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  strength = 0.5,
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMove = useCallback(
    (e: MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * strength;
      const y = (e.clientY - rect.top - rect.height / 2) * strength;
      setPos({ x, y });
    },
    [strength],
  );

  const handleLeave = useCallback(() => setPos({ x: 0, y: 0 }), []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.addEventListener('mousemove', handleMove);
    el.addEventListener('mouseleave', handleLeave);
    return () => {
      el.removeEventListener('mousemove', handleMove);
      el.removeEventListener('mouseleave', handleLeave);
    };
  }, [handleMove, handleLeave]);

  return (
    <button
      ref={ref}
      className={`relative transition-transform duration-100 ease-out ${className}`}
      style={{
        transform: `translate(${pos.x}px, ${pos.y}px)`,
      }}
    >
      {children}
    </button>
  );
};

interface PageWarpProps {
  children: React.ReactNode;
}

const PageWarp: React.FC<PageWarpProps> = ({ children }) => {
  const [scrollY, setScrollY] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => setScrollY(window.scrollY));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Warp scale & skew based on scroll velocity — creates a stretch feeling
  // Clamp on mobile (<768px) so it never causes horizontal overflow or sideways scrolling
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const scale = isMobile ? 1 : 1 + Math.min(scrollY * 0.00015, 0.06);
  const skewY = isMobile ? 0 : Math.sin(scrollY * 0.002) * 1.5;

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{
        transform: `scale(${scale}) skewY(${skewY}deg)`,
        transformOrigin: 'top center',
        transition: 'transform 0.05s linear',
        maxWidth: '100%',
        overflow: 'hidden',
      }}
    >
      {children}
    </div>
  );
};

interface GlowOrbProps {}

const GlowOrb: React.FC<GlowOrbProps> = () => {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <div
      className="fixed pointer-events-none z-[-5] rounded-full blur-[120px]"
      style={{
        left: pos.x,
        top: pos.y,
        width: '600px',
        height: '600px',
        background: 'radial-gradient(circle, rgba(104,82,235,0.25) 0%, transparent 70%)',
        transform: 'translate(-50%, -50%)',
        transition: 'left 0.1s ease, top 0.1s ease',
      }}
      aria-hidden="true"
    />
  );
};

interface SectionWipeProps {
  children: React.ReactNode;
  className?: string;
}

const SectionWipe: React.FC<SectionWipeProps> = ({
  children,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [wiped, setWiped] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setWiped(true);
        }
      },
      { threshold: 0.05 },
    );
    const el = ref.current;
    if (el) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      style={{ transform: wiped ? 'none' : 'translateY(100%)' }}
    >
      <div
        className="absolute inset-0 z-0 bg-[#070609] skew-y-[-3deg] transform-origin-[left]"
        style={{
          transformOrigin: 'left bottom',
          transform: wiped ? 'scaleX(0)' : 'scaleX(1)',
          transition: 'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        aria-hidden="true"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
};

/**
 * CrazyTransitions — root wrapper. Apply glitch/reveal/tilt/magnetic
 * opt-in via child components above. Wrap your page with PageWarp
 * for the full-body scroll warp effect.
 */
export {
  GlitchText,
  RevealOnScroll,
  Card3DTilt,
  MagneticButton,
  PageWarp,
  GlowOrb,
  SectionWipe,
};

// No default export — use named exports instead

