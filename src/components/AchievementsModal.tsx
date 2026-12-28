import React from 'react';
import { UserAccount, IssuedBook, BookNote, Badge } from '../types';
import { Award, Flame, BookOpen, Lock, CheckCircle2, Shield, Sparkles, X, Zap, Skull, Clock } from 'lucide-react';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
  issuedBooks: IssuedBook[];
  notes: BookNote[];
}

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
  let levelBadgeIcon = '🕯️';
  let nextLevelXp = 300;

  if (totalXp >= 2000) {
    levelName = 'Level 5: Arch-Librarian of the Shadow Realm';
    levelBadgeIcon = '👑';
    nextLevelXp = 5000;
  } else if (totalXp >= 1000) {
    levelName = 'Level 4: Vault Guardian';
    levelBadgeIcon = '🗝️';
    nextLevelXp = 2000;
  } else if (totalXp >= 500) {
    levelName = 'Level 3: Midnight Scholar';
    levelBadgeIcon = '🦉';
    nextLevelXp = 1000;
  } else if (totalXp >= 200) {
    levelName = 'Level 2: Crypt Scribe';
    levelBadgeIcon = '📜';
    nextLevelXp = 500;
  }

  const levelProgressPercent = Math.min(Math.round((totalXp / nextLevelXp) * 100), 100);

  const BADGES: Badge[] = [
    {
      id: 'badge-initiate',
      title: "Raven's Initiate",
      description: 'Issue your first manuscript from the Gothic Vault.',
      icon: '🦅',
      unlocked: issuedCount > 0,
      progress: `${Math.min(issuedCount, 1)} / 1 Issued`,
    },
    {
      id: 'badge-decipherer',
      title: 'Decipherer of Shadows',
      description: 'Solve at least one encrypted gothic cryptogram.',
      icon: '📜',
      unlocked: solvedCount > 0,
      progress: `${solvedCount} / 1 Solved`,
    },
    {
      id: 'badge-vaultmaster',
      title: 'Vault Master',
      description: 'Inscribe a secret discount token to unlock vault privileges.',
      icon: '🔑',
      unlocked: Boolean(hasDiscount),
      progress: hasDiscount ? 'Token Unlocked' : '0 / 1 Token',
    },
    {
      id: 'badge-scribe',
      title: 'Scribe of Shadows',
      description: 'Inscribe personal analytical notes into the Scriptorium.',
      icon: '📝',
      unlocked: notesCount > 0,
      progress: `${notesCount} / 1 Note`,
    },
    {
      id: 'badge-scholar',
      title: 'Midnight Scholar',
      description: 'Issue or read a manuscript during nocturnal hours.',
      icon: '🕯️',
      unlocked: true,
      progress: 'Unlocked',
    },
    {
      id: 'badge-oracle',
      title: "Oracle's Chosen",
      description: 'Complete the Oracle Sorting Ceremony to discover your reading soul.',
      icon: '🔮',
      unlocked: Boolean(user),
      progress: user ? 'Initiated' : 'Pending',
    },
    {
      id: 'badge-trivia-master',
      title: 'Trivia Duel Master',
      description: 'Score 50+ points in the Crazy Gothic Trivia Arena.',
      icon: '⚡',
      unlocked: quizHighScore >= 50,
      progress: quizHighScore >= 50 ? `${quizHighScore} PTS` : 'Score 50 PTS',
    },
    {
      id: 'badge-villain-soul',
      title: 'Dark Character Alignment',
      description: 'Discover your Gothic Villain Soulmate in the Crazy Quiz Arena.',
      icon: '💀',
      unlocked: Boolean(villainResult),
      progress: villainResult ? villainResult : 'Unmatched',
    },
    {
      id: 'badge-focus-reader',
      title: 'Nocturnal Focus Reader',
      description: 'Log at least 30 focus minutes in the Reading Timer.',
      icon: '⏱️',
      unlocked: readMins >= 30,
      progress: `${readMins} / 30 Mins`,
    },
    {
      id: 'badge-streak-flame',
      title: 'Keeper of the Flame',
      description: 'Maintain a reading streak of 3+ days.',
      icon: '🔥',
      unlocked: streakDays >= 3,
      progress: `${streakDays} / 3 Days`,
    },
    {
      id: 'badge-collector',
      title: 'Athenaeum Collector',
      description: 'Issue 3 or more manuscripts to your personal vault.',
      icon: '📚',
      unlocked: issuedCount >= 3,
      progress: `${issuedCount} / 3 Issued`,
    },
    {
      id: 'badge-arch-librarian',
      title: 'Arch-Librarian Status',
      description: 'Reach 1,000+ Scholar XP points.',
      icon: '👑',
      unlocked: totalXp >= 1000,
      progress: `${totalXp} / 1000 XP`,
    },
  ];

  const unlockedCount = BADGES.filter((b) => b.unlocked).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--border-subtle)] p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-400" />
            <h3 className="font-serif text-lg font-bold text-[var(--text-primary)]">
              Scholar's Badges & Level Rank
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-purple-400 hover:bg-purple-900/40 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scholar XP & Level Rank Bar */}
        <div className="rounded-xl border border-amber-900/40 bg-gradient-to-r from-purple-950/60 via-amber-950/20 to-black p-4 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{levelBadgeIcon}</span>
              <div>
                <h4 className="font-serif text-sm font-bold text-amber-300">{levelName}</h4>
                <span className="text-[10px] text-purple-300/80 font-mono">Total Scholar XP: {totalXp} PTS</span>
              </div>
            </div>
            <span className="font-mono text-xs text-amber-400 font-bold">{levelProgressPercent}% XP</span>
          </div>

          <div className="w-full h-2 rounded-full bg-purple-950 border border-purple-800/40 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-500"
              style={{ width: `${levelProgressPercent}%` }}
            />
          </div>
        </div>

        {/* Stats Dashboard Bar */}
        <div className="grid grid-cols-4 gap-2 rounded-xl border border-purple-900/40 bg-purple-950/20 p-3 text-center">
          <div>
            <div className="flex items-center justify-center gap-1 text-amber-400 font-serif text-base font-bold">
              <Flame className="h-4 w-4 fill-amber-400" />
              {streakDays}d
            </div>
            <span className="text-[9px] text-purple-400 uppercase tracking-wider">Streak</span>
          </div>

          <div>
            <div className="flex items-center justify-center gap-1 text-purple-300 font-serif text-base font-bold">
              <BookOpen className="h-4 w-4" />
              {issuedCount}
            </div>
            <span className="text-[9px] text-purple-400 uppercase tracking-wider">Issued</span>
          </div>

          <div>
            <div className="flex items-center justify-center gap-1 text-indigo-400 font-serif text-base font-bold">
              <Zap className="h-4 w-4" />
              {quizHighScore}
            </div>
            <span className="text-[9px] text-purple-400 uppercase tracking-wider">Quiz High</span>
          </div>

          <div>
            <div className="flex items-center justify-center gap-1 text-emerald-400 font-serif text-base font-bold">
              <Award className="h-4 w-4" />
              {unlockedCount}/{BADGES.length}
            </div>
            <span className="text-[9px] text-purple-400 uppercase tracking-wider">Badges</span>
          </div>
        </div>

        {/* Badges Grid */}
        <div className="max-h-[45vh] overflow-y-auto pr-1 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {BADGES.map((badge) => (
            <div
              key={badge.id}
              className={`flex items-start gap-3 rounded-xl border p-3 transition-all ${
                badge.unlocked
                  ? 'border-purple-500/60 bg-gradient-to-br from-purple-950/50 to-indigo-950/30 text-purple-100 shadow-md shadow-purple-950/50'
                  : 'border-purple-900/30 bg-purple-950/10 text-purple-400/60 opacity-60'
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-800/40 bg-purple-900/40 text-xl">
                {badge.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif text-xs font-bold text-purple-100">
                    {badge.title}
                  </h4>
                  {badge.unlocked ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-purple-400/60" />
                  )}
                </div>
                <p className="mt-1 text-[11px] leading-tight text-purple-300/80">
                  {badge.description}
                </p>
                <div className="mt-2 text-[10px] font-semibold text-purple-400">
                  {badge.progress}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

