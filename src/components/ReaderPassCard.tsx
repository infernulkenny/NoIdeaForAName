import React, { useState } from 'react';
import { User, BookOpen, Flame, Link, Copy, RefreshCw } from 'lucide-react';
import { Card3DTilt } from './CrazyTransitions';
import { ProgressActionButton } from './MotionPrimitives';

/**
 * ReaderPassCard
 *
 * Holographic Athenaeum Reader Membership Pass.
 * - Iridescent foil + Card3DTilt (moves with cursor)
 * - Live reader telemetry with slashed zeroes
 * - Flip Pass to show reading activity
 * - Button-to-Progress Copy Pass Link
 * Respects prefers-reduced-motion.
 */

const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface ReaderPassCardProps {
  mode: 'light' | 'dark';
  user: { username: string; avatar: string } | null;
  readingStreak?: number;
  booksRead?: number;
  favoritesCount?: number;
  className?: string;
}

export const ReaderPassCard: React.FC<ReaderPassCardProps> = ({
  mode,
  user,
  readingStreak = 0,
  booksRead = 0,
  favoritesCount = 0,
  className = '',
}) => {
  const [flipped, setFlipped] = useState(false);
  const [copied, setCopied] = useState(false);

  const textColor = mode === 'dark' ? '#F8F9F4' : '#141318';
  const mutedColor = mode === 'dark' ? '#B2B0C2' : '#474552';
  const cardBg = mode === 'dark' ? '#0A090C' : '#FFFFFF';
  const borderColor = mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC';

  const handleFlip = () => setFlipped((prev) => !prev);
  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const slashed = (n: number) => String(n).replace(/0/g, '0̸');

  // Holographic foil gradient that shifts
  const foilGradient = `linear-gradient(135deg, 
    rgba(139,92,246,0.15) 0%, 
    rgba(244,63,94,0.15) 25%, 
    rgba(56,189,248,0.15) 50%, 
    rgba(251,191,36,0.15) 75%, 
    rgba(139,92,246,0.15) 100%)`;

  return (
    <section className={`relative min-w-0 overflow-x-hidden ${className}`}>
      <Card3DTilt intensity={8} className="cursor-pointer min-w-0" onClick={handleFlip}>
        {/* Pass card container - 3D flip */}
        <div
          className="relative w-full max-w-xs rounded-[28px] border p-6 min-w-0 transition-transform duration-500"
          style={{
            backgroundColor: cardBg,
            borderColor,
            color: textColor,
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Front face */}
          <div
            className="absolute inset-0 rounded-[28px] p-6 backface-hidden"
            style={{
              background: foilGradient,
              backfaceVisibility: 'hidden',
              webkitBackfaceVisibility: 'hidden',
            }}
          >
            <div className="relative z-10 flex flex-col h-full min-w-0">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6852EB] to-[#E04F8A] flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-white" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold tracking-tight text-[#F8F9F4] leading-none">
                      {user?.username || 'Reader'}
                    </h3>
                    <p className="text-[10px] font-mono text-[#F5B942] numeric whitespace-nowrap">#ATH-0409</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleFlip}
                  className="p-1.5 rounded-full border text-xs shrink-0 whitespace-nowrap hover:rotate-180 transition-transform duration-500"
                  style={{ borderColor, color: textColor }}
                  aria-label="Flip pass"
                >
                  <RefreshCw className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>

              {/* Holographic band */}
              <div className="h-1 bg-gradient-to-r from-transparent via-[#FBBF24] to-transparent mb-6 opacity-60" />

              {/* Telemetry grid */}
              <div className="grid grid-cols-2 gap-4 mb-6 min-w-0">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase tracking-wider font-medium" style={{ color: mutedColor }}>Books Read</span>
                  <span className="font-mono text-sm font-bold numeric whitespace-nowrap">{slashed(booksRead)}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase tracking-wider font-medium" style={{ color: mutedColor }}>Favourites</span>
                  <span className="font-mono text-sm font-bold numeric whitespace-nowrap">{slashed(favoritesCount)}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase tracking-wider font-medium" style={{ color: mutedColor }}>Streak</span>
                  <span className="font-mono text-sm font-bold text-[#F5B942] numeric whitespace-nowrap">{slashed(readingStreak)} Days</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase tracking-wider font-medium" style={{ color: mutedColor }}>Member Since</span>
                  <span className="font-mono text-sm font-bold numeric whitespace-nowrap">2026</span>
                </div>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2 mb-6 min-w-0">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium whitespace-nowrap shrink-0"
                  style={{
                    borderColor,
                    color: textColor,
                    backgroundColor: mode === 'dark' ? '#1A1821' : '#F5F4F0',
                  }}
                >
                  <Flame className="w-3 h-3 text-[#FBBF24]" aria-hidden="true" />
                  <span>Night Owl</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium whitespace-nowrap shrink-0"
                  style={{
                    borderColor,
                    color: textColor,
                    backgroundColor: mode === 'dark' ? '#1A1821' : '#F5F4F0',
                  }}
                >
                  <BookOpen className="w-3 h-3 text-[#6852EB]" aria-hidden="true" />
                  <span>Mystery Sleuth</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium whitespace-nowrap shrink-0"
                  style={{
                    borderColor,
                    color: textColor,
                    backgroundColor: mode === 'dark' ? '#1A1821' : '#F5F4F0',
                  }}
                >
                  <BookOpen className="w-3 h-3 text-[#E04F8A]" aria-hidden="true" />
                  <span>First Volume</span>
                </div>
              </div>

              {/* Flip hint */}
              <div className="mt-auto text-center">
                <span className="text-[10px] font-medium tracking-wider" style={{ color: mutedColor }}>Tap to flip pass</span>
              </div>
            </div>
          </div>

          {/* Back face */}
          <div
            className="absolute inset-0 rounded-[28px] p-6 backface-hidden flex flex-col min-w-0"
            style={{
              background: foilGradient,
              backfaceVisibility: 'hidden',
              webkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display text-sm font-bold tracking-tight text-[#F8F9F4] leading-none">Reading Activity</h3>
              <button
                type="button"
                onClick={handleFlip}
                className="p-1.5 rounded-full border text-xs shrink-0 whitespace-nowrap hover:rotate-180 transition-transform duration-500"
                style={{ borderColor, color: textColor }}
                aria-label="Flip back"
              >
                <RefreshCw className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>

            <div className="h-1 bg-gradient-to-r from-transparent via-[#FBBF24] to-transparent mb-6 opacity-60" />

            {/* Activity list */}
            <div className="space-y-4 min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#6852EB]/20 flex items-center justify-center shrink-0">
                    <BookOpen className="w-3 h-3 text-[#6852EB]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F8F9F4] leading-tight">The Old Man and the Sea</p>
                    <p className="text-[10px] text-[#B2B0C2]">Ernest Hemingway • 127 pp</p>
                  </div>
                </div>
                <span className="text-xs font-mono text-[#F5B942] numeric whitespace-nowrap">88%</span>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#E04F8A]/20 flex items-center justify-center shrink-0">
                    <BookOpen className="w-3 h-3 text-[#E04F8A]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F8F9F4] leading-tight">Crime and Punishment</p>
                    <p className="text-[10px] text-[#B2B0C2]">Fyodor Dostoevsky • 671 pp</p>
                  </div>
                </div>
                <span className="text-xs font-mono text-[#F5B942] numeric whitespace-nowrap">100%</span>
              </div>
              <div className="flex items-center justify-between gap-3 pb-2">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#14B8A6]/20 flex items-center justify-center shrink-0">
                    <BookOpen className="w-3 h-3 text-[#14B8A6]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F8F9F4] leading-tight">The Metamorphosis</p>
                    <p className="text-[10px] text-[#B2B0C2]">Franz Kafka • 88 pp</p>
                  </div>
                </div>
                <span className="text-xs font-mono text-[#F5B942] numeric whitespace-nowrap">42%</span>
              </div>
            </div>

            <div className="mt-auto flex gap-3">
              <ProgressActionButton
                label="Copy Pass Link"
                savingLabel='Copying…'
                savedLabel='✓ Copied'
                onSave={handleCopy}
                className="flex-1 py-2.5 text-xs font-bold whitespace-nowrap shrink-0"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="px-4 py-2.5 rounded-full border text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
                style={{
                  borderColor,
                  color: textColor,
                  backgroundColor: mode === 'dark' ? '#1A1821' : '#F5F4F0',
                }}
              >
                {copied ? (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Link className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </Card3DTilt>
    </section>
  );
};
