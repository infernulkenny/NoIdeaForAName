import React from 'react';
import { UserAccount, IssuedBook, BookNote } from '../types';
import {
  Award, Flame, BookOpen, Lock, CheckCircle2, Shield, Sparkles, X, Zap, Skull, Clock,
  Trophy, Crown, Moon, Star, PenTool,
} from 'lucide-react';
import { Numeric } from './ui/Numeric';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
  issuedBooks: IssuedBook[];
  notes: BookNote[];
}

const BADGE_GLYPH: Record<string, React.ElementType> = {
  'badge-initiate': BookOpen,
  'badge-decipherer': KeyIcon,
  'badge-vaultmaster': KeyIcon,
  'badge-scribe': PenTool,
  'badge-scholar': Moon,
  'badge-oracle': Sparkles,
  'badge-trivia-master': Trophy,
  'badge-villain-soul': Skull,
  'badge-focus-reader': Clock,
  'badge-streak-flame': Flame,
  'badge-collector': BookOpen,
  'badge-arch-librarian': Crown,
};

import { Key as KeyIcon } from 'lucide-react';

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  isOpen,
  onClose,
  user,
  issuedBooks,
  notes,
}) => {
  if (!isOpen) return null;

  const solvedCount = user?.solvedCiphers?.length || 0;
  const issuedCount = issuedBooks.length;
  const notesCount = notes.length;
  const hasDiscount = user && user.discountRate < 1.0;
  const quizHighScore = user?.quizHighScore || 0;
  const villainResult = user?.villainResult;
  const streakDays = user?.readingStreak || 3;
  const readMins = user?.readMinutesTotal || 120;

  // XP calculation
  const totalXp = (user?.xp || 0) + (issuedCount * 50) + (solvedCount * 100) + (notesCount * 30) + (quizHighScore * 5);

  // Level ranks
  let levelName = 'Level 1: Novice Neophyte';
  let levelGlyph: React.ElementType = Shield;
  let nextLevelXp = 300;

  if (totalXp >= 2000) {
    levelName = 'Level 5: Arch-Librarian of the Shadow Realm';
    levelGlyph = Crown;
    nextLevelXp = 5000;
  } else if (totalXp >= 1000) {
    levelName = 'Level 4: Vault Guardian';
    levelGlyph = KeyIcon;
    nextLevelXp = 2000;
  } else if (totalXp >= 500) {
    levelName = 'Level 3: Midnight Scholar';
    levelGlyph = Star;
    nextLevelXp = 1000;
  } else if (totalXp >= 200) {
    levelName = 'Level 2: Crypt Scribe';
    levelGlyph = BookOpen;
    nextLevelXp = 500;
  }

  const levelProgressPercent = Math.min(Math.round((totalXp / nextLevelXp) * 100), 100);

  const BADGES: Array<{
    id: string;
    title: string;
    description: string;
    unlocked: boolean;
    progress: string;
  }> = [
    {
      id: 'badge-initiate',
      title: "Raven's Initiate",
      description: 'Issue your first manuscript from the Gothic Vault.',
      unlocked: issuedCount > 0,
      progress: `${Math.min(issuedCount, 1)} / 1 Issued`,
    },
    {
      id: 'badge-decipherer',
      title: 'Decipherer of Shadows',
      description: 'Solve at least one encrypted gothic cryptogram.',
      unlocked: solvedCount > 0,
      progress: `${solvedCount} / 1 Solved`,
    },
    {
      id: 'badge-vaultmaster',
      title: 'Vault Master',
      description: 'Inscribe a secret discount token to unlock vault privileges.',
      unlocked: Boolean(hasDiscount),
      progress: hasDiscount ? 'Token Unlocked' : '0 / 1 Token',
    },
    {
      id: 'badge-scribe',
      title: 'Scribe of Shadows',
      description: 'Inscribe personal analytical notes into the Scriptorium.',
      unlocked: notesCount > 0,
      progress: `${notesCount} / 1 Note`,
    },
    {
      id: 'badge-scholar',
      title: 'Midnight Scholar',
      description: 'Read a manuscript during nocturnal hours.',
      unlocked: true,
      progress: 'Unlocked',
    },
    {
      id: 'badge-oracle',
      title: "Oracle's Chosen",
      description: 'Complete the Oracle Sorting Ceremony.',
      unlocked: Boolean(user),
      progress: user ? 'Initiated' : 'Pending',
    },
    {
      id: 'badge-trivia-master',
      title: 'Trivia Duel Master',
      description: 'Score 50+ points in the Crazy Gothic Trivia Arena.',
      unlocked: quizHighScore >= 50,
      progress: quizHighScore >= 50 ? `${quizHighScore} PTS` : 'Score 50 PTS',
    },
    {
      id: 'badge-villain-soul',
      title: 'Dark Character Alignment',
      description: 'Discover your Gothic Villain Soulmate.',
      unlocked: Boolean(villainResult),
      progress: villainResult ? villainResult : 'Unmatched',
    },
    {
      id: 'badge-focus-reader',
      title: 'Nocturnal Focus Reader',
      description: 'Log at least 30 focus minutes in the Reading Timer.',
      unlocked: readMins >= 30,
      progress: `${readMins} / 30 Mins`,
    },
    {
      id: 'badge-streak-flame',
      title: 'Keeper of the Flame',
      description: 'Maintain a reading streak of 3+ days.',
      unlocked: streakDays >= 3,
      progress: `${streakDays} / 3 Days`,
    },
    {
      id: 'badge-collector',
      title: 'Athenaeum Collector',
      description: 'Issue 3 or more manuscripts to your personal vault.',
      unlocked: issuedCount >= 3,
      progress: `${issuedCount} / 3 Issued`,
    },
    {
      id: 'badge-arch-librarian',
      title: 'Arch-Librarian Status',
      description: 'Reach 1,000+ Scholar XP points.',
      unlocked: totalXp >= 1000,
      progress: `${totalXp} / 1000 XP`,
    },
  ];

  const unlockedCount = BADGES.filter((b) => b.unlocked).length;
  const LevelGlyph = levelGlyph;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--scrim)]">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-floating)] space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="surface-recessed p-1.5 rounded-[var(--radius-sm)] flex items-center justify-center">
              <Award className="w-5 h-5 text-[var(--accent-secondary-strong)]" aria-hidden="true" />
            </div>
            <h3 className="font-display text-title text-[var(--text-primary)] leading-none">
              Scholar's Badges &amp; Level Rank
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-[var(--radius-sm)] hover:bg-[var(--bg-recessed)] transition"
            aria-label="Close"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scholar XP & Level Rank Bar */}
        <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="surface p-2 rounded-[var(--radius-sm)] flex items-center justify-center shadow-[var(--shadow-raised)]">
                <LevelGlyph className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
              </div>
              <div>
                <h4 className="font-display text-title-sm text-[var(--text-primary)] leading-none">{levelName}</h4>
                <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">Total Scholar XP: <Numeric value={totalXp} /></span>
              </div>
            </div>
            <span className="font-mono numeric text-base font-semibold text-[var(--text-primary)]">{levelProgressPercent}% XP</span>
          </div>

          <div className="w-full h-2 rounded-[var(--radius-pill)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)] overflow-hidden shadow-[var(--shadow-pressed)] inset">
            <div
              className="h-full bg-[var(--accent-primary)] rounded-[var(--radius-pill)] transition-colors transition-transform transition-opacity duration-500"
              style={{ width: `${levelProgressPercent}%` }}
            />
          </div>
        </div>

        {/* Stats Dashboard Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[var(--space-sm)]">
          <div className="surface-recessed shadow-[var(--shadow-pressed)] p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] text-center">
            <div className="flex items-center justify-center gap-2 text-[var(--accent-secondary-strong)]">
              <Flame className="w-4 h-4" aria-hidden="true" />
              <span className="font-display text-title font-semibold">{streakDays}d</span>
            </div>
            <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] mt-1 uppercase tracking-wider whitespace-nowrap">Streak</p>
          </div>
          <div className="surface-recessed shadow-[var(--shadow-pressed)] p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] text-center">
            <div className="flex items-center justify-center gap-2 text-[var(--text-primary)]">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span className="font-display text-title font-semibold">{issuedCount}</span>
            </div>
            <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] mt-1 uppercase tracking-wider whitespace-nowrap">Issued</p>
          </div>
          <div className="surface-recessed shadow-[var(--shadow-pressed)] p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] text-center">
            <div className="flex items-center justify-center gap-2 text-[var(--accent-primary)]">
              <Trophy className="w-4 h-4" aria-hidden="true" />
              <span className="font-mono numeric text-base font-semibold">{quizHighScore}</span>
            </div>
            <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] mt-1 uppercase tracking-wider whitespace-nowrap">Quiz High</p>
          </div>
          <div className="surface-recessed shadow-[var(--shadow-pressed)] p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] text-center">
            <div className="flex items-center justify-center gap-2 text-[var(--text-secondary)]">
              <Award className="w-4 h-4" aria-hidden="true" />
              <span className="font-display text-title font-semibold">{unlockedCount}</span>
            </div>
            <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] mt-1 uppercase tracking-wider whitespace-nowrap">/{BADGES.length} Badges</p>
          </div>
        </div>

        {/* Badges Grid */}
        <div className="max-h-[44vh] overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-[var(--space-sm)]">
          {BADGES.map((badge) => {
            const Glyph = BADGE_GLYPH[badge.id] || BookOpen;
            return (
              <div
                key={badge.id}
                className={`surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border p-3 transition-colors transition-transform transition-opacity flex items-start gap-3 ${
                  badge.unlocked
                    ? 'border-[var(--border-hairline)]'
                    : 'border-[var(--border-hairline)]/50 opacity-80'
                }`}
              >
                <div className="surface-recessed p-1.5 rounded-[var(--radius-sm)] flex-shrink-0 shrink-0 text-center shadow-[var(--shadow-pressed)]">
                  <Glyph className={`w-5 h-5 ${badge.unlocked ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'}`} aria-hidden="true" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-title-sm text-[var(--text-primary)] leading-none">{badge.title}</h4>
                    {badge.unlocked ? (
                      <CheckCircle2 className="w-4 h-4 text-[var(--status-success)]" aria-hidden="true" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                    )}
                  </div>
                  <p className="mt-1 font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)] leading-relaxed">
                    {badge.description}
                  </p>
                  <div className="mt-2 font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">
                    {badge.progress}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

