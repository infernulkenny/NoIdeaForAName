import React, { useState, useEffect } from 'react';
import { Book, UserAccount } from '../types';
import { useTheme } from '../themes/ThemeContext';
import {
  BookOpen, Shield, Sword, X, Heart, Skull, Trophy, CreditCard, Clock,
} from 'lucide-react';

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

interface BossBattleModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
  allBooks: Book[];
  onAddCoins?: (amount: number) => void;
  onUpdateUserStats?: (xpGain: number) => void;
}

const BOSS_ATTACK_TEXT = [
  "The boss casts a shadow spell!",
  "The guardian breathes dark fire!",
  "The book's pages turn into blades!",
  "A cursed quill strikes you!",
  "The boss summons literary monsters!",
];

const PLAYER_ATTACK_TEXT = [
  "You strike with scholarly precision!",
  "Your knowledge pierces the darkness!",
  "The pages tremble at your attack!",
  "A critical hit from the archives!",
  "You unleash a torrent of wisdom!",
];

export const BossBattleModal: React.FC<BossBattleModalProps> = ({
  isOpen,
  onClose,
  user,
  allBooks,
  onAddCoins,
  onUpdateUserStats,
}) => {
  const { theme } = useTheme();
  const [battles, setBattles] = useState<Array<any>>([]);
  const [activeBattle, setActiveBattle] = useState<any | null>(null);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [battleMsg, setBattleMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const borderClr = `${theme.colors.primary}40`;

  useEffect(() => {
    if (isOpen && user) {
      loadBattles();
    }
  }, [isOpen, user]);

  const loadBattles = async () => {
    if (!user) return;
    try {
      const data = await apiFetch(`/api/boss-battles/${encodeURIComponent(user.username)}`);
      setBattles(data.battles || []);
    } catch (err) {
      console.error('Failed to load battles:', err);
    }
  };

  const handleStartBattle = async (book: Book) => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await apiFetch('/api/boss-battles', {
        method: 'POST',
        body: JSON.stringify({
          username: user.username,
          bookId: book.id,
          bookTitle: book.title,
          pageCount: book.pageCount,
          rarity: book.rarity,
        }),
      });
      setActiveBattle(data.battle);
      setSelectedBook(null);
      setBattleMsg(`⚔️ Battle began! The Guardian of "${book.title}" appears!`);
    } catch (err: any) {
      setBattleMsg(`⚠️ ${err.message}`);
    } finally {
      setLoading(false);
    }
    setTimeout(() => setBattleMsg(null), 4000);
  };

  const handleAttack = async (type: 'read' | 'coin') => {
    if (!user || !activeBattle) return;

    let damage: number;

    if (type === 'read') {
      if ((user.readMinutesTotal ?? 0) < 10) {
        setBattleMsg("⚠️ Not enough reading minutes! Read some books first.");
        setTimeout(() => setBattleMsg(null), 3000);
        return;
      }
      damage = Math.floor(Math.random() * 21) + 20;
    } else {
      if ((user.coins ?? 0) < 25) {
        setBattleMsg("⚠️ Not enough Obsidian Coins!");
        setTimeout(() => setBattleMsg(null), 3000);
        return;
      }
      damage = Math.floor(Math.random() * 21) + 30;
    }

    setLoading(true);
    try {
      const data = await apiFetch('/api/boss-battles/attack', {
        method: 'POST',
        body: JSON.stringify({
          battleId: activeBattle.id,
          username: user.username,
          damage,
        }),
      });

      const playerAttackText = PLAYER_ATTACK_TEXT[Math.floor(Math.random() * PLAYER_ATTACK_TEXT.length)];
      const bossAttackText = BOSS_ATTACK_TEXT[Math.floor(Math.random() * BOSS_ATTACK_TEXT.length)];

      setBattleMsg(`${playerAttackText} (−${damage} HP)\n${bossAttackText} (−${data.bossDamage} HP)`);

      if (data.result === 'won') {
        setBattleMsg(`🏆 VICTORY! You defeated the Guardian!\n+${data.battle.rewardCoins} coins • Token: ${data.battle.rewardToken}`);
        if (onAddCoins) onAddCoins(data.battle.rewardCoins);
        if (onUpdateUserStats) onUpdateUserStats(200);
        setActiveBattle(null);
        await loadBattles();
      } else if (data.result === 'lost') {
        setBattleMsg(`💀 DEFEAT! The Guardian overwhelmed you. You can retry or surrender.`);
        await loadBattles();
      } else {
        setActiveBattle(data.battle);
      }
    } catch (err: any) {
      setBattleMsg(`⚠️ ${err.message}`);
    } finally {
      setLoading(false);
    }
    setTimeout(() => setBattleMsg(null), 5000);
  };

  const handleSurrender = async () => {
    if (!user || !activeBattle) return;
    if (!window.confirm('Surrender to the Guardian? You will lose this battle.')) return;
    try {
      await apiFetch(`/api/boss-battles/${activeBattle.id}/surrender`, {
        method: 'POST',
        body: JSON.stringify({ username: user.username }),
      });
      setActiveBattle(null);
      setBattleMsg("You surrendered. The book remains unconquered…");
      await loadBattles();
    } catch (err: any) {
      setBattleMsg(`⚠️ ${err.message}`);
    }
    setTimeout(() => setBattleMsg(null), 4000);
  };

  const hpPercent = (current: number, max: number) => Math.max(0, Math.min(100, (current / max) * 100));

  if (!isOpen) return null;

  const availableBooks = allBooks.filter((b) => {
    const alreadyBattling = battles.some(
      (ba: any) => ba.bookId === b.id && ba.status === 'active'
    );
    return !alreadyBattling;
  });

  const canFight = user ? (user.readMinutesTotal ?? 0) >= 10 || (user.coins ?? 0) >= 25 : false;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md">
      <div
        className="relative w-full max-w-lg rounded-2xl border-2 shadow-2xl overflow-hidden flex flex-col"
        style={{
          background: `linear-gradient(180deg, ${theme.colors.bgHeader}, ${theme.colors.bgBase})`,
          borderColor: theme.colors.primary,
          boxShadow: `0 0 40px ${theme.colors.accentGlow}`,
          color: theme.colors.textPrimary,
          maxHeight: '92vh',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: borderClr }}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl border" style={{ background: `${theme.colors.primary}20`, borderColor: theme.colors.primary }}>
              <Sword className="w-5 h-5" style={{ color: theme.colors.primary }} />
            </div>
            <h3 className="font-cinzel text-lg font-bold" style={{ color: theme.colors.textPrimary }}>
              Boss Battles vs Books ⚔️
            </h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-black/30 text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">

          {/* Battle Msg */}
          {battleMsg && (
            <div className="p-3 rounded-xl border bg-black/40 flex items-center gap-2 text-xs font-mono" style={{ borderColor: borderClr }}>
              <Skull className="w-4 h-4 text-red-400" />
              <span>{battleMsg.split('\n').join(' ')}</span>
            </div>
          )}

          {/* Active Battle */}
          {activeBattle && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl border bg-[#0a0a0a] flex items-center justify-between" style={{ borderColor: borderClr }}>
                <div>
                  <p className="font-cinzel text-sm font-bold text-[#e5e5e5]">
                    {activeBattle.bossName}
                  </p>
                  <p className="text-[10px] font-mono text-[#7a7a7a]">Book: {activeBattle.bookTitle}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono text-red-400 font-bold">
                    Boss: {Math.max(0, activeBattle.bossHp)} HP
                  </p>
                  <p className="text-xs font-mono text-emerald-400 font-bold">
                    You: {Math.max(0, activeBattle.playerHp)} HP
                  </p>
                </div>
              </div>

              {/* Boss HP Bar */}
              <div className="w-full bg-[#0a0a0a] rounded-full h-3 border border-[#2a1a1a] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-600 to-red-900 transition-all duration-500"
                  style={{ width: `${hpPercent(activeBattle.bossHp, activeBattle.requiredPages)}%` }}
                />
              </div>

              {/* Player HP Bar */}
              <div className="w-full bg-[#0a0a0a] rounded-full h-3 border border-[#2a1a1a] overflow-hidden mt-1">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-emerald-700 transition-all duration-500"
                  style={{ width: `${hpPercent(activeBattle.playerHp, 100)}%` }}
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleAttack('read')}
                  disabled={loading || !canFight || activeBattle.status !== 'active'}
                  className="flex-1 py-2.5 rounded-xl text-xs font-mono font-bold transition-all disabled:opacity-40 shadow"
                  style={{ background: `linear-gradient(to right, #8b0000, #a00000)`, color: 'white' }}
                >
                  <Clock className="w-4 h-4" /> Read & Attack (−10 min)
                </button>
                <button
                  onClick={() => handleAttack('coin')}
                  disabled={loading || !canFight || activeBattle.status !== 'active'}
                  className="flex-1 py-2.5 rounded-xl text-xs font-mono font-bold transition-all disabled:opacity-40 shadow"
                  style={{ background: 'linear-gradient(to right, #b8860b, #daa520)', color: '#000' }}
                >
                  <CreditCard className="w-4 h-4" /> Coin Strike (−25 🪙)
                </button>
              </div>

              <button
                onClick={handleSurrender}
                className="w-full py-2 rounded-lg text-xs font-mono font-bold text-[#7a7a7a] border border-[#2a1a1a] hover:bg-white/10 transition-colors"
              >
                Surrender 🏳️
              </button>
            </div>
          )}

          {/* Select Book to Battle */}
          {!activeBattle && (
            <div className="space-y-2">
              <p className="font-mono text-xs text-purple-400/70 uppercase tracking-wider">
                Choose a Book to Battle
              </p>
              <p className="text-xs text-[#7a7a7a] font-mono mb-2">
                Defeat the book's guardian to earn tokens & coins!
              </p>

              {availableBooks.length === 0 ? (
                <div className="p-6 text-center text-xs font-mono text-gray-500 bg-black/30 rounded-xl border border-gray-800">
                  <BookOpen className="w-8 h-8 text-[#2a1a1a] mx-auto mb-2" />
                  <p>No books available for battle.</p>
                  <p className="text-[10px] mt-1">All books are either already being battled or not in your library.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {availableBooks.map((book) => (
                    <button
                      key={book.id}
                      onClick={() => handleStartBattle(book)}
                      disabled={loading || !canFight}
                      className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border text-xs font-mono transition-all ${
                        !canFight
                          ? 'border-transparent text-[#5a545c] opacity-50'
                          : 'border-[#2a1a1a] text-[#e5e5e5] hover:border-[#8b0000] hover:bg-white/5 hover:shadow-[#7b1f2e]/20'
                      }`}
                    >
                      <div className="w-16 h-20 object-cover rounded-lg border border-[#2a1a1a] bg-black mb-1">
                        <img
                          src={book.image}
                          alt={book.title}
                          className="w-full h-full object-cover"
                          onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/120x180/0a090e/eaddca?text=Tome'; }}
                        />
                      </div>
                      <span className="line-clamp-1 text-[10px]">{book.title}</span>
                      <span className="text-[9px] font-mono text-[#7a7a7a]">{book.pageCount} pp.</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="p-3 rounded-xl border bg-black/20 border-[#2a1a1a]/50 text-[10px] font-mono text-[#7a7a7a]">
                <p>How to fight:</p>
                <p className="mt-1">• <strong>Read & Attack</strong>: Spend 10 reading minutes for 20–40 damage</p>
                <p className="mt-1">• <strong>Coin Strike</strong>: Spend 25 🪙 for 30–50 damage</p>
                <p className="mt-1">• The Guardian counter-attacks every turn!</p>
                <p className="mt-1">• Victory rewards: Boss Token + Coins + 200 XP</p>
                <p className="mt-1">Need more minutes? Read books in the library!</p>
              </div>
            </div>
          )}

          {/* Past Battles */}
          {battles.length > 0 && !activeBattle && (
            <div className="mt-4 space-y-1">
              <p className="font-mono text-xs text-purple-400/70 uppercase tracking-wider">Past Battles</p>
              <div className="space-y-1">
                {battles.slice(0, 5).map((b: any) => (
                  <div key={b.id} className="p-2 rounded-lg border flex items-center justify-between gap-2" style={{ borderColor: borderClr, background: 'black/20' }}>
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-3 h-3 text-[#7a7a7a]" />
                      <span className="text-xs font-mono text-[#e5e5e5] truncate">{b.bookTitle}</span>
                    </div>
                    <span
                      className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                        b.status === 'won'
                          ? 'bg-emerald-950/30 border border-emerald-700/50 text-emerald-300'
                          : 'bg-red-950/30 border border-red-700/50 text-red-300'
                      }`}
                    >
                      {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
