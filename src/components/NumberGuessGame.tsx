import React, { useState, useEffect, useCallback } from 'react';
import { UserAccount } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { X, Zap, Target, Trophy, ArrowUp, ArrowDown, RotateCcw, Sparkles, Gift, HelpCircle } from 'lucide-react';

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
  emoji: string;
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
    emoji: '🟢',
    range: 25,
    maxGuesses: 8,
    coinReward: 50,
    xpReward: 25,
    bonusPerGuessLeft: 10,
    color: '#22c55e',
  },
  medium: {
    label: 'Scholar',
    emoji: '🟡',
    range: 50,
    maxGuesses: 7,
    coinReward: 150,
    xpReward: 75,
    bonusPerGuessLeft: 25,
    color: '#eab308',
  },
  hard: {
    label: 'Master',
    emoji: '🔴',
    range: 100,
    maxGuesses: 6,
    coinReward: 350,
    xpReward: 200,
    bonusPerGuessLeft: 50,
    color: '#ef4444',
  },
  insane: {
    label: 'Archmage',
    emoji: '💀',
    range: 200,
    maxGuesses: 8,
    coinReward: 1000,
    xpReward: 500,
    bonusPerGuessLeft: 100,
    color: '#a855f7',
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

    if (pct <= 3) return '🔥 SCORCHING HOT!';
    if (pct <= 8) return '🌡️ Very warm...';
    if (pct <= 15) return '☀️ Getting warmer';
    if (pct <= 30) return '🌤️ Lukewarm';
    if (pct <= 50) return '❄️ Cold';
    return '🧊 Freezing cold!';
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

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4" onClick={onClose}>
      <div
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border-2 shadow-2xl"
        style={{
          background: `linear-gradient(135deg, ${theme.colors.bgCard}, ${theme.colors.bgBase})`,
          borderColor: theme.colors.primary,
          boxShadow: `0 0 40px ${theme.colors.accentGlow}, 0 0 80px ${theme.colors.accentGlow}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: theme.colors.border }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
              style={{ background: `${theme.colors.primary}30` }}
            >
              🎯
            </div>
            <div>
              <h2 className="font-cinzel text-lg font-bold tracking-wider uppercase" style={{ color: theme.colors.textPrimary }}>
                The Number Oracle
              </h2>
              <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color: theme.colors.textMuted }}>
                Guess the Hidden Number • Earn Rewards
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition" title="Close">
            <X className="w-5 h-5" style={{ color: theme.colors.textMuted }} />
          </button>
        </div>

        {/* Stats Bar */}
        <div className="flex items-center justify-center gap-4 px-6 py-3 border-b text-[11px] font-mono" style={{ borderColor: theme.colors.border, color: theme.colors.textMuted }}>
          <span>🔥 Streak: <span className="font-bold text-amber-400">{streak}</span></span>
          <span>🏆 Best: <span className="font-bold text-amber-400">{bestStreak}</span></span>
          <span>⭐ Wins: <span className="font-bold text-emerald-400">{totalWins}</span></span>
          {user && <span>🪙 <span className="font-bold text-amber-300">{user.coins ?? 200}</span></span>}
        </div>

        <div className="px-6 py-5 space-y-5">

          {/* ===== MENU STATE ===== */}
          {gameState === 'menu' && (
            <div className="space-y-4">
              <div className="text-center space-y-2">
                <p className="text-6xl animate-bounce">🎲</p>
                <h3 className="font-cinzel text-lg uppercase tracking-wider" style={{ color: theme.colors.textPrimary }}>
                  Choose Your Challenge
                </h3>
                <p className="text-xs font-mono" style={{ color: theme.colors.textMuted }}>
                  Guess the secret number. Fewer guesses = bigger rewards!
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {(Object.keys(DIFFICULTIES) as Difficulty[]).map((diff) => {
                  const cfg = DIFFICULTIES[diff];
                  return (
                    <button
                      key={diff}
                      onClick={() => startGame(diff)}
                      className="group relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-300 hover:scale-105 hover:shadow-xl"
                      style={{
                        borderColor: `${cfg.color}50`,
                        background: `linear-gradient(135deg, ${cfg.color}10, transparent)`,
                      }}
                    >
                      <span className="text-2xl group-hover:scale-125 transition-transform">{cfg.emoji}</span>
                      <span className="font-cinzel text-sm font-bold uppercase tracking-wider" style={{ color: cfg.color }}>
                        {cfg.label}
                      </span>
                      <div className="text-[10px] font-mono space-y-0.5" style={{ color: theme.colors.textMuted }}>
                        <p>Range: 1-{cfg.range}</p>
                        <p>Guesses: {cfg.maxGuesses}</p>
                        <p className="text-amber-400">🪙 {cfg.coinReward}+ coins</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {streak >= 3 && (
                <div className="text-center p-3 rounded-lg border border-amber-500/40 bg-amber-950/30">
                  <p className="text-xs font-mono text-amber-300">
                    🔥 {streak}-streak bonus active! +50% coin reward on next win!
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ===== PLAYING STATE ===== */}
          {gameState === 'playing' && difficulty && (
            <div className="space-y-4">
              {/* Difficulty Badge & Range */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{DIFFICULTIES[difficulty].emoji}</span>
                  <span className="font-cinzel text-sm font-bold uppercase tracking-wider" style={{ color: DIFFICULTIES[difficulty].color }}>
                    {DIFFICULTIES[difficulty].label}
                  </span>
                </div>
                <span className="text-xs font-mono px-3 py-1 rounded-full border" style={{ borderColor: theme.colors.border, color: theme.colors.textMuted }}>
                  Range: 1 – {DIFFICULTIES[difficulty].range}
                </span>
              </div>

              {/* Guesses Left Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
                  <span>Guesses Remaining</span>
                  <span className="font-bold" style={{ color: guessesLeft <= 2 ? '#ef4444' : theme.colors.textPrimary }}>
                    {guessesLeft} / {DIFFICULTIES[difficulty].maxGuesses}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ background: `${theme.colors.border}` }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${(guessesLeft / DIFFICULTIES[difficulty].maxGuesses) * 100}%`,
                      background: guessesLeft <= 2
                        ? 'linear-gradient(90deg, #ef4444, #f97316)'
                        : `linear-gradient(90deg, ${DIFFICULTIES[difficulty].color}, ${theme.colors.primary})`,
                    }}
                  />
                </div>
              </div>

              {/* Temperature hint */}
              {guessHistory.length > 0 && (
                <div className="text-center text-sm font-bold animate-pulse" style={{ color: theme.colors.textPrimary }}>
                  {getProximityHint()}
                </div>
              )}

              {/* Input */}
              <div className="flex gap-2">
                <input
                  type="number"
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleGuess()}
                  placeholder={`Enter a number (1-${DIFFICULTIES[difficulty].range})`}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 text-center text-lg font-mono font-bold focus:outline-none transition-all ${shakeInput ? 'animate-shake' : ''}`}
                  style={{
                    background: theme.colors.bgBase,
                    borderColor: shakeInput ? '#ef4444' : theme.colors.border,
                    color: theme.colors.textPrimary,
                  }}
                  min={1}
                  max={DIFFICULTIES[difficulty].range}
                  autoFocus
                />
                <button
                  onClick={handleGuess}
                  className="px-5 py-3 rounded-lg font-mono font-bold text-sm uppercase tracking-wider transition-all hover:scale-105 active:scale-95"
                  style={{
                    background: DIFFICULTIES[difficulty].color,
                    color: '#fff',
                  }}
                >
                  Guess!
                </button>
              </div>

              {/* Hint Button */}
              <button
                onClick={() => setShowHint(!showHint)}
                className="flex items-center gap-1.5 mx-auto text-[10px] font-mono uppercase tracking-wider px-3 py-1 rounded border transition hover:bg-white/5"
                style={{ borderColor: theme.colors.border, color: theme.colors.textMuted }}
              >
                <HelpCircle className="w-3 h-3" />
                {showHint ? 'Hide Hint' : 'Show Hint (-cost: free!)'}
              </button>
              {showHint && (
                <div className="text-center text-xs font-mono p-2 rounded border border-indigo-500/40 bg-indigo-950/30" style={{ color: '#a5b4fc' }}>
                  💡 Try binary search! Start with the middle of the range, then halve it each time.
                </div>
              )}

              {/* Guess History */}
              {guessHistory.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-mono uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>Guess History</p>
                  <div className="flex flex-wrap gap-2">
                    {guessHistory.map((g, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold"
                        style={{
                          borderColor: g.hint === 'high' ? '#ef444460' : g.hint === 'low' ? '#3b82f660' : '#22c55e60',
                          background: g.hint === 'high' ? '#ef444415' : g.hint === 'low' ? '#3b82f615' : '#22c55e15',
                          color: g.hint === 'high' ? '#fca5a5' : g.hint === 'low' ? '#93c5fd' : '#86efac',
                        }}
                      >
                        <span>{g.value}</span>
                        {g.hint === 'high' ? <ArrowDown className="w-3 h-3" /> : g.hint === 'low' ? <ArrowUp className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                        <span className="text-[9px]">{g.hint === 'high' ? 'Lower!' : g.hint === 'low' ? 'Higher!' : '✓'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===== WON STATE ===== */}
          {gameState === 'won' && difficulty && (
            <div className={`text-center space-y-4 ${celebrateWin ? 'animate-in fade-in zoom-in' : ''}`}>
              <div className="text-6xl animate-bounce">🎉</div>
              <h3 className="font-cinzel text-2xl font-bold uppercase tracking-wider" style={{ color: '#22c55e' }}>
                You Got It!
              </h3>
              <p className="text-sm font-mono" style={{ color: theme.colors.textSecondary }}>
                The number was <span className="text-2xl font-bold text-amber-400">{targetNumber}</span>
              </p>
              <p className="text-xs font-mono" style={{ color: theme.colors.textMuted }}>
                Guessed in {DIFFICULTIES[difficulty].maxGuesses - guessesLeft} attempt(s)!
              </p>

              {earnedReward && (
                <div className="p-4 rounded-xl border-2 border-amber-500/50 bg-amber-950/30 space-y-2">
                  <p className="font-cinzel text-sm font-bold uppercase tracking-wider text-amber-300">
                    <Gift className="w-4 h-4 inline mr-1" /> Rewards Claimed!
                  </p>
                  <div className="flex items-center justify-center gap-6 text-sm font-mono font-bold">
                    <span className="text-amber-400">🪙 +{earnedReward.coins} Coins</span>
                    <span className="text-emerald-400">⚡ +{earnedReward.xp} XP</span>
                  </div>
                  {streak >= 3 && (
                    <p className="text-[10px] text-amber-300/70 font-mono">Includes 🔥 streak bonus!</p>
                  )}
                </div>
              )}

              <div className="flex gap-3 justify-center pt-2">
                <button
                  onClick={() => startGame(difficulty)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-xs font-bold uppercase tracking-wider transition hover:scale-105"
                  style={{ background: DIFFICULTIES[difficulty].color, color: '#fff' }}
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Play Again
                </button>
                <button
                  onClick={resetToMenu}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-xs font-bold uppercase tracking-wider border transition hover:scale-105 hover:bg-white/5"
                  style={{ borderColor: theme.colors.border, color: theme.colors.textMuted }}
                >
                  Change Difficulty
                </button>
              </div>
            </div>
          )}

          {/* ===== LOST STATE ===== */}
          {gameState === 'lost' && difficulty && (
            <div className="text-center space-y-4 animate-in fade-in">
              <div className="text-6xl">💀</div>
              <h3 className="font-cinzel text-2xl font-bold uppercase tracking-wider" style={{ color: '#ef4444' }}>
                Game Over
              </h3>
              <p className="text-sm font-mono" style={{ color: theme.colors.textSecondary }}>
                The number was <span className="text-2xl font-bold text-amber-400">{targetNumber}</span>
              </p>
              <p className="text-xs font-mono" style={{ color: theme.colors.textMuted }}>
                Your streak was reset to 0. Try again!
              </p>

              <div className="flex gap-3 justify-center pt-2">
                <button
                  onClick={() => startGame(difficulty)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-xs font-bold uppercase tracking-wider transition hover:scale-105"
                  style={{ background: DIFFICULTIES[difficulty].color, color: '#fff' }}
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retry
                </button>
                <button
                  onClick={resetToMenu}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-xs font-bold uppercase tracking-wider border transition hover:scale-105 hover:bg-white/5"
                  style={{ borderColor: theme.colors.border, color: theme.colors.textMuted }}
                >
                  Back to Menu
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
          20%, 40%, 60%, 80% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
      `}</style>
    </div>
  );
};
