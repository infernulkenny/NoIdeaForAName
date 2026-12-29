import React, { useState, useEffect } from 'react';
import { Book, UserAccount } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { BookOpen, Shield, Sword, X, Heart, Skull, Trophy, CreditCard, Clock } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Numeric } from './ui/Numeric';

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
  const [confirmingSurrender, setConfirmingSurrender] = useState(false);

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
      setBattleMsg(`Battle began! The Guardian of "${book.title}" appears!`);
    } catch (err: any) {
      setBattleMsg(`${err.message}`);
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
        setBattleMsg("Not enough reading minutes! Read some books first.");
        setTimeout(() => setBattleMsg(null), 3000);
        return;
      }
      damage = Math.floor(Math.random() * 21) + 20;
    } else {
      if ((user.coins ?? 0) < 25) {
        setBattleMsg("Not enough Obsidian Coins!");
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
        setBattleMsg(`VICTORY! You defeated the Guardian!\n+${data.battle.rewardCoins} coins • Token: ${data.battle.rewardToken}`);
        if (onAddCoins) onAddCoins(data.battle.rewardCoins);
        if (onUpdateUserStats) onUpdateUserStats(200);
        setActiveBattle(null);
        await loadBattles();
      } else if (data.result === 'lost') {
        setBattleMsg(`DEFEAT! The Guardian overwhelmed you. You can retry or surrender.`);
        await loadBattles();
      } else {
        setActiveBattle(data.battle);
      }
    } catch (err: any) {
      setBattleMsg(`${err.message}`);
    } finally {
      setLoading(false);
    }
    setTimeout(() => setBattleMsg(null), 5000);
  };

  const handleSurrender = async () => {
    if (!user || !activeBattle) return;
    setConfirmingSurrender(true);
  };

  const handleConfirmSurrender = async () => {
    if (!user || !activeBattle) return;
    setConfirmingSurrender(false);
    try {
      await apiFetch(`/api/boss-battles/${activeBattle.id}/surrender`, {
        method: 'POST',
        body: JSON.stringify({ username: user.username }),
      });
      setActiveBattle(null);
      setBattleMsg("You surrendered. The book remains unconquered…");
      await loadBattles();
    } catch (err: any) {
      setBattleMsg(`${err.message}`);
    }
    setTimeout(() => setBattleMsg(null), 4000);
  };

  const handleCancelSurrender = () => {
    setConfirmingSurrender(false);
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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Boss Battles vs Books"
      subtitle="Defeat the book's guardian to earn tokens & coins"
      maxW="min(92vw, 30rem)"
      showClose
      aria-label="Boss battles"
    >
      {/* Battle Msg */}
      {battleMsg && (
        <div className="p-3 rounded-[var(--radius-md)] border flex items-center gap-2 text-[var(--text-meta-size)] font-mono" style={{
          backgroundColor: 'var(--status-error-soft)',
          borderColor: 'var(--status-error)',
          color: 'var(--status-error)',
        }}>
          <Skull className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{battleMsg.split('\n').join(' ')}</span>
        </div>
      )}

      {/* Active Battle */}
      {activeBattle && (
        <div className="space-y-3">
          <div className="surface shadow-[var(--shadow-raised)] p-4 rounded-[var(--radius-md)] border border-[var(--border-hairline)] flex items-center justify-between">
            <div>
              <p className="font-display text-title-sm text-[var(--text-primary)] leading-none">
                {activeBattle.bossName}
              </p>
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">Book: {activeBattle.bookTitle}</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--status-error)] font-bold">
                Boss: {Math.max(0, activeBattle.bossHp)} HP
              </p>
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--status-success)] font-bold">
                You: {Math.max(0, activeBattle.playerHp)} HP
              </p>
            </div>
          </div>

          {/* Boss HP Bar */}
          <div className="w-full bg-[var(--bg-recessed)] rounded-full h-2 border border-[var(--border-hairline)] overflow-hidden shadow-[var(--shadow-pressed)] inset">
            <div
              className="h-full bg-[var(--status-error)] transition-colors transition-transform transition-opacity duration-500"
              style={{ width: `${hpPercent(activeBattle.bossHp, activeBattle.requiredPages)}%` }}
            />
          </div>

          {/* Player HP Bar */}
          <div className="w-full bg-[var(--bg-recessed)] rounded-full h-2 border border-[var(--border-hairline)] overflow-hidden shadow-[var(--shadow-pressed)] inset mt-1">
            <div
              className="h-full bg-[var(--accent-primary)] transition-colors transition-transform transition-opacity duration-500"
              style={{ width: `${hpPercent(activeBattle.playerHp, 100)}%` }}
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleAttack('read')}
              disabled={loading || !canFight || activeBattle.status !== 'active'}
              className="flex-1 btn-secondary whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Clock className="w-3 h-3 mr-1.5" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Read & Attack (−10 min)</span>
            </button>
            <button
              type="button"
              onClick={() => handleAttack('coin')}
              disabled={loading || !canFight || activeBattle.status !== 'active'}
              className="flex-1 btn-secondary whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <CreditCard className="w-3 h-3 mr-1.5" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Coin Strike (−25 coins)</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleSurrender}
            className="w-full btn-secondary whitespace-nowrap"
          >
            Surrender
          </button>

          {confirmingSurrender && (
            <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 mt-2 space-y-2">
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-primary)]">Surrender to the Guardian?</p>
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">You will lose this battle.</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleConfirmSurrender}
                  className="flex-1 btn-danger whitespace-nowrap"
                >
                  Confirm Surrender
                </button>
                <button
                  type="button"
                  onClick={handleCancelSurrender}
                  className="flex-1 btn-secondary whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Select Book to Battle */}
      {!activeBattle && (
        <div className="space-y-3">
          <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">
            Choose a Book to Battle
          </p>
          <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] mb-3">
            Defeat the book's guardian to earn tokens & coins!
          </p>

          {availableBooks.length === 0 ? (
            <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] p-6 text-center border border-[var(--border-hairline)]">
              <BookOpen className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2" aria-hidden="true" />
              <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)]">No books available for battle.</p>
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] mt-1">
                All books are either already being battled or not in your library.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-[var(--space-sm)]">
              {availableBooks.map((book) => (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => handleStartBattle(book)}
                  disabled={loading || !canFight}
                  className={`flex flex-col items-center gap-1.5 p-2 rounded-[var(--radius-md)] border text-[var(--text-meta-size)] font-medium transition-colors transition-transform transition-opacity shadow-[var(--shadow-raised)] ${!canFight
                    ? 'border-transparent text-[var(--text-muted)] opacity-60'
                    : 'border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-recessed)]'
                  }`}
                >
                  <div className="w-16 h-20 object-cover rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)] mb-1.5">
                    <img
                      src={book.image}
                      alt={book.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="180"><rect width="100%" height="100%" fill="%23E5DBC7"/><text x="50%" y="50%" font-family="serif" font-size="14" fill="%23594E43" text-anchor="middle">Tome</text></svg>';
                      }}
                    />
                  </div>
                  <span className="line-clamp-1 text-[var(--text-meta-size)] text-[var(--text-primary)]">{book.title}</span>
                  <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">{book.pageCount} pp.</span>
                </button>
              ))}
            </div>
          )}

          <div className="surface bg-[var(--bg-surface)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 text-[var(--text-meta-size)] text-[var(--text-secondary)]">
            <p className="font-mono text-[var(--text-meta-size)] uppercase tracking-wider whitespace-nowrap mb-1">How to fight:</p>
            <p className="mt-1">• <strong>Read & Attack</strong>: Spend 10 reading minutes for 20–40 damage</p>
            <p className="mt-1">• <strong>Coin Strike</strong>: Spend 25 coins for 30–50 damage</p>
            <p className="mt-1">• The Guardian counter-attacks every turn!</p>
            <p className="mt-1">• Victory rewards: Boss Token + Coins + 200 XP</p>
            <p className="mt-1">Need more minutes? Read books in the library!</p>
          </div>
        </div>
      )}

      {/* Past Battles */}
      {battles.length > 0 && !activeBattle && (
        <div className="mt-3 space-y-1">
          <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">Past Battles</p>
          <div className="space-y-1">
            {battles.slice(0, 5).map((b: any) => (
              <div key={b.id} className="surface shadow-[var(--shadow-raised)] p-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-3 h-3 text-[var(--text-muted)]" aria-hidden="true" />
                  <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-primary)] truncate">{b.bookTitle}</span>
                </div>
                <span
                  className={`text-[var(--text-meta-size)] font-bold px-2 py-0.5 rounded-[var(--radius-pill)] whitespace-nowrap ${
                    b.status === 'won'
                      ? 'border-[var(--status-success)] bg-[var(--status-success-soft)] text-[var(--status-success)]'
                      : 'border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)]'
                  }`}
                >
                  {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
};

