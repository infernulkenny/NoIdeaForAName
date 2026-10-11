import React, { useState } from 'react';
import { Sparkles, Trophy, Gift, Zap, Skull, RefreshCw, X, Award, BookOpen, Key, Dices } from 'lucide-react';
import { UserAccount, Book } from '../types';
import { useTheme } from '../themes/ThemeContext';

interface DarkWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
  allBooks?: Book[];
  onClaimReward: (rewardType: string, value: string | number, details?: any) => void;
  onDeductCoins?: (amount: number) => boolean;
  onUnlockBookDirect?: (bookId: string, bookTitle: string) => void;
  onApplyRngCodeDirect?: (code: string, discountRate: number, targetBookId?: string) => void;
}

export type WheelMode = 'classic' | 'exotic' | 'rng_codes';

export interface SectorItem {
  label: string;
  sublabel?: string;
  rewardType: 'coins' | 'xp' | 'token' | 'title' | 'exotic_book' | 'rng_code';
  value: string | number;
  bookId?: string;
  discountRate?: number;
  bonusCoins?: number;
  bonusXp?: number;
  color: string;
}

const CLASSIC_SECTORS: SectorItem[] = [
  { label: '🪙 +250 Coins', rewardType: 'coins', value: 250, color: 'bg-amber-950 border-amber-500 text-amber-300 font-bold' },
  { label: '🗝️ DRACO_666', sublabel: '+200 XP & +150 Coins', rewardType: 'token', value: 'DRACO_666', bonusXp: 200, bonusCoins: 150, color: 'bg-red-950 border-red-500 text-red-300' },
  { label: '🪙 +500 Coins', rewardType: 'coins', value: 500, color: 'bg-yellow-950 border-amber-400 text-yellow-200 font-extrabold' },
  { label: '⚡ +300 XP Boost', rewardType: 'xp', value: 300, color: 'bg-purple-950 border-purple-500 text-purple-300' },
  { label: '🪙 +100 Coins', rewardType: 'coins', value: 100, color: 'bg-emerald-950 border-emerald-500 text-emerald-300' },
  { label: '👑 Shadow Archmage', sublabel: '+300 XP Title', rewardType: 'title', value: 'Shadow Archmage', bonusXp: 300, color: 'bg-indigo-950 border-indigo-500 text-indigo-200' },
  { label: '🪙 +1000 Mega Coins', rewardType: 'coins', value: 1000, color: 'bg-amber-900 border-amber-400 text-amber-200 font-extrabold shadow-lg' },
  { label: '🗝️ OMNI_KEY_2026', sublabel: '+500 XP & +300 Coins', rewardType: 'token', value: 'OMNI_KEY_2026', bonusXp: 500, bonusCoins: 300, color: 'bg-rose-950 border-rose-500 text-rose-200 font-bold' },
];

const EXOTIC_BOOKS_SECTORS: SectorItem[] = [
  { label: '📕 Frankenstein', sublabel: 'Mary Shelley', rewardType: 'exotic_book', value: 'Frankenstein; or, The Modern Prometheus', bookId: 'shelley-frankenstein', bonusXp: 300, color: 'bg-red-950 border-red-500 text-red-200 font-bold' },
  { label: '🦇 Dracula', sublabel: 'Bram Stoker', rewardType: 'exotic_book', value: 'Dracula', bookId: 'stoker-dracula', bonusXp: 300, color: 'bg-purple-950 border-purple-500 text-purple-200 font-bold' },
  { label: '🐙 Call of Cthulhu', sublabel: 'H.P. Lovecraft', rewardType: 'exotic_book', value: 'The Call of Cthulhu', bookId: 'lovecraft-cthulhu', bonusXp: 400, color: 'bg-teal-950 border-teal-500 text-teal-200 font-bold' },
  { label: '📜 Art of War', sublabel: 'Sun Tzu', rewardType: 'exotic_book', value: 'The Art of War', bookId: 'sun-tzu-art-of-war', bonusXp: 300, color: 'bg-amber-950 border-amber-500 text-amber-200 font-bold' },
  { label: '🎨 Dorian Gray', sublabel: 'Oscar Wilde', rewardType: 'exotic_book', value: 'The Picture of Dorian Gray', bookId: 'wilde-dorian-gray', bonusXp: 300, color: 'bg-pink-950 border-pink-500 text-pink-200 font-bold' },
  { label: '🔥 Dante\'s Inferno', sublabel: 'Dante Alighieri', rewardType: 'exotic_book', value: 'Inferno', bookId: 'dante-inferno', bonusXp: 400, color: 'bg-orange-950 border-orange-500 text-orange-200 font-bold' },
  { label: '👑 The Prince', sublabel: 'Niccolò Machiavelli', rewardType: 'exotic_book', value: 'The Prince', bookId: 'machiavelli-prince', bonusXp: 350, color: 'bg-indigo-950 border-indigo-500 text-indigo-200 font-bold' },
  { label: '🌌 Poe\'s Raven', sublabel: 'Edgar Allan Poe', rewardType: 'exotic_book', value: 'Tales of Mystery and Imagination', bookId: 'poe-tales', bonusXp: 350, color: 'bg-slate-900 border-slate-400 text-slate-200 font-bold' },
];

const RNG_CODES_SECTORS: SectorItem[] = [
  { label: '🎲 RNG_GOD_99', sublabel: '99% OFF + 200 XP + 150 Coins', rewardType: 'rng_code', value: 'RNG_GOD_99', discountRate: 0.01, bonusXp: 200, bonusCoins: 150, color: 'bg-emerald-950 border-emerald-500 text-emerald-300 font-bold' },
  { label: '⚡ LUCKY_STRIKE_90', sublabel: '90% OFF + 200 XP + 150 Coins', rewardType: 'rng_code', value: 'LUCKY_STRIKE_90', discountRate: 0.10, bonusXp: 200, bonusCoins: 150, color: 'bg-yellow-950 border-amber-400 text-yellow-200 font-bold' },
  { label: '🗝️ DRACO_666', sublabel: '100% Free + 300 XP + 200 Coins', rewardType: 'token', value: 'DRACO_666', bonusXp: 300, bonusCoins: 200, color: 'bg-red-950 border-red-500 text-red-300 font-bold' },
  { label: '💎 EXOTIC_80', sublabel: '80% OFF + 200 XP + 150 Coins', rewardType: 'rng_code', value: 'EXOTIC_80', discountRate: 0.20, bonusXp: 200, bonusCoins: 150, color: 'bg-purple-950 border-purple-500 text-purple-200 font-bold' },
  { label: '👑 DARKNESS_OVERLORD', sublabel: '100% Free + 500 XP + 300 Coins', rewardType: 'token', value: 'DARKNESS_OVERLORD', bonusXp: 500, bonusCoins: 300, color: 'bg-indigo-950 border-indigo-500 text-indigo-300 font-bold' },
  { label: '🧪 ALCHEMIST_777', sublabel: '77% OFF + 200 XP + 150 Coins', rewardType: 'rng_code', value: 'ALCHEMIST_777', discountRate: 0.23, bonusXp: 200, bonusCoins: 150, color: 'bg-blue-950 border-blue-500 text-blue-200 font-bold' },
  { label: '🔮 MYSTIC_OCTOPUS', sublabel: '100% Free + 300 XP + 200 Coins', rewardType: 'token', value: 'MYSTIC_OCTOPUS', bonusXp: 300, bonusCoins: 200, color: 'bg-teal-950 border-teal-500 text-teal-200 font-bold' },
  { label: '⚡ PHANTOM_CHIP', sublabel: 'Secret Token + 300 XP + 200 Coins', rewardType: 'token', value: 'PHANTOM_CHIP', bonusXp: 300, bonusCoins: 200, color: 'bg-fuchsia-950 border-fuchsia-500 text-fuchsia-200 font-bold' },
];

export const generateRngSectors = (mode: WheelMode, allBooks?: Book[]): SectorItem[] => {
  if (mode === 'classic') {
    const coinPrizes = [150, 250, 400, 500, 750, 1000, 1500, 2000];
    const xpPrizes = [200, 300, 500, 750, 1000];
    const tokens = ['DRACO_666', 'OMNI_KEY_2026', 'SHADOW_LORD_99', 'RAVEN_FREE_100', 'ALCHEMIST_777', 'MYSTIC_OCTOPUS'];
    const titles = ['Shadow Archmage', 'Master Alchemist', 'Grand Codex Scholar', 'Demon Slayer', 'Void Walker'];

    return [
      { label: `🪙 +${coinPrizes[Math.floor(Math.random() * coinPrizes.length)]} Coins`, rewardType: 'coins', value: coinPrizes[Math.floor(Math.random() * coinPrizes.length)], color: 'bg-amber-950 border-amber-500 text-amber-300 font-bold' },
      { label: `🗝️ ${tokens[Math.floor(Math.random() * tokens.length)]}`, sublabel: '+250 XP & +150 Coins', rewardType: 'token', value: tokens[Math.floor(Math.random() * tokens.length)], bonusXp: 250, bonusCoins: 150, color: 'bg-red-950 border-red-500 text-red-300' },
      { label: `🪙 +${coinPrizes[Math.floor(Math.random() * coinPrizes.length)]} Jackpot`, rewardType: 'coins', value: coinPrizes[Math.floor(Math.random() * coinPrizes.length)], color: 'bg-yellow-950 border-amber-400 text-yellow-200 font-extrabold' },
      { label: `⚡ +${xpPrizes[Math.floor(Math.random() * xpPrizes.length)]} XP Boost`, rewardType: 'xp', value: xpPrizes[Math.floor(Math.random() * xpPrizes.length)], color: 'bg-purple-950 border-purple-500 text-purple-300' },
      { label: `🪙 +${coinPrizes[Math.floor(Math.random() * coinPrizes.length)]} Coins`, rewardType: 'coins', value: coinPrizes[Math.floor(Math.random() * coinPrizes.length)], color: 'bg-emerald-950 border-emerald-500 text-emerald-300' },
      { label: `👑 ${titles[Math.floor(Math.random() * titles.length)]}`, sublabel: '+300 XP Title', rewardType: 'title', value: titles[Math.floor(Math.random() * titles.length)], bonusXp: 300, color: 'bg-indigo-950 border-indigo-500 text-indigo-200' },
      { label: `🪙 +${coinPrizes[Math.floor(Math.random() * coinPrizes.length)]} Mega Coins`, rewardType: 'coins', value: coinPrizes[Math.floor(Math.random() * coinPrizes.length)], color: 'bg-amber-900 border-amber-400 text-amber-200 font-extrabold shadow-lg' },
      { label: `🗝️ ${tokens[Math.floor(Math.random() * tokens.length)]}`, sublabel: '+500 XP & +300 Coins', rewardType: 'token', value: tokens[Math.floor(Math.random() * tokens.length)], bonusXp: 500, bonusCoins: 300, color: 'bg-rose-950 border-rose-500 text-rose-200 font-bold' },
    ];
  } else if (mode === 'exotic') {
    return [...EXOTIC_BOOKS_SECTORS].sort(() => Math.random() - 0.5);
  } else {
    const prefixes = ['RNG_STRIKE_', 'LUCKY_DICE_', 'EXOTIC_FLAME_', 'SUPER_VAULT_', 'SHADOW_LUCK_', 'MYSTIC_GOLD_'];
    const rates = [0.01, 0.05, 0.10, 0.15, 0.20, 0.23];
    const colors = [
      'bg-emerald-950 border-emerald-500 text-emerald-300 font-bold',
      'bg-yellow-950 border-amber-400 text-yellow-200 font-bold',
      'bg-red-950 border-red-500 text-red-300 font-bold',
      'bg-purple-950 border-purple-500 text-purple-200 font-bold',
      'bg-indigo-950 border-indigo-500 text-indigo-300 font-bold',
      'bg-blue-950 border-blue-500 text-blue-200 font-bold',
      'bg-teal-950 border-teal-500 text-teal-200 font-bold',
      'bg-fuchsia-950 border-fuchsia-500 text-fuchsia-200 font-bold'
    ];

    return Array.from({ length: 8 }).map((_, i) => {
      const p = prefixes[Math.floor(Math.random() * prefixes.length)];
      const num = 75 + Math.floor(Math.random() * 24);
      const codeName = `${p}${num}`;
      const rate = rates[Math.floor(Math.random() * rates.length)];
      const percentOff = Math.round((1 - rate) * 100);
      return {
        label: `🎲 ${codeName}`,
        sublabel: `${percentOff}% OFF + 200 XP + 150 Coins`,
        rewardType: 'rng_code',
        value: codeName,
        discountRate: rate,
        bonusXp: 200,
        bonusCoins: 150,
        color: colors[i % colors.length],
      };
    });
  }
};

export const DarkWheelModal: React.FC<DarkWheelModalProps> = ({
  isOpen,
  onClose,
  user,
  allBooks,
  onClaimReward,
  onDeductCoins,
  onUnlockBookDirect,
  onApplyRngCodeDirect,
}) => {
  const { theme } = useTheme();
  const [wheelMode, setWheelMode] = useState<WheelMode>('classic');
  const [sectors, setSectors] = useState<SectorItem[]>(() => generateRngSectors('classic', allBooks));
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [wonReward, setWonReward] = useState<SectorItem | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Update sectors when wheelMode changes
  const handleSwitchMode = (mode: WheelMode) => {
    if (isSpinning) return;
    setWheelMode(mode);
    setSectors(generateRngSectors(mode, allBooks));
    setWonReward(null);
    setErrorMessage(null);
  };

  if (!isOpen) return null;

  const getSpinCost = (): number => {
    switch (wheelMode) {
      case 'exotic': return 1000;
      case 'rng_codes': return 75;
      default: return 25;
    }
  };

  const spinCost = getSpinCost();

  const handleSpin = () => {
    if (isSpinning) return;
    setErrorMessage(null);

    // Verify user balance & deduct coins
    if (onDeductCoins && user) {
      const userCoins = user.coins ?? 200;
      if (userCoins < spinCost) {
        setErrorMessage(`Insufficient Obsidian Coins! You have 🪙 ${userCoins} coins, but you need 🪙 ${spinCost} to spin.`);
        return;
      }
      const success = onDeductCoins(spinCost);
      if (!success) return;
    }

    setIsSpinning(true);
    setWonReward(null);

    const extraRounds = 6 + Math.floor(Math.random() * 4);
    const randomIndex = Math.floor(Math.random() * sectors.length);
    const sectorDegree = 360 / sectors.length;
    const targetDegree = extraRounds * 360 + randomIndex * sectorDegree + sectorDegree / 2;

    setRotation(targetDegree);

    setTimeout(() => {
      setIsSpinning(false);
      const reward = sectors[randomIndex];
      
      // Calculate theme luck bonus payout if coin reward
      const luckMult = theme.wheelLuckMultiplier || 1.0;
      const finalCoinValue = typeof reward.value === 'number' && reward.rewardType === 'coins'
        ? Math.round(reward.value * (luckMult >= 1.5 ? 1.2 : 1.0))
        : reward.value;

      setWonReward({ ...reward, value: finalCoinValue });

      // Trigger appropriate reward callback with bonus XP & Coins
      if (reward.rewardType === 'exotic_book' && reward.bookId) {
        if (onUnlockBookDirect) {
          onUnlockBookDirect(reward.bookId, String(reward.value));
        } else {
          onClaimReward('exotic_book', reward.bookId, { title: reward.value });
        }
      } else if (reward.rewardType === 'rng_code' && reward.discountRate !== undefined) {
        if (onApplyRngCodeDirect) {
          onApplyRngCodeDirect(String(reward.value), reward.discountRate);
        }
        onClaimReward('token', reward.value);
      } else {
        onClaimReward(reward.rewardType, finalCoinValue);
      }

      // Re-shuffle sectors for the next spin!
      setTimeout(() => {
        setSectors(generateRngSectors(wheelMode, allBooks));
      }, 1000);
    }, 3800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md animate-in fade-in">
      <div
        className="relative w-full max-w-xl overflow-hidden rounded-2xl border-2 p-6 text-purple-100 shadow-2xl space-y-5"
        style={{
          background: `linear-gradient(180deg, ${theme.colors.bgHeader}, ${theme.colors.bgBase})`,
          borderColor: theme.colors.primary,
          boxShadow: `0 0 40px ${theme.colors.accentGlow}, 0 20px 60px rgba(0,0,0,0.8)`,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: `${theme.colors.primary}40` }}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl" style={{ background: `${theme.colors.primary}30`, border: `1px solid ${theme.colors.primary}` }}>
              <Gift className="h-6 w-6 animate-bounce" style={{ color: theme.colors.primary }} />
            </div>
            <div>
              <h3 className="font-cinzel text-lg font-bold tracking-wide flex items-center gap-2" style={{ color: theme.colors.textPrimary }}>
                Dark Alchemy Wheel of Fate 🎡
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold border" style={{ background: `${theme.colors.primary}30`, borderColor: theme.colors.primary, color: theme.colors.primary }}>
                  {theme.wheelLuckLabel}
                </span>
              </h3>
              <p className="text-xs font-mono" style={{ color: theme.colors.textMuted }}>
                Spin for rewards, 1000-coin Exotic Books & RNG Discount Codes!
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 transition-colors"
            style={{ color: theme.colors.textMuted }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Wheel Mode Selector Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-xl bg-black/50 border" style={{ borderColor: `${theme.colors.primary}30` }}>
          <button
            onClick={() => handleSwitchMode('classic')}
            disabled={isSpinning}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-mono font-bold transition-all uppercase tracking-wider ${
              wheelMode === 'classic'
                ? 'bg-amber-600 text-white shadow-lg scale-[1.02]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Classic (🪙25)</span>
          </button>

          <button
            onClick={() => handleSwitchMode('exotic')}
            disabled={isSpinning}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-mono font-bold transition-all uppercase tracking-wider ${
              wheelMode === 'exotic'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg scale-[1.02] ring-2 ring-purple-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span>Exotic (🪙1000)</span>
          </button>

          <button
            onClick={() => handleSwitchMode('rng_codes')}
            disabled={isSpinning}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-mono font-bold transition-all uppercase tracking-wider ${
              wheelMode === 'rng_codes'
                ? 'bg-emerald-600 text-white shadow-lg scale-[1.02]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Dices className="w-3.5 h-3.5 text-emerald-200" />
            <span>RNG Codes (🪙75)</span>
          </button>
        </div>

        {/* Wheel Display Container */}
        <div className="relative flex justify-center items-center py-4">
          {/* Pointer */}
          <div className="absolute -top-1 z-20 text-3xl drop-shadow-[0_0_12px_rgba(239,68,68,1)] animate-pulse" style={{ color: theme.colors.primary }}>
            ▼
          </div>

          {/* Rotating Wheel Container */}
          <div
            className="w-64 h-64 rounded-full border-4 shadow-2xl relative overflow-hidden transition-all duration-[3800ms] ease-out flex items-center justify-center bg-black"
            style={{
              transform: `rotate(${rotation}deg)`,
              borderColor: theme.colors.primary,
              boxShadow: `0 0 30px ${theme.colors.accentGlow}`,
            }}
          >
            {sectors.map((sector, index) => {
              const angle = (360 / sectors.length) * index;
              return (
                <div
                  key={index}
                  className="absolute w-full h-full flex justify-center pt-2.5 font-mono text-[10px] font-bold uppercase tracking-tighter text-center"
                  style={{
                    transform: `rotate(${angle}deg)`,
                    transformOrigin: '50% 50%',
                  }}
                >
                  <div className={`px-2 py-1 rounded border shadow-lg max-w-[120px] ${sector.color}`}>
                    <div>{sector.label}</div>
                    {sector.sublabel && (
                      <div className="text-[8px] opacity-80 normal-case font-sans truncate">{sector.sublabel}</div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Center Orb */}
            <div
              className="absolute z-10 w-14 h-14 rounded-full border-2 flex items-center justify-center text-xl font-bold text-white shadow-inner"
              style={{
                background: theme.colors.bgCard,
                borderColor: theme.colors.primary,
              }}
            >
              {wheelMode === 'exotic' ? '📚' : wheelMode === 'rng_codes' ? '🎲' : '💀'}
            </div>
          </div>
        </div>

        {/* Spin Cost & Balance Banner */}
        <div className="flex items-center justify-between bg-black/60 border rounded-xl px-4 py-2.5 text-xs font-mono" style={{ borderColor: `${theme.colors.primary}40` }}>
          <span style={{ color: theme.colors.textMuted }}>
            Mode: <strong className="uppercase" style={{ color: theme.colors.primary }}>{wheelMode.replace('_', ' ')}</strong>
            {' • '}Spin Cost: <strong className="text-amber-300">🪙 {spinCost} Coins</strong>
          </span>
          <span className="text-amber-300 font-bold">Your Balance: 🪙 {user?.coins ?? 200}</span>
        </div>

        {/* Error Message */}
        {errorMessage && (
          <div className="bg-red-950/90 border border-red-500 p-2.5 rounded-xl text-center text-xs font-mono text-red-200">
            ⚠️ {errorMessage}
          </div>
        )}

        {/* Spin Button */}
        <div className="text-center space-y-3">
          <button
            onClick={handleSpin}
            disabled={isSpinning}
            className="w-full rounded-xl py-3.5 font-cinzel text-sm font-bold text-white uppercase tracking-widest transition-all duration-300 disabled:opacity-50 shadow-xl"
            style={{
              background: `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.primaryHover})`,
              boxShadow: `0 0 20px ${theme.colors.accentGlow}`,
            }}
          >
            {isSpinning
              ? '🔮 Wheel of Fate Spinning...'
              : wheelMode === 'exotic'
              ? '💎 Spin for Exotic Tome (🪙 1000 Coins)'
              : wheelMode === 'rng_codes'
              ? '🎲 Spin for RNG Discount Codes (🪙 75 Coins)'
              : '⚡ Spin Wheel of Darkness (🪙 25 Coins)'}
          </button>

          {wonReward && (
            <div
              className="rounded-xl border-2 p-4 text-xs font-bold text-center animate-in zoom-in-95 space-y-1.5"
              style={{
                background: `${theme.colors.bgCard}`,
                borderColor: theme.colors.primary,
              }}
            >
              <div className="text-sm uppercase tracking-wider text-amber-300 flex items-center justify-center gap-2">
                <span>🎉 REWARD UNLOCKED! 🎉</span>
              </div>
              <p className="font-mono text-base text-white">{wonReward.label}</p>
              {wonReward.sublabel && (
                <p className="text-xs text-amber-200 font-serif italic">{wonReward.sublabel}</p>
              )}
              <p className="text-[11px] text-emerald-300 font-mono mt-1">
                {wonReward.rewardType === 'exotic_book'
                  ? `✨ Tome "${wonReward.value}" was unlocked in your library archives!`
                  : wonReward.rewardType === 'rng_code'
                  ? `✨ Code "${wonReward.value}" claimed & applied for discount privileges!`
                  : '✨ Added directly to your Scholar Vault profile!'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
