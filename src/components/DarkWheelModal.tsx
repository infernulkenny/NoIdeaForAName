import React, { useState } from 'react';
import { Sparkles, Trophy, Gift, Zap, Skull, RefreshCw, X, Award, BookOpen, Key, Dices, Lock, Star, Flame } from 'lucide-react';
import { UserAccount, Book } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { Numeric } from './ui/Numeric';
import { CheckDraw } from './ui/CheckDraw';
import { InlineNotice } from './ui/InlineNotice';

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
  { label: '+250 Coins', rewardType: 'coins', value: 250, color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
  { label: 'DRACO_666', sublabel: '+200 XP & +150 Coins', rewardType: 'token', value: 'DRACO_666', bonusXp: 200, bonusCoins: 150, color: 'bg-[var(--status-error-soft)] border-[var(--status-error)] text-[var(--status-error)]' },
  { label: '+500 Coins', rewardType: 'coins', value: 500, color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
  { label: '+300 XP Boost', rewardType: 'xp', value: 300, color: 'bg-[var(--accent-primary-soft)] border-[var(--border-hairline)] text-[var(--accent-primary)]' },
  { label: '+100 Coins', rewardType: 'coins', value: 100, color: 'bg-[var(--status-success-soft)] border-[var(--status-success)] text-[var(--status-success)]' },
  { label: 'Shadow Archmage', sublabel: '+300 XP Title', rewardType: 'title', value: 'Shadow Archmage', bonusXp: 300, color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
  { label: '+1000 Mega Coins', rewardType: 'coins', value: 1000, color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
  { label: 'OMNI_KEY_2026', sublabel: '+500 XP & +300 Coins', rewardType: 'token', value: 'OMNI_KEY_2026', bonusXp: 500, bonusCoins: 300, color: 'bg-[var(--status-error-soft)] border-[var(--status-error)] text-[var(--status-error)]' },
];

const EXOTIC_BOOKS_SECTORS: SectorItem[] = [
  { label: 'Frankenstein', sublabel: 'Mary Shelley', rewardType: 'exotic_book', value: 'Frankenstein; or, The Modern Prometheus', bookId: 'shelley-frankenstein', bonusXp: 300, color: 'bg-[var(--status-error-soft)] border-[var(--status-error)] text-[var(--status-error)]' },
  { label: 'Dracula', sublabel: 'Bram Stoker', rewardType: 'exotic_book', value: 'Dracula', bookId: 'stoker-dracula', bonusXp: 300, color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
  { label: 'Call of Cthulhu', sublabel: 'H.P. Lovecraft', rewardType: 'exotic_book', value: 'The Call of Cthulhu', bookId: 'lovecraft-cthulhu', bonusXp: 400, color: 'bg-[var(--accent-primary-soft)] border-[var(--border-hairline)] text-[var(--accent-primary)]' },
  { label: 'Art of War', sublabel: 'Sun Tzu', rewardType: 'exotic_book', value: 'The Art of War', bookId: 'sun-tzu-art-of-war', bonusXp: 300, color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
  { label: 'Dorian Gray', sublabel: 'Oscar Wilde', rewardType: 'exotic_book', value: 'The Picture of Dorian Gray', bookId: 'wilde-dorian-gray', bonusXp: 300, color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
  { label: "Dante's Inferno", sublabel: 'Dante Alighieri', rewardType: 'exotic_book', value: 'Inferno', bookId: 'dante-inferno', bonusXp: 400, color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
  { label: 'The Prince', sublabel: 'Niccolo Machiavelli', rewardType: 'exotic_book', value: 'The Prince', bookId: 'machiavelli-prince', bonusXp: 350, color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
  { label: "Poe's Raven", sublabel: 'Edgar Allan Poe', rewardType: 'exotic_book', value: 'Tales of Mystery and Imagination', bookId: 'poe-tales', bonusXp: 350, color: 'bg-[var(--text-muted)] border-[var(--border-hairline)] text-[var(--text-secondary)]' },
];

const RNG_CODES_SECTORS: SectorItem[] = [
  { label: 'RNG_GOD_99', sublabel: '99% OFF + 200 XP + 150 Coins', rewardType: 'rng_code', value: 'RNG_GOD_99', discountRate: 0.01, bonusXp: 200, bonusCoins: 150, color: 'bg-[var(--status-success-soft)] border-[var(--status-success)] text-[var(--status-success)]' },
  { label: 'LUCKY_STRIKE_90', sublabel: '90% OFF + 200 XP + 150 Coins', rewardType: 'rng_code', value: 'LUCKY_STRIKE_90', discountRate: 0.10, bonusXp: 200, bonusCoins: 150, color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
  { label: 'DRACO_666', sublabel: '100% Free + 300 XP + 200 Coins', rewardType: 'token', value: 'DRACO_666', bonusXp: 300, bonusCoins: 200, color: 'bg-[var(--status-error-soft)] border-[var(--status-error)] text-[var(--status-error)]' },
  { label: 'EXOTIC_80', sublabel: '80% OFF + 200 XP + 150 Coins', rewardType: 'rng_code', value: 'EXOTIC_80', discountRate: 0.20, bonusXp: 200, bonusCoins: 150, color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
  { label: 'DARKNESS_OVERLORD', sublabel: '100% Free + 500 XP + 300 Coins', rewardType: 'token', value: 'DARKNESS_OVERLORD', bonusXp: 500, bonusCoins: 300, color: 'bg-[var(--accent-primary-soft)] border-[var(--border-hairline)] text-[var(--accent-primary)]' },
  { label: 'ALCHEMIST_777', sublabel: '77% OFF + 200 XP + 150 Coins', rewardType: 'rng_code', value: 'ALCHEMIST_777', discountRate: 0.23, bonusXp: 200, bonusCoins: 150, color: 'bg-[var(--accent-primary-soft)] border-[var(--border-hairline)] text-[var(--accent-primary)]' },
  { label: 'MYSTIC_OCTOPUS', sublabel: '100% Free + 300 XP + 200 Coins', rewardType: 'token', value: 'MYSTIC_OCTOPUS', bonusXp: 300, bonusCoins: 200, color: 'bg-[var(--accent-primary-soft)] border-[var(--border-hairline)] text-[var(--accent-primary)]' },
  { label: 'PHANTOM_CHIP', sublabel: 'Secret Token + 300 XP + 200 Coins', rewardType: 'token', value: 'PHANTOM_CHIP', bonusXp: 300, bonusCoins: 200, color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
];

export const generateRngSectors = (mode: WheelMode, allBooks?: Book[]): SectorItem[] => {
  if (mode === 'classic') {
    const coinPrizes = [150, 250, 400, 500, 750, 1000, 1500, 2000];
    const xpPrizes = [200, 300, 500, 750, 1000];
    const tokens = ['DRACO_666', 'OMNI_KEY_2026', 'SHADOW_LORD_99', 'RAVEN_FREE_100', 'ALCHEMIST_777', 'MYSTIC_OCTOPUS'];
    const titles = ['Shadow Archmage', 'Master Alchemist', 'Grand Codex Scholar', 'Demon Slayer', 'Void Walker'];
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    return [
      { label: `+${pick(coinPrizes)} Coins`, rewardType: 'coins', value: pick(coinPrizes), color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
      { label: `${pick(tokens)}`, sublabel: '+250 XP & +150 Coins', rewardType: 'token', value: pick(tokens), bonusXp: 250, bonusCoins: 150, color: 'bg-[var(--status-error-soft)] border-[var(--status-error)] text-[var(--status-error)]' },
      { label: `+${pick(coinPrizes)} Jackpot`, rewardType: 'coins', value: pick(coinPrizes), color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
      { label: `+${pick(xpPrizes)} XP Boost`, rewardType: 'xp', value: pick(xpPrizes), color: 'bg-[var(--accent-primary-soft)] border-[var(--border-hairline)] text-[var(--accent-primary)]' },
      { label: `+${pick(coinPrizes)} Coins`, rewardType: 'coins', value: pick(coinPrizes), color: 'bg-[var(--status-success-soft)] border-[var(--status-success)] text-[var(--status-success)]' },
      { label: `${pick(titles)}`, sublabel: '+300 XP Title', rewardType: 'title', value: pick(titles), bonusXp: 300, color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
      { label: `+${pick(coinPrizes)} Mega Coins`, rewardType: 'coins', value: pick(coinPrizes), color: 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]' },
      { label: `${pick(tokens)}`, sublabel: '+500 XP & +300 Coins', rewardType: 'token', value: pick(tokens), bonusXp: 500, bonusCoins: 300, color: 'bg-[var(--status-error-soft)] border-[var(--status-error)] text-[var(--status-error)]' },
    ];
  } else if (mode === 'exotic') {
    return [...EXOTIC_BOOKS_SECTORS].sort(() => Math.random() - 0.5);
  } else {
    const prefixes = ['RNG_STRIKE_', 'LUCKY_DICE_', 'EXOTIC_FLAME_', 'SUPER_VAULT_', 'SHADOW_LUCK_', 'MYSTIC_GOLD_'];
    const rates = [0.01, 0.05, 0.10, 0.15, 0.20, 0.23];
    return Array.from({ length: 8 }).map((_, i) => {
      const p = prefixes[Math.floor(Math.random() * prefixes.length)];
      const num = 75 + Math.floor(Math.random() * 24);
      const codeName = `${p}${num}`;
      const rate = rates[Math.floor(Math.random() * rates.length)];
      return {
        label: codeName,
        sublabel: `${Math.round((1 - rate) * 100)}% OFF + 200 XP + 150 Coins`,
        rewardType: 'rng_code',
        value: codeName,
        discountRate: rate,
        bonusXp: 200,
        bonusCoins: 150,
        color: i % 2 === 0 ? 'bg-[var(--accent-primary-soft)] border-[var(--border-hairline)] text-[var(--accent-primary)]' : 'bg-[var(--accent-secondary-soft)] border-[var(--border-hairline)] text-[var(--accent-secondary-strong)]',
      };
    });
  }
};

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

    if (onDeductCoins && user) {
      const userCoins = user.coins ?? 200;
      if (userCoins < spinCost) {
        setErrorMessage(`Insufficient Obsidian Coins — you have ${userCoins}, need ${spinCost} to spin. Earn more by reading or completing quests.`);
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
      const luckMult = theme.wheelLuckMultiplier || 1.0;
      const finalCoinValue = typeof reward.value === 'number' && reward.rewardType === 'coins'
        ? Math.round(reward.value * (luckMult >= 1.5 ? 1.2 : 1.0))
        : reward.value;

      setWonReward({ ...reward, value: finalCoinValue });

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

      setTimeout(() => {
        setSectors(generateRngSectors(wheelMode, allBooks));
      }, 1000);
    }, 3800);
  };

  const WheelGlyph = wheelMode === 'exotic' ? BookOpen : wheelMode === 'rng_codes' ? Dices : Skull;

  const spinLabel = isSpinning
    ? 'Wheel of Fate Spinning…'
    : wheelMode === 'exotic'
      ? 'Spin for Exotic Tome'
      : wheelMode === 'rng_codes'
        ? 'Spin for RNG Discount Codes'
        : 'Spin Wheel of Fate';

  const rewardDetail = wonReward
    ? wonReward.rewardType === 'exotic_book'
      ? 'Tome "' + String(wonReward.value) + '" unlocked in your library archives!'
      : wonReward.rewardType === 'rng_code'
        ? 'Code "' + String(wonReward.value) + '" claimed & applied for discount privileges!'
        : 'Added directly to your Scholar Vault profile!'
    : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--scrim)]">
      <div className="relative w-full max-w-xl overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-floating)] space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-[var(--radius-sm)] flex items-center justify-center shadow-[var(--shadow-raised)]" style={{ background: 'var(--accent-primary-soft)' }}>
              <Gift className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-title text-[var(--text-primary)] leading-none flex items-center gap-2">
                Dark Alchemy Wheel of Fate
                <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] px-2 py-0.5 rounded-[var(--radius-pill)] border border-[var(--border-hairline)] uppercase tracking-wider whitespace-nowrap">
                  {theme.wheelLuckLabel}
                </span>
              </h3>
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">Spin for rewards, Exotic Books & RNG Discount Codes.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-[var(--radius-sm)] hover:bg-[var(--bg-recessed)] transition" aria-label="Close">
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Wheel Mode Selector Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)] shadow-[var(--shadow-pressed)]">
          {[
            { id: 'classic', label: 'Classic', cost: 25, glyph: Sparkles },
            { id: 'exotic', label: 'Exotic', cost: 1000, glyph: BookOpen },
            { id: 'rng_codes', label: 'RNG Codes', cost: 75, glyph: Dices },
          ].map((m) => {
            const active = wheelMode === m.id;
            const Glyph = m.glyph;
            return (
              <button key={m.id} type="button" onClick={() => handleSwitchMode(m.id as WheelMode)} disabled={isSpinning} className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-medium uppercase tracking-wider transition-colors transition-transform transition-opacity shadow-[var(--shadow-raised)] ${active ? 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)] border-transparent hover:bg-[var(--bg-recessed)]'}`}>
                <Glyph className="w-3.5 h-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                <span className="whitespace-nowrap">{m.label} (<Numeric value={m.cost} /> coins)</span>
              </button>
            );
          })}
        </div>

        {/* Wheel Display Container */}
        <div className="relative flex justify-center items-center py-4">
          <div className="absolute -top-1 z-20 text-3xl text-[var(--accent-secondary-strong)] animate-pulse" aria-hidden="true">▼</div>
          <div className="w-64 h-64 rounded-full border-4 shadow-[var(--shadow-floating)] relative overflow-hidden flex items-center justify-center bg-[var(--bg-surface)]" style={{ transform: `rotate(${rotation}deg)`, borderColor: 'var(--accent-primary)', transition: 'transform 3800ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
            {sectors.map((sector, index) => {
              const angle = (360 / sectors.length) * index;
              return (
                <div key={index} className="absolute w-full h-full flex justify-center pt-2.5 font-mono text-[var(--text-meta-size)] font-bold uppercase tracking-tighter text-center" style={{ transform: `rotate(${angle}deg)`, transformOrigin: '50% 50%' }}>
                  <div className={`px-2 py-1 rounded-[var(--radius-sm)] border shadow-[var(--shadow-pressed)] max-w-[120px] ${sector.color}`}>
                    <div className="text-[var(--text-meta-size)] whitespace-nowrap">{sector.label}</div>
                    {sector.sublabel && <div className="text-xs opacity-70 normal-case font-ui truncate whitespace-nowrap">{sector.sublabel}</div>}
                  </div>
                </div>
              );
            })}
            <div className="absolute z-10 w-14 h-14 rounded-full border-2 flex items-center justify-center text-xl font-bold shadow-[var(--shadow-raised)]" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--accent-primary)' }}>
              <WheelGlyph className="w-6 h-6 text-[var(--accent-primary)]" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Spin Cost & Balance Banner */}
        <div className="flex items-center justify-between surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-sm)] border border-[var(--border-hairline)] px-3 py-2 text-[var(--text-meta-size)] font-medium whitespace-nowrap">
          <span className="flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-[var(--accent-primary)]" /> Mode: <span className="font-semibold text-[var(--text-primary)] uppercase">{wheelMode.replace('_', ' ')}</span></span>
          <span>•</span>
          <span className="flex items-center gap-1">Spin Cost: <span className="font-mono numeric text-[var(--accent-primary)]"><Numeric value={spinCost} /></span> coins</span>
          <span className="ml-auto text-right"><span className="block font-mono text-[var(--text-muted)]">Your Balance</span><span className="block font-mono numeric text-base font-semibold text-[var(--text-primary)]"><Numeric value={user?.coins ?? 200} /></span></span>
        </div>

        {errorMessage && <InlineNotice type="error" message={errorMessage} className="mt-3" />}

        {/* Spin Button */}
        <div className="text-center space-y-3">
          <button type="button" onClick={handleSpin} disabled={isSpinning} className="w-full btn-primary whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed">
            {isSpinning ? (
              <>
                <span className="hidden sm:inline whitespace-nowrap">{spinLabel}</span>
                <Sparkles className="w-4 h-4 animate-spin ml-2" aria-hidden="true" />
              </>
            ) : (
              <>
                <span className="hidden sm:inline whitespace-nowrap">{spinLabel}</span>
                <Numeric value={spinCost} className="ml-1" />
                <span className="hidden sm:inline whitespace-nowrap">coins</span>
              </>
            )}
          </button>

          {wonReward && (
            <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--accent-primary)] p-4 text-center space-y-2">
              <div className="flex items-center justify-center gap-2">
                <CheckDraw checked size={16} />
                <span className="font-mono text-[var(--text-meta-size)] font-semibold text-[var(--accent-primary)] uppercase tracking-wider whitespace-nowrap">Reward Unlocked</span>
              </div>
              <p className="font-display text-title-sm text-[var(--text-primary)] leading-none">{wonReward.label}</p>
              {wonReward.sublabel && <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)] italic">{wonReward.sublabel}</p>}
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] mt-2">{rewardDetail}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

