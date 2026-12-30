import React, { useEffect, useRef, useState } from 'react';

/**
 * MountainBackground
 *
 * A monochrome black & white mountain range that sits behind the page content.
 * Layers move at different speeds as the user scrolls down (parallax), creating
 * a sense of depth. Respects prefers-reduced-motion.
 */
export const MountainBackground: React.FC = () => {
  const [scrollY, setScrollY] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      rafRef.current = requestAnimationFrame(() => {
        setScrollY(window.scrollY);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Parallax offsets — each layer moves a fraction of scrollY downwards
  const farOffset = reducedMotion ? 0 : scrollY * 0.10;
  const midOffset = reducedMotion ? 0 : scrollY * 0.25;
  const nearOffset = reducedMotion ? 0 : scrollY * 0.45;

  return (
    <div className="fixed inset-0 z-[-10] w-full h-full overflow-hidden pointer-events-none" aria-hidden="true">
      {/* Distant mountain range — lightest gray, slowest parallax */}
      <svg
        className="absolute bottom-0 left-0 w-full h-full"
        viewBox="0 0 1920 600"
        preserveAspectRatio="xMidMax meet"
        style={{
          transform: `translateY(${farOffset}px)`,
          transition: reducedMotion ? 'none' : 'transform 0.1s linear',
        }}
      >
        <defs>
          <linearGradient id="mountain-far-gradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#e5e5e5" />
            <stop offset="100%" stopColor="#b0b0b0" />
          </linearGradient>
        </defs>
        <path
          d="M0,480 c 0,0 120,-60 240,0 c 0,0 120,-100 240,0 c 0,0 120,-50 240,0 c 0,0 120,-80 240,0 c 0,0 120,-40 240,0 c 0,0 120,-70 240,0 c 0,0 120,-30 240,0 c 0,0 120,-60 240,0 c 0,0 120,-50 240,0 c 0,0 120,-40 240,0 L1920,600 L0,600 Z"
          fill="url(#mountain-far-gradient)"
          opacity="0.55"
        />
      </svg>

      {/* Middle mountain range — mid gray, medium parallax */}
      <svg
        className="absolute bottom-0 left-0 w-full h-full"
        viewBox="0 0 1920 560"
        preserveAspectRatio="xMidMax meet"
        style={{
          transform: `translateY(${midOffset}px)`,
          transition: reducedMotion ? 'none' : 'transform 0.1s linear',
        }}
      >
        <defs>
          <linearGradient id="mountain-mid-gradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#a8a8a8" />
            <stop offset="100%" stopColor="#7a7a7a" />
          </linearGradient>
        </defs>
        <path
          d="M0,460 c 0,0 100,-70 200,0 c 0,0 100,-110 200,0 c 0,0 100,-60 200,0 c 0,0 100,-90 200,0 c 0,0 100,-50 200,0 c 0,0 100,-80 200,0 c 0,0 100,-40 200,0 c 0,0 100,-70 200,0 c 0,0 100,-60 200,0 c 0,0 100,-50 200,0 c 0,0 100,-40 200,0 L1920,560 L0,560 Z"
          fill="url(#mountain-mid-gradient)"
          opacity="0.65"
        />
      </svg>

      {/* Near mountain range — darkest gray/black, fastest parallax */}
      <svg
        className="absolute bottom-0 left-0 w-full h-full"
        viewBox="0 0 1920 520"
        preserveAspectRatio="xMidMax meet"
        style={{
          transform: `translateY(${nearOffset}px)`,
          transition: reducedMotion ? 'none' : 'transform 0.1s linear',
        }}
      >
        <defs>
          <linearGradient id="mountain-near-gradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#888888" />
            <stop offset="100%" stopColor="#4a4a4a" />
          </linearGradient>
        </defs>
        <path
          d="M0,440 c 0,0 80,-80 160,0 c 0,0 80,-120 160,0 c 0,0 80,-70 160,0 c 0,0 80,-100 160,0 c 0,0 80,-60 160,0 c 0,0 80,-90 160,0 c 0,0 80,-50 160,0 c 0,0 80,-80 160,0 c 0,0 80,-70 160,0 c 0,0 80,-60 160,0 c 0,0 80,-50 160,0 L1920,520 L0,520 Z"
          fill="url(#mountain-near-gradient)"
          opacity="0.75"
        />
      </svg>

      {/* White highlight ridge on the near range for contrast */}
      <svg
        className="absolute bottom-0 left-0 w-full h-full"
        viewBox="0 0 1920 520"
        preserveAspectRatio="xMidMax meet"
        style={{
          transform: `translateY(${nearOffset * 0.9}px)`,
          transition: reducedMotion ? 'none' : 'transform 0.1s linear',
        }}
      >
        <path
          d="M0,440 c 0,0 80,-80 160,0 c 0,0 80,-120 160,0 c 0,0 80,-70 160,0 c 0,0 80,-100 160,0 c 0,0 80,-60 160,0 c 0,0 80,-90 160,0 c 0,0 80,-50 160,0 c 0,0 80,-80 160,0 c 0,0 80,-70 160,0 c 0,0 80,-60 160,0 c 0,0 80,-50 160,0 L1920,520 L0,520 Z"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinejoin="round"
          opacity="0.35"
        />
      </svg>
    </div>
  );
};
