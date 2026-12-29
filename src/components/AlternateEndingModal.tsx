import React, { useState, useEffect } from 'react';
import { UserAccount, Book, AlternateEnding } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { Modal } from './ui/Modal';
import { BookOpen, Send, ThumbsUp, X, RefreshCw, Pencil, Clock, Heart, AlertTriangle, Sparkles } from 'lucide-react';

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

  const borderClr = 'var(--border-hairline)';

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
      setMsg(`Your ending has been written and added to the archives!`);
      setEndingText('');
      setLoading(false);
      await loadEndings();
    } catch (err: any) {
      setMsg(`${err.message}`);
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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Alternate Ending Writer"
      subtitle="Rewrite the final chapter of any tome"
      maxW="min(94vw, 46rem)"
      showClose
      aria-label="Alternate ending"
    >
      <div className="flex flex-col h-full min-w-0">
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 min-w-0">

          {/* Book Selector */}
          {selectedBook === '' && (
            <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-4 text-center space-y-3">
              <p className="font-bold text-sm flex items-center justify-center gap-2 text-[var(--text-primary)]">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                Choose a Book to Rewrite
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {allBooks.slice(0, 12).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBook(b.id)}
                    className={`flex flex-col items-center gap-1 px-2 py-2 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)] text-[var(--text-meta-size)] font-mono font-bold text-[var(--text-secondary)] hover:bg-[var(--accent-primary-soft)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] group`}
                  >
                    <img
                      src={b.image}
                      alt={b.title}
                      className="w-16 h-22 object-cover rounded-[var(--radius-sm)] mb-1 group-hover:scale-105 transition transform"
                      onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/80x120/0a090e/eaddca?text=Tome'; }}
                      loading="lazy"
                    />
                    <span className="line-clamp-1">{b.title}</span>
                  </button>
                ))}
              </div>
              <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] mt-2">Tap a book to write your alternate ending.</p>
            </div>
          )}

          {/* Write Ending */}
          {selectedBook !== '' && book && (
            <div className="space-y-3 min-w-0">
              <div className="flex items-center justify-between px-2">
                <div>
                  <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">Rewriting: {book.title}</p>
                  <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">by {book.author}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBook('')}
                  className="p-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)] text-[var(--text-secondary)] hover:bg-[var(--accent-primary-soft)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition whitespace-nowrap"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-4 space-y-2">
                <label className="text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)] block whitespace-nowrap">Your alternate ending:</label>
                <textarea
                  value={endingText}
                  onChange={(e) => setEndingText(e.target.value)}
                  placeholder="Write how the story should really end…"
                  rows={6}
                  className="w-full p-3 rounded-[var(--radius-sm)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] resize-none"
                />
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">{endingText.length} characters</span>
                  <button
                    type="button"
                    onClick={handleSubmitEnding}
                    disabled={!endingText.trim() || loading}
                    className="px-4 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shadow-[var(--shadow-raised)]"
                    style={{ background: 'linear-gradient(to right, var(--accent-primary), var(--accent-secondary))', color: 'var(--text-on-accent)' }}
                  >
                    {loading ? (
                      <span className="flex items-center gap-1.5"><RefreshCw className="w-3.5 h-3.5" aria-hidden="true" /> Writing…</span>
                    ) : (
                      <span className="flex items-center gap-1.5"><Pencil className="w-3.5 h-3.5" aria-hidden="true" /> Write Ending</span>
                    )}
                  </button>
                </div>
              </div>

              {msg && (
                <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">
                  <Sparkles className="w-3 h-3 mr-1" aria-hidden="true" />
                  {msg}
                </div>
              )}

              {/* Community Endings */}
              <div className="space-y-2 min-w-0">
                <p className="font-mono text-[var(--text-meta-size)] text-[var(--accent-primary)] uppercase tracking-wider whitespace-nowrap">Community Endings ({endings.length})</p>
                {endings.length === 0 ? (
                  <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-4 text-center">
                    <Clock className="w-6 h-6 mx-auto mb-1 text-[var(--text-muted)]" aria-hidden="true" />
                    <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">No alternate endings yet. Be the first to rewrite this story!</p>
                  </div>
                ) : (
                  <div className="space-y-2 min-w-0">
                    {endings.slice(0, 5).map((e) => (
                      <div
                        key={e.id}
                        className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 flex flex-col gap-2 min-w-0"
                        style={{ borderColor: borderClr, background: 'var(--accent-primary-soft)' }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Heart
                              className={`w-4 h-4 shrink-0 transition ${likedEndings.has(e.id) ? 'text-[var(--accent-secondary)]' : 'text-[var(--text-muted)]'}`}
                              aria-hidden="true"
                            />
                            <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] truncate">by {e.author === book.author ? 'a scholar' : 'unknown'}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleLikeEnding(e.id)}
                            disabled={likedEndings.has(e.id)}
                            className={`p-1.5 rounded-[var(--radius-sm)] transition ${likedEndings.has(e.id) ? 'text-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)]' : 'text-[var(--text-muted)] hover:text-[var(--accent-secondary)] hover:bg-[var(--bg-recessed)]'}`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                            <span className={`text-[var(--text-meta-size)] font-mono ml-1 ${likedEndings.has(e.id) ? 'text-[var(--accent-secondary)]' : 'text-[var(--text-muted)]'}`}>{e.likes}</span>
                          </button>
                        </div>
                        <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-primary)] leading-relaxed italic truncate max-w-[30ch]">{e.endingText}</p>
                        <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] text-right">{new Date(e.createdAt).toLocaleDateString()}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </Modal>
  );
};
