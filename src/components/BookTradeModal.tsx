import React, { useState, useEffect } from 'react';
import { UserAccount, Book, BookTrade } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { BookOpen, Send, Users, X, RefreshCw, ArrowRight, CheckCircle2, Clock } from 'lucide-react';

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

  const borderClr = `${theme.colors.primary}40`;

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
      setTradeMsg(`📬 Trade offer sent to ${selectedFriend} for "${book.title}"!`);
      setSelectedBook('');
      setSelectedFriend('');
      await loadTrades();
      if (onUpdateUserStats) onUpdateUserStats(25);
    } catch (err: any) {
      setTradeMsg(`⚠️ ${err.message}`);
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
      setTradeMsg(action === 'accept' ? '✅ Trade accepted!' : '❌ Trade rejected.');
      await loadTrades();
      if (action === 'accept' && onUpdateUserStats) onUpdateUserStats(50);
      if (action === 'accept' && onAddCoins) onAddCoins(25);
    } catch (err: any) {
      setTradeMsg(`⚠️ ${err.message}`);
    }
    setTimeout(() => setTradeMsg(null), 4000);
  };

  if (!isOpen) return null;

  const myTrades = trades.filter((t) => t.from === user?.username);
  const incomingTrades = trades.filter((t) => t.to === user?.username);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md">
      <div
        className="relative w-full max-w-xl rounded-2xl border-2 shadow-2xl overflow-hidden flex flex-col"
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
              <BookOpen className="w-5 h-5" style={{ color: theme.colors.primary }} />
            </div>
            <div>
              <h3 className="font-cinzel text-lg font-bold" style={{ color: theme.colors.textPrimary }}>
                Book Trading Post 📚
              </h3>
              <p className="text-xs font-mono" style={{ color: theme.colors.textMuted }}>
                Trade tomes with fellow scholars
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-black/30 text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">

          {/* Send Trade */}
          <div className="p-4 rounded-xl border bg-black/30 space-y-3" style={{ borderColor: borderClr }}>
            <p className="font-bold text-sm flex items-center gap-2" style={{ color: theme.colors.textPrimary }}>
              <Send className="w-4 h-4 text-amber-400" /> Offer a Trade
            </p>

            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 block">Book to offer:</label>
              <select
                value={selectedBook}
                onChange={(e) => setSelectedBook(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-black border border-gray-700 text-sm text-white"
              >
                <option value="">Select a book…</option>
                {allBooks.map((b) => (
                  <option key={b.id} value={b.id}>{b.title}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 block">Trade with:</label>
              <select
                value={selectedFriend}
                onChange={(e) => setSelectedFriend(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-black border border-gray-700 text-sm text-white"
                disabled={onlineFriends.length === 0}
              >
                <option value="">Select a friend…</option>
                {onlineFriends.map((f) => (
                  <option key={f.username} value={f.username}>{f.avatar} {f.username}</option>
                ))}
              </select>
              {onlineFriends.length === 0 && (
                <p className="text-[10px] text-[#7a7a7a] font-mono">No friends online to trade with.</p>
              )}
            </div>

            <button
              onClick={handleSendTrade}
              disabled={!selectedBook || !selectedFriend || loading}
              className="w-full py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow"
              style={{ background: `linear-gradient(to right, #8b0000, #a00000)`, color: 'white' }}
            >
              {loading ? (
                <span className="flex items-center gap-1"><RefreshCw className="w-4 h-4" /> Sending…</span>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Offer Trade (+25 XP)
                </>
              )}
            </button>
          </div>

          {tradeMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500 text-xs font-mono text-emerald-200 text-center">
              {tradeMsg}
            </div>
          )}

          {/* My Sent Trades */}
          {myTrades.length > 0 && (
            <div className="space-y-2">
              <p className="font-mono text-xs text-amber-300 uppercase tracking-wider">My Trade Offers ({myTrades.length})</p>
              <div className="space-y-2">
                {myTrades.map((t) => (
                  <div key={t.id} className="p-3 rounded-xl border flex items-center justify-between gap-3" style={{ borderColor: borderClr, background: 'rgba(244,114,182,0.08)' }}>
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-white">{t.bookTitle}</p>
                        <p className="text-[11px] font-mono text-gray-400">To {t.to} · {t.status}</p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-1 rounded ${
                        t.status === 'pending' ? 'bg-amber-950/30 border border-amber-700/50 text-amber-300' :
                        t.status === 'accepted' ? 'bg-emerald-950/30 border border-emerald-700/50 text-emerald-300' :
                        'bg-red-950/30 border border-red-700/50 text-red-300'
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
            <div className="space-y-2">
              <p className="font-mono text-xs text-emerald-400 uppercase tracking-wider">Incoming Offers ({incomingTrades.length})</p>
              <div className="space-y-2">
                {incomingTrades.map((t) => (
                  <div key={t.id} className="p-3 rounded-xl border flex items-center justify-between gap-3" style={{ borderColor: borderClr, background: 'rgba(16,185,129,0.08)' }}>
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-5 h-5 text-emerald-400 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-white">{t.bookTitle}</p>
                        <p className="text-[11px] font-mono text-gray-400">From {t.from}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {t.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleRespondTrade(t.id, 'accept')}
                            className="px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleRespondTrade(t.id, 'reject')}
                            className="px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold border border-red-700/50 text-red-400 hover:bg-red-950/20 transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {t.status !== 'pending' && (
                        <span className={`text-[10px] font-mono font-bold px-2 py-1 rounded ${
                          t.status === 'accepted' ? 'bg-emerald-950/30 border border-emerald-700/50 text-emerald-300' : 'bg-red-950/30 border border-red-700/50 text-red-300'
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
            <div className="p-6 text-center text-xs font-mono text-gray-500 bg-black/30 rounded-xl border border-gray-800">
              <Clock className="w-8 h-8 text-[#2a1a1a] mx-auto mb-2" />
              <p>No trades yet. Offer a book to a friend to start!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
