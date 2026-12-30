import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronRight, Play, RefreshCw, Sparkles, Heart } from 'lucide-react';
import { Book } from '../types';
import { LiquidHeartButton, SquashToggle, ProgressActionButton } from './MotionPrimitives';
import { Card3DTilt } from './CrazyTransitions';

const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const CLUE_SETS: string[][] = [
  ['Snowbound', 'Unreliable Narrator', '19th Century'],
  ['Outer Space', 'AI Consciousness', 'Dystopia'],
  ['Haunted Manor', 'Family Secrets', 'Gothic'],
  ['High Seas', 'Buried Treasure', 'Adventure'],
  ['Academy', 'Forbidden Knowledge', 'Dark Academia'],
  ['Noir City', 'Femme Fatale', 'Classic Mystery'],
  ['Mythic Realm', 'Gods & Monsters', 'Mythology'],
  ['Cyber Streets', 'Neon Rain', 'Cyberpunk'],
];

interface BlindDateBentoProps {
  books: Book[];
  mode: 'light' | 'dark';
  onReadPdf: (b: Book) => void;
  onToggleFavorite: (bookId: string) => void;
  className?: string;
}

export const BlindDateBento: React.FC<BlindDateBentoProps> = ({
  books,
  mode,
  onReadPdf,
  onToggleFavorite,
  className = '',
}) => {
  const [wrapped, setWrapped] = useState(true);
  const [revealedBook, setRevealedBook] = useState<Book | null>(null);
  const [particles, setParticles] = useState<Array<{ x: number; y: number; color: string }>>([]);
  const [sealFracture, setSealFracture] = useState(false);

  const pickRandomBook = useCallback(() => {
    const idx = Math.floor(Math.random() * books.length);
    return books[idx];
  }, [books]);

  const handleBreakSeal = useCallback(() => {
    if (REDUCED) {
      setWrapped(false);
      setRevealedBook(pickRandomBook());
      return;
    }
    setSealFracture(true);
    const burst: Array<{ x: number; y: number; color: string }> = [];
    const colors = ['#E11D48', '#F43F5E', '#FBBF24', '#8B5CF6', '#38BDF8'];
    const centerX = typeof window !== 'undefined' ? window.innerWidth / 2 : 0;
    const centerY = typeof window !== 'undefined' ? window.innerHeight / 2 : 0;
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const distance = 40 + Math.random() * 120;
      burst.push({
        x: centerX + Math.cos(angle) * distance,
        y: centerY + Math.sin(angle) * distance,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
    setParticles(burst);
    setTimeout(() => {
      setWrapped(false);
      setRevealedBook(pickRandomBook());
    }, 500);
  }, [pickRandomBook]);

  const handleWrapAnother = useCallback(() => {
    setRevealedBook(null);
    setWrapped(true);
    setSealFracture(false);
    setParticles([]);
  }, []);

  useEffect(() => {
    if (!REDUCED && particles.length > 0) {
      const t = setTimeout(() => setParticles([]), 900);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [particles]);

  const parcelBg = mode === 'dark'
    ? 'linear-gradient(135deg, #070609 0%, #111015 40%, #070609 100%)'
    : 'linear-gradient(135deg, #F4F2ED 0%, #EBE8E0 40%, #F4F2ED 100%)';

  const textColor = mode === 'dark' ? '#F8F9F4' : '#141318';
  const clues = wrapped ? CLUE_SETS[Math.floor(Math.random() * CLUE_SETS.length)] : [];

  return (
    <section className={`relative min-w-0 overflow-x-hidden ${className}`}>
      <Card3DTilt intensity={10} className="cursor-pointer min-w-0" onClick={handleBreakSeal}>
        <div
          className="relative overflow-hidden rounded-[28px] border p-1 min-w-0"
          style={{
            background: parcelBg,
            borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC',
            transform: sealFracture ? 'scale(0.95)' : 'scale(1)',
            transition: 'transform 500ms',
          }}
        >
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-black/30" />
            <div className="absolute top-0 left-1/2 w-[2px] h-full bg-black/30" />
          </div>

          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-24 h-24 rounded-full border-4 flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: '#E11D48',
              borderColor: mode === 'dark' ? '#FFFFFF' : '#141318',
              boxShadow: sealFracture ? 'none' : '0 0 24px rgba(225, 29, 72, 0.6)',
              transform: sealFracture ? 'scale(0.6) rotate(15deg)' : 'scale(1)',
              transition: 'all 500ms',
            }}
            aria-label="Break wax seal"
          >
            <div className="w-12 h-12 rounded-full border-2 border-white/20 flex items-center justify-center text-[#F8F9F4] text-xs font-bold font-mono uppercase tracking-wider">
              Ω
            </div>
          </div>

          {!wrapped && revealedBook ? (
            <div className="relative z-20 p-6 pt-24 h-full flex flex-col min-w-0">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#E11D48] flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-white" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#E11D48] tracking-tight">
                    Mystery Revealed
                  </h3>
                </div>
                <button type="button" onClick={handleWrapAnother} className="text-xs font-medium text-[#E11D48] hover:underline whitespace-nowrap shrink-0">
                  <RefreshCw className="w-3 h-3 mr-1" aria-hidden="true" />
                  Wrap Another
                </button>
              </div>

              {revealedBook.image && (
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden border border-white/10 mb-4 flex-shrink-0">
                  <img src={revealedBook.image} alt={revealedBook.title} className="w-full h-full object-cover" loading="lazy" />
                  <div className="card-scrim" />
                </div>
              )}

              <h3 className="font-display text-xl font-bold text-[#F8F9F4] leading-tight mb-2 line-clamp-2">{revealedBook.title}</h3>
              <p className="text-[#B2B0C2] text-sm italic line-clamp-1 mb-3">by {revealedBook.author}</p>
              <p className="text-[#9E9CAC] text-xs leading-relaxed line-clamp-3 mb-4 flex-1">{revealedBook.description}</p>

              <div className="flex items-center justify-between mb-4">
                <LiquidHeartButton isFilled={false} size={20} onToggle={() => onToggleFavorite(revealedBook.id)} className="shrink-0" />
                <span className="font-mono text-xs font-bold text-[#F5B942] numeric whitespace-nowrap">{revealedBook.pageCount} Pages</span>
              </div>

              <button type="button" onClick={(e) => { e.stopPropagation(); onReadPdf(revealedBook); }} className="w-full py-3 rounded-xl bg-[#6852EB] text-xs font-bold text-white uppercase tracking-wider hover:bg-[#5B46D4] transition-colors whitespace-nowrap shadow-[var(--shadow-violet)]">
                Read Now <Play className="w-3 h-3 ml-1" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="relative z-20 p-6 pt-24 h-full flex flex-col items-center text-center min-w-0">
              <div className="flex gap-2 justify-center mb-6">
                {clues.map((clue, i) => (
                  <span key={i} className="px-2.5 py-0.5 rounded-full border text-[10px] font-medium whitespace-nowrap shrink-0"
                    style={{
                      borderColor: mode === 'dark' ? 'rgba(255,255,255,0.20)' : '#DCD8CC',
                      color: mode === 'dark' ? '#B2B0C2' : '#474552',
                      backgroundColor: mode === 'dark' ? '#1A1821' : '#F5F4F0',
                    }}
                  >
                    {clue}
                  </span>
                ))}
              </div>
              <div className="text-xs font-mono text-[#F5B942] numeric whitespace-nowrap mb-8 opacity-60">
                {Math.floor(Math.random() * 400) + 200} Pages
              </div>
              <button type="button" onClick={handleBreakSeal} className="w-full py-3.5 rounded-full border-2 border-[#E11D48] bg-[#E11D48] text-xs font-bold text-white uppercase tracking-wider transition-all duration-300 hover:scale-[1.02] whitespace-nowrap shrink-0 shadow-[0_0_20px_rgba(225,29,72,0.4)]">
                <Heart className="w-4 h-4 mr-2" aria-hidden="true" />
                Break Seal &amp; Reveal
              </button>
            </div>
          )}
        </div>
      </Card3DTilt>
    </section>
  );
};
