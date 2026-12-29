import React, { useState, useEffect } from 'react';
import { useTheme } from '../themes/ThemeContext';
import { Numeric } from './ui/Numeric';
import { Modal } from './ui/Modal';
import { X, Trophy, Medal, Crown, Star, TrendingUp, Zap, Gift, Sword, Sparkles, Activity, Wand2, Ghost, Bird, Shield, Skull, Compass, Flame, CreditCard } from 'lucide-react';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: string | null;
  currentXp: number;
  currentCoins: number;
  currentQuizScore: number;
  onOpenStoreForFriend?: (friendName: string) => void;
  onOpenSpeedRun?: () => void;
}

interface NPCData {
  name: string;
  baseXp: number;
  xpMult: number;
  baseCoins: number;
  coinMult: number;
  baseQuiz: number;
  glyph: React.ElementType;
  rivalStatus: string;
}

const NPC_BASE_CONFIG: NPCData[] = [
  { name: 'DragonSlayer99', baseXp: 12500, xpMult: 1.15, baseCoins: 3800, coinMult: 1.10, baseQuiz: 95, glyph: Sword, rivalStatus: 'Chief Rival' },
  { name: 'PixelWitch', baseXp: 11200, xpMult: 1.05, baseCoins: 3200, coinMult: 1.05, baseQuiz: 88, glyph: Wand2, rivalStatus: 'Arcane Challenger' },
  { name: 'ShadowBlade', baseXp: 9800, xpMult: 0.95, baseCoins: 2900, coinMult: 0.98, baseQuiz: 82, glyph: Sword, rivalStatus: 'Shadow Competitor' },
  { name: 'NeonPhantom', baseXp: 8500, xpMult: 0.88, baseCoins: 2600, coinMult: 0.92, baseQuiz: 78, glyph: Ghost, rivalStatus: 'Phantom Rival' },
  { name: 'CyberRaven', baseXp: 7200, xpMult: 0.80, baseCoins: 2100, coinMult: 0.85, baseQuiz: 72, glyph: Bird, rivalStatus: 'Scholar Ally' },
  { name: 'ArcaneKnight', baseXp: 5500, xpMult: 0.70, baseCoins: 1800, coinMult: 0.75, baseQuiz: 65, glyph: Shield, rivalStatus: 'Guardian' },
  { name: 'GlitchMaster', baseXp: 4200, xpMult: 0.60, baseCoins: 1500, coinMult: 0.65, baseQuiz: 58, glyph: Skull, rivalStatus: 'Glitch Competitor' },
  { name: 'StarForge', baseXp: 3000, xpMult: 0.50, baseCoins: 1200, coinMult: 0.55, baseQuiz: 50, glyph: Star, rivalStatus: 'Rising Star' },
  { name: 'VoidWalker', baseXp: 1800, xpMult: 0.38, baseCoins: 900, coinMult: 0.42, baseQuiz: 42, glyph: Compass, rivalStatus: 'Void Apprentice' },
  { name: 'NewbieHero', baseXp: 500, xpMult: 0.20, baseCoins: 300, coinMult: 0.25, baseQuiz: 20, glyph: Flame, rivalStatus: 'Novice Scholar' },
];

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  currentXp,
  currentCoins,
  currentQuizScore,
  onOpenStoreForFriend,
  onOpenSpeedRun,
}) => {
  const { theme } = useTheme();
  const [sortBy, setSortBy] = useState<'xp' | 'coins' | 'quizScore'>('xp');
  const [tickerMsg, setTickerMsg] = useState<string>('Dynamic Leaderboard: Rivals adapt & scale in real-time as your points grow!');
  const [liveBonusMap, setLiveBonusMap] = useState<Record<string, { xp: number; coins: number }>>({});

  useEffect(() => {
    if (!isOpen) return;

    const newBonusMap: Record<string, { xp: number; coins: number }> = {};
    NPC_BASE_CONFIG.forEach((npc) => {
      const dynamicXpGain = Math.round(currentXp * npc.xpMult * 0.4);
      const dynamicCoinGain = Math.round(currentCoins * npc.coinMult * 0.4);
      newBonusMap[npc.name] = {
        xp: dynamicXpGain,
        coins: dynamicCoinGain,
      };
    });
    setLiveBonusMap(newBonusMap);

    const topRival = NPC_BASE_CONFIG[0].name;
    setTickerMsg(`Dynamic Alert: ${topRival} & rivals just scaled their points in response to your current ${currentXp} XP!`);
  }, [currentXp, currentCoins, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * NPC_BASE_CONFIG.length);
      const targetNpc = NPC_BASE_CONFIG[randomIndex];
      const addedXp = Math.floor(Math.random() * 45) + 10;
      const addedCoins = Math.floor(Math.random() * 25) + 5;

      setLiveBonusMap((prev) => {
        const current = prev[targetNpc.name] || { xp: 0, coins: 0 };
        return {
          ...prev,
          [targetNpc.name]: {
            xp: current.xp + addedXp,
            coins: current.coins + addedCoins,
          },
        };
      });

      const events = [
        `${targetNpc.name} completed a Gothic Quiz (+${addedXp} XP)!`,
        `${targetNpc.name} spun the Wheel of Fate (+${addedCoins} Coins)!`,
        `${targetNpc.name} defeated a Boss in the Arena (+${addedXp} XP)!`,
        `${targetNpc.name} read a rare manuscript (+${addedCoins} Coins)!`,
      ];
      setTickerMsg(events[Math.floor(Math.random() * events.length)]);
    }, 3500);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const allEntries = NPC_BASE_CONFIG.map((npc) => {
    const bonus = liveBonusMap[npc.name] || { xp: 0, coins: 0 };
    const scaledXp = Math.round(npc.baseXp + Math.round(currentXp * npc.xpMult) + bonus.xp);
    const scaledCoins = Math.round(npc.baseCoins + Math.round(currentCoins * npc.coinMult) + bonus.coins);
    const scaledQuiz = Math.min(100, Math.round(npc.baseQuiz + (currentQuizScore > 50 ? 5 : 0)));

    return {
      name: npc.name,
      xp: scaledXp,
      coins: scaledCoins,
      quizScore: scaledQuiz,
      glyph: npc.glyph,
      rivalStatus: npc.rivalStatus,
      isCurrentUser: false,
    };
  });

  if (currentUser) {
    allEntries.push({
      name: currentUser,
      xp: currentXp,
      coins: currentCoins,
      quizScore: currentQuizScore,
      glyph: Zap,
      rivalStatus: 'You (Athenaeum Champion)',
      isCurrentUser: true,
    });
  }

  allEntries.sort((a, b) => b[sortBy] - a[sortBy]);

  const rankedEntries = allEntries.map((e, index) => ({
    ...e,
    rank: index + 1,
  }));

  const userRank = rankedEntries.find((e) => e.isCurrentUser)?.rank || 1;

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-[var(--accent-secondary-strong)] animate-bounce" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-[var(--text-secondary)]" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-[var(--accent-secondary-strong)]" />;
    return <span className="text-[var(--text-meta-size)] font-mono w-5 text-center font-bold" style={{ color: theme.colors.textMuted }}>{`#${rank}`}</span>;
  };

  const sortOptions: { key: 'xp' | 'coins' | 'quizScore'; label: string; icon: React.ElementType }[] = [
    { key: 'xp', label: 'XP Points', icon: Zap },
    { key: 'coins', label: 'Coins', icon: CreditCard },
    { key: 'quizScore', label: 'Quiz Rating', icon: Star },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Dynamic Competitive Leaderboard"
      subtitle="Rivals scale in real-time as your points grow"
      maxW="min(92vw, 34rem)"
      showClose
      aria-label="Leaderboard"
    >
      <div className="px-4 py-2 surface-recessed shadow-[var(--shadow-pressed)] flex items-center gap-2 border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-mono">
        <Activity className="w-4 h-4 text-[var(--accent-primary)] shrink-0 animate-pulse" />
        <p className="truncate text-[var(--text-secondary)] font-bold">{tickerMsg}</p>
      </div>

      <div className="flex px-4 pt-3 gap-2">
        {sortOptions.map((opt) => {
          const Icon = opt.icon;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => setSortBy(opt.key)}
              className={`flex-1 py-2 text-[var(--text-meta-size)] font-bold uppercase tracking-wider whitespace-nowrap transition-colors transition-transform transition-opacity flex items-center justify-center gap-1.5 shadow-[var(--shadow-raised)] ${sortBy === opt.key
                ? 'bg-[var(--accent-primary-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)] border-[var(--border-hairline)] hover:bg-[var(--bg-recessed)]'
              }`}
            >
              <Icon className="w-3 h-3" aria-hidden="true" />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-4 space-y-2 overflow-y-auto flex-1">
        {rankedEntries.map((entry) => {
          const Glyph = entry.glyph;
          return (
            <div key={entry.name} className={`surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border p-3 transition-colors transition-transform transition-opacity flex items-center justify-between ${entry.isCurrentUser
              ? 'border-[var(--accent-primary)] shadow-[var(--shadow-floating)]'
              : 'border-[var(--border-hairline)]'
            }`}>
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-6 shrink-0 flex justify-center">{getRankIcon(entry.rank)}</div>
                <Glyph className="w-5 h-5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-mono text-sm font-bold truncate text-[var(--text-primary)]">
                      {entry.name} {entry.isCurrentUser && '(You)'}
                    </p>
                    <span className="text-[var(--text-meta-size)] font-mono px-2 py-0.5 rounded-[var(--radius-pill)] border whitespace-nowrap shrink-0" style={{
                      backgroundColor: 'var(--accent-secondary-soft)',
                      borderColor: 'var(--accent-secondary-strong)',
                      color: 'var(--accent-secondary-strong)',
                    }}>
                      {entry.rivalStatus}
                    </span>
                  </div>
                  <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">
                    {entry.xp.toLocaleString()} XP | {entry.coins.toLocaleString()} Coins
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="text-right font-mono">
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    {sortBy === 'xp' && `XP ${entry.xp.toLocaleString()}`}
                    {sortBy === 'coins' && `Coins ${entry.coins.toLocaleString()}`}
                    {sortBy === 'quizScore' && `Quiz ${entry.quizScore} Pts`}
                  </p>
                  <span className="text-[var(--text-meta-size)] text-[var(--accent-secondary-strong)] flex items-center justify-end gap-0.5">
                    <TrendingUp className="w-3 h-3" />
                    <span>Scaled Live</span>
                  </span>
                </div>

                {!entry.isCurrentUser && (
                  <div className="flex items-center gap-1">
                    {onOpenStoreForFriend && (
                      <button
                        type="button"
                        onClick={() => onOpenStoreForFriend(entry.name)}
                        className="p-1.5 rounded-[var(--radius-sm)] border border-[var(--status-success)] bg-[var(--status-success-soft)] text-[var(--status-success)] text-[var(--text-meta-size)] font-medium whitespace-nowrap hover:bg-[var(--status-success)] hover:text-[var(--text-on-status)] transition"
                        title={`Gift items to ${entry.name}`}
                      >
                        <Gift className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                    {onOpenSpeedRun && (
                      <button
                        type="button"
                        onClick={onOpenSpeedRun}
                        className="p-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-secondary-strong)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary-strong)] text-[var(--text-meta-size)] font-medium whitespace-nowrap hover:bg-[var(--accent-secondary-strong)] hover:text-[var(--text-on-status)] transition"
                        title={`Challenge ${entry.name} in Speed Quiz`}
                      >
                        <Sword className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )})}
        </div>

        <div className="border-t border-[var(--border-hairline)] p-3 flex items-center justify-between text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)]">
          <p className="text-[var(--text-meta-size)] whitespace-nowrap">Win quizzes, spin wheels & gift friends to boost your position!</p>
          {onOpenSpeedRun && (
            <button
              type="button"
              onClick={onOpenSpeedRun}
              className="px-3 py-1 rounded-[var(--radius-sm)] border border-[var(--accent-secondary-strong)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary-strong)] text-[var(--text-meta-size)] font-bold whitespace-nowrap hover:bg-[var(--accent-secondary-strong)] hover:text-[var(--text-on-status)] transition"
            >
              <Zap className="w-3 h-3" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Challenge Rivals Now</span>
            </button>
          )}
        </div>
    </Modal>
  );
};

