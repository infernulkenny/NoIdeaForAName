import React, { useState, useRef, useEffect } from 'react';
import { BookOpen, Search, Heart, Moon, Star } from 'lucide-react';
import { Book, IssuedBook, UserAccount } from '../types';
import { BookCard } from './BookCard';

// ─── Daily Oracle Quotes ───────────────────────────────────────────────────
const ORACLE_QUOTES = [
  { text: 'The first page holds the secret the last page conceals.', author: '— The Athenaeum' },
  { text: 'A book is a dream that you hold in your hands.', author: '— Neil Gaiman' },
  { text: 'In the silence between words, the truth hides.', author: '— The Oracle' },
  { text: 'Read not to contradict, but to weigh and consider.', author: '— Francis Bacon' },
  { text: 'The library is a sanctuary for the restless mind.', author: '— Athenaeum Inscription' },
  { text: 'Every book is a door. Open one and step through.', author: '— The Librarian' },
  { text: 'Knowledge is the only treasure that multiplies when shared.', author: '— Ancient Proverb' },
  { text: 'Gothic shadows hide the brightest insights.', author: '— The Athenaeum' },
];

const getDailyQuote = () => {
  const dayIndex = Math.floor(Date.now() / 86400000) % ORACLE_QUOTES.length;
  return ORACLE_QUOTES[dayIndex];
};

interface PremiumLibraryProps {
  books: Book[];
  user: UserAccount | null;
  issuedBooks: IssuedBook[];
  favorites: string[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  categories: string[];
  showFavoritesOnly: boolean;
  setShowFavoritesOnly: (v: boolean) => void;
  onToggleFavorite: (bookId: string) => void;
  onIssue: (book: Book) => void;
  onReturn: (title: string) => void;
  onReadPdf: (b: Book) => void;
  onOpenOracle: (b: Book) => void;
  onUnlockWithCoins: (book: Book, cost: number) => void;
  onBuyWithRealMoney: (b: Book) => void;
}

export const PremiumLibrary: React.FC<PremiumLibraryProps> = ({
  books,
  user,
  issuedBooks,
  favorites,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  categories,
  showFavoritesOnly,
  setShowFavoritesOnly,
  onToggleFavorite,
  onIssue,
  onReturn,
  onReadPdf,
  onOpenOracle,
  onUnlockWithCoins,
  onBuyWithRealMoney,
}) => {
  const searchRef = useRef<HTMLInputElement>(null);
  const decodeDoneRef = useRef(false);

  // Focus search input when category changes
  useEffect(() => {
    searchRef.current?.focus();
  }, [selectedCategory]);

  // Text decode (one hero headline, once per session) — 400ms character resolve
  const [revealIndex, setRevealIndex] = useState(0);
  const HERO_TEXT = 'The Archives';
  useEffect(() => {
    if (decodeDoneRef.current) return;
    const key = 'obsidian-hero-decoded';
    if (sessionStorage.getItem(key)) {
      setRevealIndex(HERO_TEXT.length);
      decodeDoneRef.current = true;
      return;
    }
    let i = 0;
    const timer = setInterval(() => {
      setRevealIndex((prev) => {
        if (prev >= HERO_TEXT.length) {
          clearInterval(timer);
          sessionStorage.setItem(key, '1');
          decodeDoneRef.current = true;
          return prev;
        }
        return prev + 1;
      });
    }, 60);
    return () => clearInterval(timer);
  }, []);

  const heroHeadline = HERO_TEXT.slice(0, revealIndex);
  const quote = getDailyQuote();

  // Continue Reading: pick the first unread/unlocked book the user hasn't completed.
  const continueBook = user
    ? books.find(
        (b) =>
          Boolean(user.unlockedBookIds?.includes(b.id)) &&
          !(user.booksCompleted || []).includes(b.id)
      )
    : books.find((b) => !b.premium);

  return (
    <section className="w-full min-w-0 space-y-8">

      {/* ─── Daily Oracle Reading — recessed excerpt folio ─── */}
      <div className="surface-recessed shadow-[var(--shadow-pressed)] p-4 sm:p-6 md:flex md:items-center md:justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <Moon className="w-5 h-5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-ui text-meta text-[var(--text-secondary)] uppercase tracking-wider">Daily Oracle Reading</p>
            <blockquote className="font-display text-lead text-[var(--text-primary)] italic mt-1 leading-relaxed">
              "{quote.text}"
            </blockquote>
            <p className="font-mono text-meta text-[var(--text-muted)] mt-2">{quote.author}</p>
          </div>
        </div>
        <div className="hidden md:flex flex-col items-end gap-1 shrink-0">
          <Star className="w-5 h-5 text-[var(--accent-secondary-strong)]" aria-hidden="true" />
          <p className="font-ui text-meta text-[var(--text-muted)] whitespace-nowrap">Return tomorrow for a new prophecy</p>
        </div>
      </div>

      {/* ─── Hero Masthead — "The Archives" merged with Continue Reading card ─── */}
      <div className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-lg)] overflow-hidden border border-[var(--border-hairline)] w-full min-w-0">
        <div className="px-5 sm:px-10 py-7 sm:py-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-3 min-w-0">
            <span className="surface-recessed p-1.5 rounded-[var(--radius-sm)] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-4xl md:text-5xl tracking-tight font-semibold text-[var(--text-primary)] leading-none whitespace-nowrap">
                {heroHeadline}
              </h2>
              <p className="font-ui text-meta text-[var(--text-secondary)] italic mt-1.5 leading-tight">
                Forbidden tomes &amp; silent scholars
              </p>
            </div>
          </div>
          <div className="flex-1 w-full lg:max-w-md relative min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, authors, themes…"
              aria-label="Search the archives"
              className="input pl-9 w-full min-w-0"
            />
          </div>
        </div>

        {/* Continue Reading strip — full-width horizontal utility bar */}
        {continueBook && (
          <div className="bg-[var(--bg-recessed)] border-x border-x-[var(--border-hairline)] border-b border-[var(--border-hairline)] px-5 sm:px-10 py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:justify-between min-w-0">
            <div className="flex items-center gap-3.5 min-w-0 sm:min-w-[260px]">
              <div className="relative shrink-0 aspect-[2/3] w-20 sm:w-24 h-24 sm:h-32 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <img
                  src={continueBook.image}
                  alt={continueBook.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><rect width="100%" height="100%" fill="%23E5DBC7"/><text x="50%" y="50%" font-family="serif" font-size="16" fill="%23594E43" text-anchor="middle">Tome</text></svg>';
                  }}
                />
              </div>
              <div className="min-w-0">
                <p className="font-ui text-xs text-[var(--text-secondary)] uppercase tracking-wider leading-none mb-0.5">
                  Continue Reading
                </p>
                <h3 className="font-display text-title-sm text-[var(--text-primary)] leading-tight line-clamp-2">
                  {continueBook.title}
                </h3>
                <p className="font-ui text-meta text-[var(--text-secondary)] italic leading-none mt-1">
                  by {continueBook.author}
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 w-full sm:w-auto min-w-0">
              <button
                type="button"
                onClick={() => onReadPdf(continueBook)}
                className="flex-1 sm:flex-none btn btn-primary whitespace-nowrap sm:px-6 py-2.5 sm:py-3"
              >
                <span className="hidden sm:inline whitespace-nowrap">Open Reader</span>
                <span className="sm:hidden">Read</span>
              </button>
              {user && (
                <button
                  type="button"
                  onClick={() => onToggleFavorite(continueBook.id)}
                  className="flex-1 sm:flex-none btn btn-secondary whitespace-nowrap sm:px-6 py-2.5 sm:py-3"
                >
                  <Heart className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline whitespace-nowrap">
                    {favorites.includes(continueBook.id) ? 'Saved' : 'Save'}
                  </span>
                  <span className="sm:hidden">♡</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ─── Category Index — wrapping pills, never clipped ─── */}
      <div className="flex flex-col md:flex-row md:items-start gap-2.5 w-full min-w-0">
        <span className="font-ui text-meta text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap md:pt-1.5 shrink-0">
          Browse by Realm
        </span>
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-[var(--radius-pill)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-medium whitespace-nowrap transition-all shadow-[var(--shadow-raised)] ${selectedCategory === cat
                ? 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)] hover:border-[var(--border-hairline)]'
              }`}
            >
              {cat}
            </button>
          ))}
          {showFavoritesOnly && (
            <button
              type="button"
              onClick={() => setShowFavoritesOnly(false)}
              className="px-3 py-1.5 rounded-[var(--radius-pill)] border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] text-[var(--text-meta-size)] font-medium whitespace-nowrap transition-all inline-flex items-center gap-1.5"
            >
              <Heart className="w-4 h-4" aria-hidden="true" />
              <span className="whitespace-nowrap">Clear Favorites</span>
            </button>
          )}
        </div>
      </div>

      {books.length === 0 ? (
        <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-lg)] p-10 text-center border border-[var(--border-hairline)] w-full">
          <BookOpen className="mb-4 w-12 h-12 text-[var(--text-muted)] mx-auto" aria-hidden="true" />
          <h3 className="font-display text-title text-[var(--text-primary)] mb-2">The shelves are silent here.</h3>
          <p className="font-ui text-body text-[var(--text-secondary)] max-w-[var(--measure)] mx-auto mb-6">
            No manuscripts match your search or favorite criteria. Try another realm or clear the favorites filter.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="btn btn-secondary whitespace-nowrap"
          >
            Reset Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full min-w-0">
          {books.map((book) => (
            <div key={book.id} className="min-w-0 h-full">
              <BookCard
                book={book}
                issuedBook={issuedBooks.find((i) => i.title === book.title)}
                user={user}
                isFavorite={favorites.includes(book.id)}
                isUnlocked={Boolean(user?.unlockedBookIds?.includes(book.id))}
                onToggleFavorite={onToggleFavorite}
                onIssue={onIssue}
                onReturn={onReturn}
                onReadPdf={onReadPdf}
                onOpenOracle={onOpenOracle}
                onUnlockWithCoins={onUnlockWithCoins}
                onBuyWithRealMoney={onBuyWithRealMoney}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
