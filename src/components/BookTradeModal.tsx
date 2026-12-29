import React, { useState, useEffect } from 'react';
import { UserAccount, Book, BookTrade } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { Modal } from './ui/Modal';
import { AvatarGlyph } from './ui/AvatarGlyph';
import { BookOpen, Send, RefreshCw, Clock } from 'lucide-react';

interface BookTradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
  allBooks: Book[];
  onAddCoins?: (amount: number) => void;
  onUpdateUserStats?: (xpGain: number) => void;
}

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

export const BookTradeModal: React.FC<BookTradeModalProps> = ({
  isOpen,
  onClose,
  user,
  allBooks,
  onAddCoins,
  onUpdateUserStats,
}) => {
  const { theme } = useTheme();
  const [trades, setTrades] = useState<BookTrade[]>([]);
  const [onlineFriends, setOnlineFriends] = useState<Array<{ username: string; online: boolean; avatar: string }>>([]);
  const [selectedBook, setSelectedBook] = useState<string>('');
  const [selectedFriend, setSelectedFriend] = useState<string>('');
  const [tradeMsg, setTradeMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const borderClr = 'var(--border-hairline)';

  useEffect(() => {
    if (isOpen && user) {
      loadTrades();
      loadFriends();
    }
  }, [isOpen, user]);

  const loadTrades = async () => {
    if (!user) return;
    try {
      const data = await apiFetch(`/api/book-trades/${encodeURIComponent(user.username)}`);
      setTrades(data.trades || []);
    } catch (err) {
      console.error('Failed to load trades:', err);
    }
  };

  const loadFriends = async () => {
    if (!user) return;
    try {
      const data = await apiFetch(`/api/friends/${encodeURIComponent(user.username)}`);
      setOnlineFriends(data.friends || []);
    } catch (err) {
      console.error('Failed to load friends:', err);
    }
  };

  const handleSendTrade = async () => {
    if (!user || !selectedBook || !selectedFriend) return;
    const book = allBooks.find((b) => b.id === selectedBook);
    if (!book) return;

    setLoading(true);
    try {
      await apiFetch('/api/book-trades', {
        method: 'POST',
        body: JSON.stringify({
          from: user.username,
          to: selectedFriend,
          bookId: book.id,
          bookTitle: book.title,
        }),
      });
      setTradeMsg(`Trade offer sent to ${selectedFriend} for "${book.title}"!`);
      setSelectedBook('');
      setSelectedFriend('');
      await loadTrades();
      if (onUpdateUserStats) onUpdateUserStats(25);
    } catch (err: any) {
      setTradeMsg(`${err.message}`);
    } finally {
      setLoading(false);
    }
    setTimeout(() => setTradeMsg(null), 4000);
  };

  const handleRespondTrade = async (tradeId: string, action: 'accept' | 'reject') => {
    try {
      await apiFetch('/api/book-trades/respond', {
        method: 'POST',
        body: JSON.stringify({ tradeId, action }),
      });
      setTradeMsg(action === 'accept' ? 'Trade accepted!' : 'Trade rejected.');
      await loadTrades();
      if (action === 'accept' && onUpdateUserStats) onUpdateUserStats(50);
      if (action === 'accept' && onAddCoins) onAddCoins(25);
    } catch (err: any) {
      setTradeMsg(`${err.message}`);
    }
    setTimeout(() => setTradeMsg(null), 4000);
  };

  if (!isOpen) return null;

  const myTrades = trades.filter((t) => t.from === user?.username);
  const incomingTrades = trades.filter((t) => t.to === user?.username);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Book Trading Post"
      subtitle="Trade tomes with fellow scholars"
      maxW="min(94vw, 46rem)"
      showClose
      aria-label="Book trade"
    >
      <div className="flex flex-col h-full min-w-0">
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 min-w-0">

          {/* Send Trade */}
          <div className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-4 space-y-3">
            <p className="font-bold text-sm flex items-center gap-2 text-[var(--text-primary)]">
              <Send className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
              Offer a Trade
            </p>

            <div className="space-y-2 min-w-0">
              <label className="text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)] block whitespace-nowrap">Book to offer:</label>
              <select
                value={selectedBook}
                onChange={(e) => setSelectedBook(e.target.value)}
                className="w-full p-2.5 rounded-[var(--radius-sm)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
              >
                <option value="">Select a book…</option>
                {allBooks.map((b) => (
                  <option key={b.id} value={b.id}>{b.title}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2 min-w-0">
              <label className="text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)] block whitespace-nowrap">Trade with:</label>
              <select
                value={selectedFriend}
                onChange={(e) => setSelectedFriend(e.target.value)}
                className="w-full p-2.5 rounded-[var(--radius-sm)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                disabled={onlineFriends.length === 0}
              >
                <option value="">Select a friend…</option>
                {onlineFriends.map((f) => (
                  <option key={f.username} value={f.username}>
                    <AvatarGlyph kind={f.avatar} size={14} decorative /> {f.username}
                  </option>
                ))}
              </select>
              {onlineFriends.length === 0 && (
                <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">No friends online to trade with.</p>
              )}
            </div>

            <button
              type="button"
              onClick={handleSendTrade}
              disabled={!selectedBook || !selectedFriend || loading}
              className="w-full py-2.5 rounded-[var(--radius-md)] text-sm font-bold transition disabled:opacity-60 disabled:cursor-not-allowed shadow-[var(--shadow-raised)] whitespace-nowrap"
              style={{ background: 'linear-gradient(to right, var(--accent-primary), var(--accent-secondary))', color: 'var(--text-on-accent)' }}
            >
              {loading ? (
                <span className="flex items-center gap-1.5"><RefreshCw className="w-4 h-4" aria-hidden="true" /> Sending…</span>
              ) : (
                <span className="flex items-center gap-1.5"><Send className="w-4 h-4" aria-hidden="true" /> Offer Trade (+25 XP)</span>
              )}
            </button>
          </div>

          {tradeMsg && (
            <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">
              {tradeMsg}
            </div>
          )}

          {/* My Sent Trades */}
          {myTrades.length > 0 && (
            <div className="space-y-2 min-w-0">
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--accent-primary)] uppercase tracking-wider whitespace-nowrap">My Trade Offers ({myTrades.length})</p>
              <div className="space-y-2 min-w-0">
                {myTrades.map((t) => (
                  <div
                    key={t.id}
                    className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 flex items-center justify-between gap-3 min-w-0"
                    style={{ borderColor: borderClr, background: 'var(--accent-secondary-soft)' }}
                  >
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-5 h-5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--text-primary)] truncate">{t.bookTitle}</p>
                        <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] truncate">To {t.to} · {t.status}</p>
                      </div>
                    </div>
                    <span
                      className={`text-[var(--text-meta-size)] font-mono font-bold px-2 py-1 rounded-[var(--radius-pill)] ${
                        t.status === 'pending' ? 'bg-[var(--accent-secondary-soft)] border-[var(--accent-secondary)] text-[var(--accent-secondary)]' :
                        t.status === 'accepted' ? 'bg-[var(--status-success-soft)] border-[var(--status-success)] text-[var(--status-success)]' :
                        'bg-[var(--status-error-soft)] border-[var(--status-error)] text-[var(--status-error)]'
                      }`}
                    >
                      {t.status.charAt(0).toUpperCase() + t.status.slice(1)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Incoming Trades */}
          {incomingTrades.length > 0 && (
            <div className="space-y-2 min-w-0">
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--status-success)] uppercase tracking-wider whitespace-nowrap">Incoming Offers ({incomingTrades.length})</p>
              <div className="space-y-2 min-w-0">
                {incomingTrades.map((t) => (
                  <div
                    key={t.id}
                    className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 flex items-center justify-between gap-3 min-w-0"
                    style={{ borderColor: borderClr, background: 'var(--status-success-soft)' }}
                  >
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-5 h-5 text-[var(--status-success)] shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--text-primary)] truncate">{t.bookTitle}</p>
                        <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] truncate">From {t.from}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {t.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleRespondTrade(t.id, 'accept')}
                            className="px-3 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition bg-[var(--status-success-soft)] hover:bg-[var(--status-success)] text-[var(--status-success)] whitespace-nowrap"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRespondTrade(t.id, 'reject')}
                            className="px-3 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] whitespace-nowrap"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {t.status !== 'pending' && (
                        <span className={`text-[var(--text-meta-size)] font-mono font-bold px-2 py-1 rounded-[var(--radius-pill)] ${
                          t.status === 'accepted' ? 'bg-[var(--status-success-soft)] border-[var(--status-success)] text-[var(--status-success)]' : 'bg-[var(--status-error-soft)] border-[var(--status-error)] text-[var(--status-error)]'
                        }`}
                        >
                          {t.status.charAt(0).toUpperCase() + t.status.slice(1)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {trades.length === 0 && (
            <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-6 text-center">
              <Clock className="w-8 h-8 mx-auto mb-2 text-[var(--text-muted)]" aria-hidden="true" />
              <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">No trades yet. Offer a book to a friend to start!</p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
