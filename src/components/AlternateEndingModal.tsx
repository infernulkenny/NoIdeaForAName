import React, { useState, useEffect } from 'react';
import { UserAccount, Book, AlternateEnding } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { BookOpen, Send, ThumbsUp, X, RefreshCw, Pencil, Clock, Heart } from 'lucide-react';

interface AlternateEndingModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
  allBooks: Book[];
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

export const AlternateEndingModal: React.FC<AlternateEndingModalProps> = ({
  isOpen,
  onClose,
  user,
  allBooks,
}) => {
  const { theme } = useTheme();
  const [endings, setEndings] = useState<AlternateEnding[]>([]);
  const [selectedBook, setSelectedBook] = useState<string>('');
  [selectedBook];
  const [endingText, setEndingText] = useState('');
  [endingText];
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [likedEndings, setLikedEndings] = useState<Set<string>>(new Set());

  const borderClr = `${theme.colors.primary}40`;

  useEffect(() => {
    if (isOpen && selectedBook) {
      loadEndings();
    }
  }, [isOpen, selectedBook]);

  const loadEndings = async () => {
    if (!selectedBook) return;
    try {
      const data = await apiFetch(`/api/alternate-endings/${encodeURIComponent(selectedBook)}`);
      setEndings(data.endings || []);
    } catch (err) {
      console.error('Failed to load endings:', err);
    }
  };

  const handleSubmitEnding = async () => {
    if (!user || !selectedBook || !endingText.trim()) return;
    const book = allBooks.find((b) => b.id === selectedBook);
    if (!book) return;

    setLoading(true);
    try {
      await apiFetch('/api/alternate-endings', {
        method: 'POST',
        body: JSON.stringify({
          bookId: book.id,
          bookTitle: book.title,
          author: book.author,
          endingText: endingText.trim(),
        }),
      });
      setMsg('✨ Your ending has been written and added to the archives!');
      setEndingText('');
      setLoading(false);
      await loadEndings();
    } catch (err: any) {
      setMsg(`⚠️ ${err.message}`);
      setLoading(false);
    }
    setTimeout(() => setMsg(null), 4000);
  };

  const handleLikeEnding = async (endingId: string) => {
    if (likedEndings.has(endingId)) return;
    try {
      await apiFetch(`/api/alternate-endings/${encodeURIComponent(endingId)}/like`, {
        method: 'POST',
      });
      setLikedEndings((prev) => new Set([...prev, endingId]));
      setEndings((prev) => prev.map((e) =>
        e.id === endingId ? { ...e, likes: e.likes + 1 } : e
      ));
    } catch (err) {
      console.error('Failed to like ending:', err);
    }
  };

  if (!isOpen) return null;

  const book = allBooks.find((b) => b.id === selectedBook);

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
              <Pencil className="w-5 h-5" style={{ color: theme.colors.primary }} />
            </div>
            <div>
              <h3 className="font-cinzel text-lg font-bold" style={{ color: theme.colors.textPrimary }}>
                Alternate Ending Writer ✍️
              </h3>
              <p className="text-xs font-mono" style={{ color: theme.colors.textMuted }}>
                Rewrite the final chapter of any tome
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-black/30 text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">

          {/* Book Selector */}
          {selectedBook === '' && (
            <div className="p-4 rounded-xl border bg-black/30 text-center space-y-3" style={{ borderColor: borderClr }}>
              <p className="font-bold text-sm flex items-center justify-center gap-2" style={{ color: theme.colors.textPrimary }}>
                <BookOpen className="w-4 h-4" /> Choose a Book to Rewrite
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {allBooks.slice(0, 12).map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setSelectedBook(b.id)}
                    className="flex flex-col items-center gap-1 px-2 py-2 rounded-xl border border-[#2a1a1a] bg-black/40 text-[10px] font-mono font-bold text-[#7a7a7a] hover:bg-white/10 hover:border-[#8b0000] hover:text-white transition-all group"
                  >
                    <img
                      src={b.image}
                      alt={b.title}
                      className="w-16 h-22 object-cover rounded-lg mb-1 group-hover:scale-105 transition-transform"
                      onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/80x120/0a090e/eaddca?text=Tome'; }}
                    />
                    <span className="line-clamp-1">{b.title}</span>
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-[#7a7a7a] font-mono mt-2">Tap a book to write your alternate ending.</p>
            </div>
          )}

          {/* Write Ending */}
          {selectedBook !== '' && book && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-2">
                <div>
                  <p className="text-xs font-mono text-[#7a7a7a] uppercase tracking-wider">Rewriting: {book.title}</p>
                  <p className="text-xs font-mono text-gray-500">by {book.author}</p>
                </div>
                <button
                  onClick={() => setSelectedBook('')}
                  className="p-1.5 rounded hover:bg-white/10 text-[#7a7a7a] hover:text-white transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 rounded-xl border bg-black/30 space-y-2" style={{ borderColor: borderClr }}>
                <label className="text-xs font-mono text-gray-400 block">Your alternate ending:</label>
                <textarea
                  value={endingText}
                  onChange={(e) => setEndingText(e.target.value)}
                  placeholder="Write how the story should really end…"
                  rows={6}
                  className="w-full p-3 rounded-lg bg-black border border-gray-700 text-sm font-mono text-[#e5e5e5] placeholder-[#4a4a4a] focus:outline-none focus:border-[#8b0000] resize-none"
                />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-[#7a7a7a] font-mono">{endingText.length} characters</span>
                  <button
                    onClick={handleSubmitEnding}
                    disabled={!endingText.trim() || loading}
                    className="px-4 py-1.5 rounded-lg text-xs font-mono font-bold transition-all disabled:opacity-40 shadow"
                    style={{ background: `linear-gradient(to right, #8b0000, #a00000)`, color: 'white' }}
                  >
                    {loading ? <span className="flex items-center gap-1"><RefreshCw className="w-3.5 h-3.5" /> Writing…</span> : <span>Write Ending ✍️</span>}
                  </button>
                </div>
              </div>

              {msg && (
                <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500 text-xs font-mono text-emerald-200 text-center">
                  {msg}
                </div>
              )}

              {/* Community Endings */}
              <div className="space-y-2">
                <p className="font-mono text-xs text-amber-300 uppercase tracking-wider">Community Endings ({endings.length})</p>
                {endings.length === 0 ? (
                  <div className="p-4 text-center text-xs font-mono text-gray-500 bg-black/30 rounded-xl border border-gray-800">
                    <Clock className="w-6 h-6 mx-auto mb-1 text-[#2a1a1a]" />
                    <p>No alternate endings yet. Be the first to rewrite this story!</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {endings.slice(0, 5).map((e) => (
                      <div key={e.id} className="p-3 rounded-xl border flex flex-col gap-2" style={{ borderColor: borderClr, background: 'rgba(139,0,0,0.05)' }}>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">{e.likes > 0 ? '❤️' : '🤍'}</span>
                            <p className="text-[10px] font-mono text-gray-400">by {e.author === book.author ? 'a scholar' : 'unknown'}</p>
                          </div>
                          <button
                            onClick={() => handleLikeEnding(e.id)}
                            disabled={likedEndings.has(e.id)}
                            className={`p-1.5 rounded transition-all ${
                              likedEndings.has(e.id) ? 'text-amber-400 bg-amber-950/20' : 'text-[#7a7a7a] hover:text-amber-400'
                            }`}
                          >
                            <ThumbsUp className={`w-3.5 h-3.5 ${likedEndings.has(e.id) ? 'fill-amber-400' : ''}`} />
                            <span className={`text-[10px] font-mono ml-1 ${
                              likedEndings.has(e.id) ? 'text-amber-400' : 'text-[#7a7a7a]'
                            }`}>{e.likes}</span>
                          </button>
                        </div>
                        <p className="text-xs font-mono text-[#d1d1d1] leading-relaxed italic">{e.endingText}</p>
                        <p className="text-[10px] font-mono text-[#7a7a7a] text-right">{new Date(e.createdAt).toLocaleDateString()}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
