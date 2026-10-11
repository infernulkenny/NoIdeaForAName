import React, { useState, useEffect } from 'react';
import { useTheme } from '../themes/ThemeContext';
import { X, Trophy, Medal, Crown, Star, TrendingUp, Zap, Gift, Swords, Sparkles, Activity } from 'lucide-react';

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
  avatar: string;
  rivalStatus: string;
}

const NPC_BASE_CONFIG: NPCData[] = [
  { name: 'DragonSlayer99', baseXp: 12500, xpMult: 1.15, baseCoins: 3800, coinMult: 1.10, baseQuiz: 95, avatar: '🐉', rivalStatus: '🔥 Chief Rival' },
  { name: 'PixelWitch', baseXp: 11200, xpMult: 1.05, baseCoins: 3200, coinMult: 1.05, baseQuiz: 88, avatar: '🧙‍♀️', rivalStatus: '⚡ Arcane Challenger' },
  { name: 'ShadowBlade', baseXp: 9800, xpMult: 0.95, baseCoins: 2900, coinMult: 0.98, baseQuiz: 82, avatar: '⚔️', rivalStatus: '🗡️ Shadow Competitor' },
  { name: 'NeonPhantom', baseXp: 8500, xpMult: 0.88, baseCoins: 2600, coinMult: 0.92, baseQuiz: 78, avatar: '👻', rivalStatus: '👻 Phantom Rival' },
  { name: 'CyberRaven', baseXp: 7200, xpMult: 0.80, baseCoins: 2100, coinMult: 0.85, baseQuiz: 72, avatar: '🐦‍⬛', rivalStatus: '📜 Scholar Ally' },
  { name: 'ArcaneKnight', baseXp: 5500, xpMult: 0.70, baseCoins: 1800, coinMult: 0.75, baseQuiz: 65, avatar: '🛡️', rivalStatus: '🛡️ Guardian' },
  { name: 'GlitchMaster', baseXp: 4200, xpMult: 0.60, baseCoins: 1500, coinMult: 0.65, baseQuiz: 58, avatar: '💀', rivalStatus: '💻 Glitch Competitor' },
  { name: 'StarForge', baseXp: 3000, xpMult: 0.50, baseCoins: 1200, coinMult: 0.55, baseQuiz: 50, avatar: '⭐', rivalStatus: '🌟 Rising Star' },
  { name: 'VoidWalker', baseXp: 1800, xpMult: 0.38, baseCoins: 900, coinMult: 0.42, baseQuiz: 42, avatar: '🌀', rivalStatus: '🌀 Void Apprentice' },
  { name: 'NewbieHero', baseXp: 500, xpMult: 0.20, baseCoins: 300, coinMult: 0.25, baseQuiz: 20, avatar: '🌱', rivalStatus: '🌱 Novice Scholar' },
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
  const [tickerMsg, setTickerMsg] = useState<string>('⚡ Dynamic Leaderboard: Rivals adapt & scale in real-time as your points grow!');
  const [liveBonusMap, setLiveBonusMap] = useState<Record<string, { xp: number; coins: number }>>({});

  // Dynamic reaction when user XP or Coins change!
  useEffect(() => {
    if (!isOpen) return;
    
    // Calculate bonus scaling whenever currentXp changes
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
    setTickerMsg(`⚡ Dynamic Alert: ${topRival} & rivals just scaled their points in response to your current ${currentXp} XP!`);
  }, [currentXp, currentCoins, isOpen]);

  // Periodic random live dynamic tick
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
        `⚡ ${targetNpc.name} completed a Gothic Quiz (+${addedXp} XP)!`,
        `🪙 ${targetNpc.name} spun the Wheel of Fate (+${addedCoins} Coins)!`,
        `⚔️ ${targetNpc.name} defeated a Boss in the Arena (+${addedXp} XP)!`,
        `📚 ${targetNpc.name} read a rare manuscript (+${addedCoins} Coins)!`,
      ];
      setTickerMsg(events[Math.floor(Math.random() * events.length)]);
    }, 3500);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  // Build full leaderboard list with dynamic scores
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
      avatar: npc.avatar,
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
      avatar: '🎮',
      rivalStatus: '👑 You (Athenaeum Champion)',
      isCurrentUser: true,
    });
  }

  // Sort by selected tab
  allEntries.sort((a, b) => b[sortBy] - a[sortBy]);

  // Compute ranks
  const rankedEntries = allEntries.map((e, index) => ({
    ...e,
    rank: index + 1,
  }));

  const userRank = rankedEntries.find((e) => e.isCurrentUser)?.rank || 1;

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-amber-400 animate-bounce" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-300" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
    return <span className="text-xs font-mono w-5 text-center font-bold" style={{ color: theme.colors.textMuted }}>#{rank}</span>;
  };

  const sortOptions: { key: 'xp' | 'coins' | 'quizScore'; label: string; icon: string }[] = [
    { key: 'xp', label: 'XP Points', icon: '⚡' },
    { key: 'coins', label: 'Coins', icon: '🪙' },
    { key: 'quizScore', label: 'Quiz Rating', icon: '🧠' },
  ];

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border-2 shadow-2xl flex flex-col max-h-[90vh]"
        style={{
          background: `linear-gradient(180deg, ${theme.colors.bgHeader}, ${theme.colors.bgCard})`,
          borderColor: theme.colors.primary,
          boxShadow: `0 0 60px ${theme.colors.accentGlow}`,
        }}
      >
        {/* Header */}
        <div className="px-5 py-4 flex items-center justify-between border-b" style={{ borderColor: `${theme.colors.primary}30`, background: `${theme.colors.primary}15` }}>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl border flex items-center justify-center" style={{ background: `${theme.colors.primary}20`, borderColor: theme.colors.primary }}>
              <Trophy className="w-6 h-6" style={{ color: theme.colors.accent }} />
            </div>
            <div>
              <h2 className="text-lg font-bold font-cinzel flex items-center gap-2" style={{ color: theme.colors.textPrimary }}>
                Dynamic Competitive Leaderboard 🏆
              </h2>
              <p className="text-xs font-mono" style={{ color: theme.colors.textMuted }}>
                Rivals scale in real-time as your points grow! • Your Rank: <span className="text-amber-300 font-bold">#{userRank}</span>
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-black/30" style={{ color: theme.colors.textMuted }}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Activity Ticker */}
        <div className="px-4 py-2 bg-black/60 border-b flex items-center gap-2.5 text-xs font-mono" style={{ borderColor: `${theme.colors.primary}25` }}>
          <Activity className="w-4 h-4 text-emerald-400 shrink-0 animate-pulse" />
          <p className="truncate text-emerald-300 font-bold">{tickerMsg}</p>
        </div>

        {/* Sort Tabs */}
        <div className="flex px-4 pt-3 gap-2">
          {sortOptions.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setSortBy(opt.key)}
              className="flex-1 py-2 text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
              style={{
                background: sortBy === opt.key ? `${theme.colors.primary}25` : 'transparent',
                border: `1px solid ${sortBy === opt.key ? theme.colors.primary : theme.colors.border}`,
                color: sortBy === opt.key ? theme.colors.primary : theme.colors.textMuted,
                borderRadius: '8px',
              }}
            >
              <span>{opt.icon}</span>
              <span>{opt.label}</span>
            </button>
          ))}
        </div>

        {/* Leaderboard List */}
        <div className="p-4 space-y-2 overflow-y-auto flex-1">
          {rankedEntries.map((entry) => (
            <div
              key={entry.name}
              className="flex items-center justify-between p-3 rounded-xl border transition-all hover:scale-[1.01]"
              style={{
                background: entry.isCurrentUser
                  ? `linear-gradient(90deg, ${theme.colors.primary}30, rgba(0,0,0,0.4))`
                  : 'rgba(0,0,0,0.4)',
                borderColor: entry.isCurrentUser ? theme.colors.primary : `${theme.colors.primary}30`,
                boxShadow: entry.isCurrentUser ? `0 0 15px ${theme.colors.accentGlow}` : undefined,
              }}
            >
              {/* Rank & Avatar */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-7 flex justify-center shrink-0">{getRankIcon(entry.rank)}</div>
                <span className="text-2xl shrink-0">{entry.avatar}</span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold truncate" style={{ color: entry.isCurrentUser ? theme.colors.primary : theme.colors.textPrimary }}>
                      {entry.name} {entry.isCurrentUser && '(You)'}
                    </p>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-950/70 border border-amber-500/50 text-amber-300 shrink-0">
                      {entry.rivalStatus}
                    </span>
                  </div>
                  <p className="text-[10px] font-mono text-gray-400">
                    ⚡ {entry.xp.toLocaleString()} XP • 🪙 {entry.coins.toLocaleString()} Coins
                  </p>
                </div>
              </div>

              {/* Actions & Score */}
              <div className="flex items-center gap-2">
                <div className="text-right font-mono">
                  <p className="text-sm font-bold" style={{ color: theme.colors.accent }}>
                    {sortBy === 'xp' && `⚡${entry.xp.toLocaleString()}`}
                    {sortBy === 'coins' && `🪙${entry.coins.toLocaleString()}`}
                    {sortBy === 'quizScore' && `🧠${entry.quizScore} Pts`}
                  </p>
                  <span className="text-[9px] text-emerald-400 flex items-center justify-end gap-0.5">
                    <TrendingUp className="w-3 h-3" />
                    <span>Scaled Live</span>
                  </span>
                </div>

                {!entry.isCurrentUser && (
                  <div className="flex items-center gap-1">
                    {onOpenStoreForFriend && (
                      <button
                        onClick={() => onOpenStoreForFriend(entry.name)}
                        className="p-1.5 rounded-lg bg-emerald-950/80 border border-emerald-500/80 text-emerald-300 hover:bg-emerald-900 transition"
                        title={`Gift items to ${entry.name}`}
                      >
                        <Gift className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {onOpenSpeedRun && (
                      <button
                        onClick={onOpenSpeedRun}
                        className="p-1.5 rounded-lg bg-purple-950/80 border border-purple-500/80 text-purple-300 hover:bg-purple-900 transition"
                        title={`Challenge ${entry.name} in Speed Quiz`}
                      >
                        <Swords className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 border-t bg-black/40 flex items-center justify-between text-xs font-mono" style={{ borderColor: `${theme.colors.primary}30` }}>
          <p className="text-[10px] text-gray-400">
            🏆 Win quizzes, spin wheels & gift friends to boost your position!
          </p>
          {onOpenSpeedRun && (
            <button
              onClick={onOpenSpeedRun}
              className="px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white font-bold text-[11px] flex items-center gap-1 shadow"
            >
              <Zap className="w-3 h-3" />
              <span>Challenge Rivals Now</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
