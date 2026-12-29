import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Moon, Star, BookOpen, Search, Heart, ChevronRight } from 'lucide-react';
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

  // Real counts per category (from the full books catalog)
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    books.forEach((b) => {
      counts[b.category] = (counts[b.category] || 0) + 1;
    });
    return counts;
  }, [books]);

  // Group books by category for folio pockets (up to 3 covers per pocket)
  const folioPockets = useMemo(() => {
    const grouped: Record<string, Book[]> = {};
    books.forEach((b) => {
      if (!grouped[b.category]) grouped[b.category] = [];
      grouped[b.category].push(b);
    });
    return Object.entries(grouped)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 6)
      .map(([category, items]) => ({ category, items }));
  }, [books]);

  // Continue Reading: first unread/unlocked book
  const continueBook = user
    ? books.find(
        (b) =>
          Boolean(user.unlockedBookIds?.includes(b.id)) &&
          !(user.booksCompleted || []).includes(b.id)
      )
    : books.find((b) => !b.premium);

  return (
    <section className="w-full min-w-0 space-y-[var(--space-md)]">

      {/* ─── Daily Oracle — recessed excerpt folio ─── */}
      <div className="surface-recessed shadow-[var(--shadow-pressed)] p-[var(--space-2xs)] sm:p-[var(--space-md)] md:flex md:items-center md:justify-between gap-[var(--space-xs)]">
        <div className="flex items-start sm:items-center gap-[var(--space-xs)] min-w-0">
          <Moon className="w-5 h-5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)] uppercase tracking-[0.08em] leading-none">Daily Oracle Reading</p>
            <blockquote className="font-display text-[var(--text-lead-size)] text-[var(--text-primary)] italic mt-[var(--space-3xs)] leading-relaxed">
              {quote.text}
            </blockquote>
            <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] mt-[var(--space-2xs)]">{quote.author}</p>
          </div>
        </div>
        <div className="hidden md:flex flex-col items-end gap-[var(--space-3xs)] shrink-0">
          <Star className="w-5 h-5 text-[var(--accent-secondary-strong)]" aria-hidden="true" />
          <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-muted)] whitespace-nowrap">Return tomorrow for a new prophecy</p>
        </div>
      </div>

      {/* ─── Continue Reading strip ─── */}
      {continueBook && (
        <div className="bg-[var(--bg-recessed)] border-x border-x-[var(--border-hairline)] border-b border-[var(--border-hairline)] p-[var(--space-2xs)] sm:p-[var(--space-md)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-[var(--space-xs)] min-w-0">
          <div className="flex items-center gap-[var(--space-xs)] min-w-0">
            <div className="relative shrink-0 aspect-[2/3] w-20 sm:w-24 h-24 sm:h-32 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <img
                src={continueBook.image}
                alt={continueBook.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="min-w-0">
              <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)] uppercase tracking-[0.08em] leading-none mb-0">Continue Reading</p>
              <h3 className="font-display text-[var(--text-title-sm-size)] text-[var(--text-primary)] leading-tight line-clamp-2">
                {continueBook.title}
              </h3>
              <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)] italic leading-none mt-[var(--space-3xs)]">
                by {continueBook.author}
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-[var(--space-xs)] w-full sm:w-auto min-w-0">
            <button
              type="button"
              onClick={() => onReadPdf(continueBook)}
              className="flex-1 sm:flex-none btn btn-primary whitespace-nowrap sm:px-6 py-[var(--space-2xs)]"
            >
              <span className="hidden sm:inline whitespace-nowrap">Open Reader</span>
              <span className="sm:hidden">Read</span>
            </button>
            {user && (
              <button
                type="button"
                onClick={() => onToggleFavorite(continueBook.id)}
                className="flex-1 sm:flex-none btn btn-secondary whitespace-nowrap sm:px-6 py-[var(--space-2xs)]"
              >
                <Heart className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline whitespace-nowrap">
                  {favorites.includes(continueBook.id) ? 'Saved' : 'Save'}
                </span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ─── Filters — scrollable row with real counts ─── */}
      <div className="flex flex-col md:flex-row md:items-start gap-[var(--space-xs)] w-full min-w-0">
        <span className="font-ui text-[var(--text-meta-size)] text-[var(--text-muted)] uppercase tracking-[0.08em] whitespace-nowrap shrink-0">
          Browse by Realm
        </span>
        <div className="flex flex-wrap items-center gap-[var(--space-xs)] min-w-0 overflow-x-auto scrollbar-hide pb-[var(--space-3xs)]">
          {categories.map((cat) => {
            const count = categoryCounts[cat] || 0;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`flex-shrink-0 px-[var(--space-xs)] py-[0.125rem] rounded-[var(--radius-pill)] border whitespace-nowrap text-[var(--text-meta-size)] font-medium transition-colors ${
                  active
                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--on-accent)] shadow-[var(--shadow-raised)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--control-border)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                {cat} <span className="font-mono opacity-80">{count}</span>
              </button>
            );
          })}
          {showFavoritesOnly && (
            <button
              type="button"
              onClick={() => setShowFavoritesOnly(false)}
              className="flex-shrink-0 px-[var(--space-xs)] py-[0.125rem] rounded-[var(--radius-pill)] border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] text-[var(--text-meta-size)] font-medium whitespace-nowrap inline-flex items-center gap-[var(--space-3xs)]"
            >
              <Heart className="w-4 h-4" aria-hidden="true" />
              <span className="whitespace-nowrap">Clear Favorites</span>
            </button>
          )}
        </div>
      </div>

      {/* ─── Folio pockets — material moment ─── */}
      <div className="flex flex-col gap-[var(--space-xs)]">
        <span className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)] uppercase tracking-[0.08em] whitespace-nowrap">Folios</span>

        {/* Mobile: horizontal snap-scroll row */}
        <div className="flex gap-[var(--space-xs)] overflow-x-auto scrollbar-hide snap-mandatory pb-[var(--space-3xs)] sm:hidden">
          {folioPockets.map(({ category, items }) => (
            <div
              key={category}
              className="snap-start flex-shrink-0 w-[220px] flex flex-col gap-[var(--space-xs)]"
            >
              <div className="relative aspect-[3/4] overflow-hidden rounded-[var(--radius-xs)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-raised)] group">
                <div className="absolute inset-0 bg-[var(--bg-surface)]/80 backdrop-blur-sm group-hover:bg-[var(--bg-surface)]/40 transition-colors" />
                <div className="absolute inset-0 flex items-end p-[var(--space-xs)]">
                  {items.slice(0, 3).map((b, i) => (
                    <img
                      key={b.id}
                      src={b.image}
                      alt={b.title}
                      className="h-20 object-cover transform transition-transform"
                      style={{ rotate: i === 0 ? '-3deg' : i === 1 ? '2deg' : '-1deg' }}
                      loading="lazy"
                    />
                  ))}
                </div>
                <div className="absolute top-1 left-1 w-2 h-2 bg-[var(--brass)] rotate-45 opacity-70" aria-hidden="true" />
                <div className="absolute top-1 right-1 w-2 h-2 bg-[var(--brass)] -rotate-45 opacity-70" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-[var(--text-title-sm-size)] text-[var(--text-primary)] leading-tight line-clamp-1">{category}</p>
                <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">{items.length} items</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tablet+: wrapping grid (2 tablet, 3 sm, 4 lg desktop) */}
        <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-[var(--space-xs)] w-full min-w-0">
          {folioPockets.map(({ category, items }) => (
            <div
              key={category}
              className="flex flex-col gap-[var(--space-xs)]"
            >
              <div className="relative aspect-[3/4] overflow-hidden rounded-[var(--radius-xs)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-raised)] group">
                <div className="absolute inset-0 bg-[var(--bg-surface)]/80 backdrop-blur-sm group-hover:bg-[var(--bg-surface)]/40 transition-colors" />
                <div className="absolute inset-0 flex items-end p-[var(--space-xs)]">
                  {items.slice(0, 3).map((b, i) => (
                    <img
                      key={b.id}
                      src={b.image}
                      alt={b.title}
                      className="h-24 object-cover transform transition-transform"
                      style={{ rotate: i === 0 ? '-3deg' : i === 1 ? '2deg' : '-1deg' }}
                      loading="lazy"
                    />
                  ))}
                </div>
                <div className="absolute top-1 left-1 w-2 h-2 bg-[var(--brass)] rotate-45 opacity-70" aria-hidden="true" />
                <div className="absolute top-1 right-1 w-2 h-2 bg-[var(--brass)] -rotate-45 opacity-70" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-[var(--text-title-sm-size)] text-[var(--text-primary)] leading-tight line-clamp-1">{category}</p>
                <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">{items.length} items</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ─── Catalog header — title + count + hairline ─── */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-[var(--space-xs)] border-b border-[var(--border-hairline)] pb-[var(--space-xs)]">
        <div className="flex flex-col gap-0">
          <h2 className="font-display text-[var(--text-title-size)] text-[var(--text-primary)] leading-none">
            {heroHeadline || 'The Archives'}
          </h2>
          <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">
            {books.length} manuscript{books.length !== 1 ? 's' : ''} in the catalog
          </p>
        </div>
        <div className="flex items-center gap-[var(--space-xs)] min-w-0">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
          <input
            ref={searchRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search titles, authors, themes…"
            aria-label="Search the archives"
            className="input pl-[var(--space-xs)] w-full min-w-0 md:w-64"
          />
        </div>
      </div>

      {books.length === 0 ? (
        <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] p-[var(--space-lg)] text-center border border-[var(--border-hairline)] w-full">
          <BookOpen className="mb-[var(--space-xs)] w-8 h-8 text-[var(--text-muted)] mx-auto" aria-hidden="true" />
          <h3 className="font-display text-[var(--text-title)] text-[var(--text-primary)] mb-[var(--space-2xs)]">The shelves are silent here.</h3>
          <p className="font-ui text-[var(--text-body-size)] text-[var(--text-secondary)] max-w-[var(--measure)] mx-auto mb-[var(--space-md)]">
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
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-[var(--space-md)] w-full min-w-0">
          {books.map((book) => (
            <div key={book.id} className="min-w-0">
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
