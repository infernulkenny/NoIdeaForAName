import React, { useEffect, useRef } from 'react';

/**
 * SparkleTrail — leaves a trail of sparkles behind the cursor.
 * Disabled when prefers-reduced-motion is set.
 */
export const SparkleTrail: React.FC = () => {
  const rafRef = useRef<number | null>(null);
  const particlesRef = useRef<Array<{ x: number; y: number; life: number }>>([]);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (reducedMotion) return;

    const particles: Array<{ x: number; y: number; life: number }> = [];
    particlesRef.current = particles;

    const onMove = (e: MouseEvent) => {
      particles.push({ x: e.clientX, y: e.clientY, life: 100 });
    };
    window.addEventListener('mousemove', onMove);

    const tick = () => {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= 4;
        if (p.life <= 0) particles.splice(i, 1);
      }

      // Draw via DOM elements
      const container = document.getElementById('sparkle-container');
      if (container) {
        container.innerHTML = '';
        particles.forEach((p) => {
          const el = document.createElement('div');
          el.className = 'sparkle';
          el.style.left = `${p.x}px`;
          el.style.top = `${p.y}px`;
          el.style.opacity = String(p.life / 100);
          el.style.transform = `translate(-50%, -50%) scale(${p.life / 100})`;
          container.appendChild(el);
        });
      }

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [reducedMotion]);

  return <div id="sparkle-container" className="fixed inset-0 z-[9999] pointer-events-none" />;
};
