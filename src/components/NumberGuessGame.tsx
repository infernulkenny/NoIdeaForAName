import React, { useState, useEffect, useCallback } from 'react';
import { UserAccount } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { X, Zap, Target, Trophy, ArrowUp, ArrowDown, RotateCcw, Sparkles, Gift, HelpCircle, Star, Flame, Skull, Compass } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Numeric } from './ui/Numeric';

interface NumberGuessGameProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
  onAddCoins: (amount: number, reason?: string) => void;
  onUpdateUserStats: (xpGain: number) => void;
  onOpenAuth: () => void;
}

type Difficulty = 'easy' | 'medium' | 'hard' | 'insane';

interface DifficultyConfig {
  label: string;
  glyph: React.ElementType;
  range: number;
  maxGuesses: number;
  coinReward: number;
  xpReward: number;
  bonusPerGuessLeft: number;
  color: string;
}

const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  easy: {
    label: 'Apprentice',
    glyph: Target,
    range: 25,
    maxGuesses: 8,
    coinReward: 50,
    xpReward: 25,
    bonusPerGuessLeft: 10,
    color: 'border-[var(--status-success)] text-[var(--status-success)] bg-[var(--status-success-soft)]',
  },
  medium: {
    label: 'Scholar',
    glyph: Compass,
    range: 50,
    maxGuesses: 7,
    coinReward: 150,
    xpReward: 75,
    bonusPerGuessLeft: 25,
    color: 'border-[var(--accent-secondary-strong)] text-[var(--accent-secondary-strong)] bg-[var(--accent-secondary-soft)]',
  },
  hard: {
    label: 'Master',
    glyph: Flame,
    range: 100,
    maxGuesses: 6,
    coinReward: 350,
    xpReward: 200,
    bonusPerGuessLeft: 50,
    color: 'border-[var(--status-error)] text-[var(--status-error)] bg-[var(--status-error-soft)]',
  },
  insane: {
    label: 'Archmage',
    glyph: Skull,
    range: 200,
    maxGuesses: 8,
    coinReward: 1000,
    xpReward: 500,
    bonusPerGuessLeft: 100,
    color: 'border-[var(--text-secondary)] text-[var(--text-secondary)] bg-[var(--bg-recessed)]',
  },
};

export const NumberGuessGame: React.FC<NumberGuessGameProps> = ({
  isOpen,
  onClose,
  user,
  onAddCoins,
  onUpdateUserStats,
  onOpenAuth,
}) => {
  const { theme } = useTheme();
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [targetNumber, setTargetNumber] = useState(0);
  const [guess, setGuess] = useState('');
  const [guessHistory, setGuessHistory] = useState<{ value: number; hint: 'high' | 'low' | 'correct' }[]>([]);
  const [guessesLeft, setGuessesLeft] = useState(0);
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'won' | 'lost'>('menu');
  const [streak, setStreak] = useState(() => {
    const saved = localStorage.getItem('obsidian_guess_streak');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [bestStreak, setBestStreak] = useState(() => {
    const saved = localStorage.getItem('obsidian_guess_best_streak');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [totalWins, setTotalWins] = useState(() => {
    const saved = localStorage.getItem('obsidian_guess_total_wins');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [showHint, setShowHint] = useState(false);
  const [shakeInput, setShakeInput] = useState(false);
  const [celebrateWin, setCelebrateWin] = useState(false);
  const [earnedReward, setEarnedReward] = useState<{ coins: number; xp: number } | null>(null);

  const startGame = useCallback((diff: Difficulty) => {
    if (!user) {
      onOpenAuth();
      return;
    }
    const config = DIFFICULTIES[diff];
    const num = Math.floor(Math.random() * config.range) + 1;
    setDifficulty(diff);
    setTargetNumber(num);
    setGuess('');
    setGuessHistory([]);
    setGuessesLeft(config.maxGuesses);
    setGameState('playing');
    setShowHint(false);
    setCelebrateWin(false);
    setEarnedReward(null);
  }, [user, onOpenAuth]);

  const handleGuess = () => {
    if (!difficulty) return;
    const num = parseInt(guess, 10);
    const config = DIFFICULTIES[difficulty];

    if (isNaN(num) || num < 1 || num > config.range) {
      setShakeInput(true);
      setTimeout(() => setShakeInput(false), 500);
      return;
    }

    const remaining = guessesLeft - 1;
    setGuessesLeft(remaining);

    if (num === targetNumber) {
      // WIN!
      const bonusCoins = remaining * config.bonusPerGuessLeft;
      const streakBonus = streak >= 3 ? Math.floor(config.coinReward * 0.5) : 0;
      const totalCoins = config.coinReward + bonusCoins + streakBonus;
      const totalXp = config.xpReward + (remaining * 10);

      setGuessHistory([...guessHistory, { value: num, hint: 'correct' }]);
      setGameState('won');
      setCelebrateWin(true);
      setEarnedReward({ coins: totalCoins, xp: totalXp });

      const newStreak = streak + 1;
      const newBestStreak = Math.max(bestStreak, newStreak);
      const newTotalWins = totalWins + 1;
      setStreak(newStreak);
      setBestStreak(newBestStreak);
      setTotalWins(newTotalWins);
      localStorage.setItem('obsidian_guess_streak', String(newStreak));
      localStorage.setItem('obsidian_guess_best_streak', String(newBestStreak));
      localStorage.setItem('obsidian_guess_total_wins', String(newTotalWins));

      onAddCoins(totalCoins, 'Number Guess Game Win');
      onUpdateUserStats(totalXp);
    } else if (remaining <= 0) {
      // LOSE
      setGuessHistory([...guessHistory, { value: num, hint: num > targetNumber ? 'high' : 'low' }]);
      setGameState('lost');
      setStreak(0);
      localStorage.setItem('obsidian_guess_streak', '0');
    } else {
      // Continue
      const hint: 'high' | 'low' = num > targetNumber ? 'high' : 'low';
      setGuessHistory([...guessHistory, { value: num, hint }]);
      setShakeInput(true);
      setTimeout(() => setShakeInput(false), 400);
    }

    setGuess('');
  };

  const getProximityHint = (): string => {
    if (!difficulty || guessHistory.length === 0) return '';
    const config = DIFFICULTIES[difficulty];
    const lastGuess = guessHistory[guessHistory.length - 1];
    const diff = Math.abs(lastGuess.value - targetNumber);
    const pct = (diff / config.range) * 100;

    if (pct <= 3) return 'SCORCHING HOT!';
    if (pct <= 8) return 'Very warm...';
    if (pct <= 15) return 'Getting warmer';
    if (pct <= 30) return 'Lukewarm';
    if (pct <= 50) return 'Cold';
    return 'Freezing cold!';
  };

  const resetToMenu = () => {
    setGameState('menu');
    setDifficulty(null);
    setGuess('');
    setGuessHistory([]);
    setCelebrateWin(false);
    setEarnedReward(null);
  };

  if (!isOpen) return null;

  const config = difficulty ? DIFFICULTIES[difficulty] : null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="The Number Oracle"
      subtitle="Guess the hidden number • Earn rewards"
      maxW="min(92vw, 30rem)"
      showClose
      aria-label="Number guess game"
    >
      {/* Stats Bar */}
      <div className="flex items-center justify-center gap-4 px-4 py-3 border-b border-[var(--border-hairline)] text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)]">
        <span>Streak: <span className="font-bold text-[var(--accent-secondary-strong)]">{streak}</span></span>
        <span>Best: <span className="font-bold text-[var(--accent-secondary-strong)]">{bestStreak}</span></span>
        <span>Wins: <span className="font-bold text-[var(--status-success)]">{totalWins}</span></span>
        {user && <span>Balance: <Numeric value={user.coins ?? 200} /></span>}
      </div>

      <div className="px-4 py-5 space-y-5">
        {/* ===== MENU STATE ===== */}
        {gameState === 'menu' && (
          <div className="space-y-4">
            <div className="text-center space-y-2">
              <Target className="w-12 h-12 text-[var(--accent-primary)] animate-bounce mx-auto" aria-hidden="true" />
              <h3 className="font-display text-title text-[var(--text-primary)] uppercase tracking-wider leading-none">
                Choose Your Challenge
              </h3>
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">
                Guess the secret number. Fewer guesses = bigger rewards!
              </p>
            </div>

            <div className="grid grid-cols-2 gap-[var(--space-sm)]">
              {(Object.keys(DIFFICULTIES) as Difficulty[]).map((diff) => {
                const cfg = DIFFICULTIES[diff];
                const Glyph = cfg.glyph;
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => startGame(diff)}
                    className={`group relative flex flex-col items-center gap-2 p-3 rounded-[var(--radius-md)] border-2 transition-colors transition-transform transition-opacity duration-300 hover:scale-105 hover:shadow-[var(--shadow-floating)] border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]`}
                  >
                    <Glyph className="w-8 h-8 group-hover:scale-125 transition-transform" aria-hidden="true" />
                    <span className="font-display text-title-sm font-bold uppercase tracking-wider whitespace-nowrap">{cfg.label}</span>
                    <div className="text-[var(--text-meta-size)] font-mono space-y-0.5" style={{ color: 'var(--text-secondary)' }}>
                      <span>Range: 1&ndash;{cfg.range}</span>
                      <span>Guesses: {cfg.maxGuesses}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ===== PLAYING STATE ===== */}
        {gameState === 'playing' && config && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">Guesses Left:</span>
                <span className="font-mono numeric text-base font-semibold text-[var(--text-primary)]">{guessesLeft}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">Range:</span>
                <span className="font-mono numeric text-base font-semibold text-[var(--text-primary)]">1&ndash;{config.range}</span>
              </div>
            </div>

            <div className="flex flex-col items-center gap-3">
              <input
                type="text"
                value={guess}
                onChange={(e) => setGuess(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter a number"
                className="input w-24 text-center text-[var(--text-primary)]"
                maxLength={String(config.range).length}
              />
              <button
                type="button"
                onClick={handleGuess}
                className="btn-primary whitespace-nowrap"
                disabled={!guess}
              >
                Guess
              </button>
            </div>

            {showHint && (
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] italic text-center">
                {getProximityHint()}
              </p>
            )}

            <div className="grid grid-cols-2 gap-[var(--space-sm)]">
              {guessHistory.map((entry, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-2 p-2 rounded-[var(--radius-sm)] border text-[var(--text-meta-size)] font-mono ${entry.hint === 'correct'
                    ? 'border-[var(--status-success)] bg-[var(--status-success-soft)] text-[var(--status-success)]'
                    : entry.hint === 'high'
                      ? 'border-[var(--text-secondary)] bg-[var(--bg-recessed)] text-[var(--text-secondary)]'
                      : 'border-[var(--text-secondary)] bg-[var(--bg-recessed)] text-[var(--text-secondary)]'
                  }`}
                >
                  <span>{entry.value}</span>
                  <span>{entry.hint === 'correct' ? 'Correct!' : entry.hint === 'high' ? 'Too high' : 'Too low'}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== WON STATE ===== */}
        {gameState === 'won' && earnedReward && (
          <div className="text-center space-y-5 surface-recessed shadow-[var(--shadow-pressed)] p-6 rounded-[var(--radius-md)] border border-[var(--border-hairline)]">
            <Sparkles className="w-10 h-10 text-[var(--accent-secondary-strong)] mx-auto animate-bounce" aria-hidden="true" />
            <h3 className="font-display text-title text-[var(--text-primary)] leading-none">You Won!</h3>
            <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)]">
              You guessed the number {targetNumber} correctly!
            </p>
            <div className="flex items-center justify-center gap-4">
              <div className="surface bg-[var(--bg-surface)] rounded-[var(--radius-sm)] p-3 border border-[var(--border-hairline)] text-center">
                <span className="font-mono numeric text-xl font-semibold text-[var(--accent-primary)] block">{earnedReward.coins}</span>
                <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">coins</span>
              </div>
              <div className="surface bg-[var(--bg-surface)] rounded-[var(--radius-sm)] p-3 border border-[var(--border-hairline)] text-center">
                <span className="font-mono numeric text-xl font-semibold text-[var(--accent-secondary-strong)] block">{earnedReward.xp}</span>
                <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">xp</span>
              </div>
            </div>
            <button
              type="button"
              onClick={resetToMenu}
              className="btn-secondary whitespace-nowrap"
            >
              Play Again
            </button>
          </div>
        )}

        {/* ===== LOST STATE ===== */}
        {gameState === 'lost' && (
          <div className="text-center space-y-5 surface-recessed shadow-[var(--shadow-pressed)] p-6 rounded-[var(--radius-md)] border border-[var(--border-hairline)]">
            <Skull className="w-10 h-10 text-[var(--status-error)] mx-auto" aria-hidden="true" />
            <h3 className="font-display text-title text-[var(--status-error)] leading-none">Out of Guesses!</h3>
            <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)]">
              The number was <span className="font-mono numeric font-semibold">{targetNumber}</span>.
            </p>
            <button
              type="button"
              onClick={resetToMenu}
              className="btn-secondary whitespace-nowrap"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
};

