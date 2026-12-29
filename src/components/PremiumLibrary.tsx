import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Moon, Star, BookOpen, Search, Heart, ChevronRight } from 'lucide-react';
import { Book, IssuedBook, UserAccount } from '../types';
import { BookCard } from './BookCard';
import { BentoCard, BentoCover } from './BentoCard';
import { AvatarGlyph } from './ui/AvatarGlyph';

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

  // Group books by category for bento genre tiles (up to 6)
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

  // Filtered books for the catalog shelf (same filtering as before)
  const filteredBooks = useMemo(() => {
    return books.filter((b) => {
      const matchesSearch =
        b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All Categories' || b.category === selectedCategory;

      const matchesFavorites = !showFavoritesOnly || favorites.includes(b.id);

      return matchesSearch && matchesCategory && matchesFavorites;
    });
  }, [books, searchQuery, selectedCategory, favorites, showFavoritesOnly]);

  return (
    <section className="w-full min-w-0 bento-canvas space-y-6">
      <div className="bento-grid">
        {/* Featured Hero — tall, edge-to-edge cover with title overlay */}
        <div className="col-span-1 md:col-span-4 lg:col-span-6 row-span-1 lg:row-span-2">
          <BentoCard className="h-full flex flex-col justify-between p-0">
            <div className="relative aspect-[2/3] md:aspect-[3/4] lg:aspect-[2/3] overflow-hidden rounded-[var(--bento-card-radius)] border border-[var(--bento-card-border)] bg-[var(--bento-card)]">
              {continueBook ? (
                <>
                  <BentoCover src={continueBook.image} alt={continueBook.title} withScrim={false} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--bento-card)] via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 pb-8">
                    <h2 className="font-bento-display text-[var(--text-headline-size)] text-[var(--bento-text-primary)] leading-tight line-clamp-3 mb-2">
                      {continueBook.title}
                    </h2>
                    <p className="font-ui text-[var(--text-meta-size)] text-[var(--bento-text-secondary)] italic line-clamp-2">
                      by {continueBook.author}
                    </p>
                  </div>
                </>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <p className="text-[var(--bento-text-secondary)] italic">No featured tome available.</p>
                </div>
              )}
            </div>
            {continueBook && (
              <div className="p-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onReadPdf(continueBook)}
                  className="flex-1 btn btn-primary whitespace-nowrap"
                >
                  Open Reader
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(continueBook.id)}
                  className="p-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bento-card)] text-[var(--bento-text-secondary)] hover:text-[var(--bento-text-primary)] transition-colors"
                  aria-label={favorites.includes(continueBook.id) ? 'Remove from favorites' : 'Add to favorites'}
                >
                  <Heart className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            )}
          </BentoCard>
        </div>

        {/* Quick-Access Search & Recent Queries Tile */}
        <div className="col-span-1 md:col-span-4 lg:col-span-3 row-span-1 lg:row-span-2">
          <BentoCard className="h-full p-5 flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <Search className="w-5 h-5 text-[var(--bento-text-secondary)] shrink-0" aria-hidden="true" />
              <h3 className="font-bento-display text-[var(--text-title-size)] text-[var(--bento-text-primary)] leading-none">
                Search the Archives
              </h3>
            </div>
            <div className="relative mb-6">
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search titles, authors, themes…"
                aria-label="Search the archives"
                className="bento-search"
              />
            </div>
            <p className="font-ui text-[var(--text-meta-size)] text-[var(--bento-text-secondary)] mb-4">
              {filteredBooks.length} manuscript{filteredBooks.length !== 1 ? 's' : ''} found
            </p>
            <div className="flex flex-wrap gap-2">
              {categories.slice(0, 6).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full border text-[var(--text-meta-size)] font-medium whitespace-nowrap transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--on-accent)] shadow-[var(--shadow-raised)]'
                      : 'border-[var(--bento-recessed-border)] bg-[var(--bento-card)] text-[var(--bento-text-secondary)] hover:border-[var(--control-border)] hover:bg-[var(--bento-elevated)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </BentoCard>
        </div>

        {/* Curated Editorial Callout Tile */}
        <div className="col-span-1 md:col-span-4 lg:col-span-3 row-span-1 lg:row-span-1">
          <BentoCard className="bento-editorial p-6 flex flex-col justify-center h-full">
            <h3 className="font-bento-display text-[var(--text-title-size)] text-[var(--bento-editorial-ink)] leading-none mb-2 italic">
              Curated Mystery &amp; Crime
            </h3>
            <p className="font-ui text-[var(--text-body-size)] text-[var(--bento-editorial-ink)] leading-relaxed">
              Step into the fog — a handpicked shelf of locked-room puzzles, midnight confessions, and shadows that read back.
            </p>
          </BentoCard>
        </div>

        {/* Genre & Atmosphere Tiles */}
        {folioPockets.map(({ category, items }) => {
          const glowVariant =
            category === 'Gothic Horror' || category === 'Dark Fantasy'
              ? 'bento-glow-indigo'
              : category === 'Crime & Mystery' || category === 'Classic Mystery'
                ? 'bento-glow-terracotta'
                : 'bento-glow-violet';
          const count = categoryCounts[category] || items.length;
          return (
            <div key={category} className="col-span-1 md:col-span-6 lg:col-span-4 row-span-1">
              <BentoCard className="h-full p-5 flex flex-col relative overflow-hidden">
                <div className="absolute inset-0 z-0 opacity-40">
                  <div className={`bento-glow ${glowVariant}`} />
                </div>
                <div className="relative z-10 flex flex-col">
                  <h3 className="font-bento-display text-[var(--text-title-sm-size)] text-[var(--bento-text-primary)] leading-tight mb-1 line-clamp-1">
                    {category}
                  </h3>
                  <p className="font-ui text-[var(--text-meta-size)] text-[var(--bento-text-secondary)] leading-relaxed line-clamp-2">
                    {count} item{count !== 1 ? 's' : ''} in the vault
                  </p>
                </div>
                <div className="mt-auto pt-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className="flex items-center gap-1.5 font-ui text-[var(--text-meta-size)] font-medium text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] whitespace-nowrap"
                  >
                    Browse <ChevronRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </BentoCard>
            </div>
          );
        })}

        {/* Social, Friends & Community Pulse Tile */}
        <div className="col-span-1 md:col-span-6 lg:col-span-4 row-span-1">
          <BentoCard className="h-full p-5 flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <UsersIcon className="w-5 h-5 text-[var(--bento-text-secondary)] shrink-0" aria-hidden="true" />
              <h3 className="font-bento-display text-[var(--text-title-size)] text-[var(--bento-text-primary)] leading-none">
                Community Pulse
              </h3>
            </div>
            <div className="space-y-3 flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full border border-[var(--border-hairline)] bg-[var(--bento-elevated)] flex items-center justify-center shrink-0">
                  <AvatarGlyph kind="raven" size={16} decorative className="text-[var(--bento-text-secondary)]" />
                </div>
                <div className="min-w-0">
                  <p className="font-ui text-[var(--text-meta-size)] text-[var(--bento-text-primary)] leading-none line-clamp-1">PixelWitch</p>
                  <p className="font-ui text-[var(--text-meta-size)] text-[var(--bento-text-secondary)] leading-none">Reading <span className="font-bento-display italic">Dracula</span></p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full border border-[var(--border-hairline)] bg-[var(--bento-elevated)] flex items-center justify-center shrink-0">
                  <AvatarGlyph kind="phantom" size={16} decorative className="text-[var(--bento-text-secondary)]" />
                </div>
                <div className="min-w-0">
                  <p className="font-ui text-[var(--text-meta-size)] text-[var(--bento-text-primary)] leading-none line-clamp-1">DragonSlayer99</p>
                  <p className="font-ui text-[var(--text-meta-size)] text-[var(--bento-text-secondary)] leading-none">Just solved a cryptogram</p>
                </div>
              </div>
            </div>
            <div className="mt-auto pt-4 flex items-center gap-3">
              <button type="button" className="flex-1 btn btn-secondary whitespace-nowrap py-[var(--space-2xs)]">
                Friends Hub
              </button>
              <button type="button" className="flex-1 btn btn-secondary whitespace-nowrap py-[var(--space-2xs)]">
                Leaderboard
              </button>
            </div>
          </BentoCard>
        </div>
      </div>

      {/* ─── Daily Oracle — recessed reading folio ─── */}
      <div className="bento-recessed p-4 sm:p-6 md:flex md:items-center md:justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <Moon className="w-5 h-5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-ui text-[var(--text-meta-size)] text-[var(--bento-text-secondary)] uppercase tracking-[0.08em] leading-none">Daily Oracle Reading</p>
            <blockquote className="font-bento-display text-[var(--text-lead-size)] text-[var(--bento-text-primary)] italic mt-1 leading-relaxed">
              {quote.text}
            </blockquote>
            <p className="font-ui text-[var(--text-meta-size)] text-[var(--bento-text-secondary)] mt-2">{quote.author}</p>
          </div>
        </div>
        <div className="hidden md:flex flex-col items-end gap-1 shrink-0">
          <Star className="w-5 h-5 text-[var(--accent-secondary-strong)]" aria-hidden="true" />
          <p className="font-ui text-[var(--text-meta-size)] text-[var(--bento-text-secondary)] whitespace-nowrap">Return tomorrow for a new prophecy</p>
        </div>
      </div>

      {/* ─── Continue Reading strip ─── */}
      {continueBook && (
        <div className="bg-[var(--bg-recessed)] border-x border-x-[var(--border-hairline)] border-b border-[var(--border-hairline)] p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0 aspect-[2/3] w-20 sm:w-24 h-24 sm:h-32 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bento-card)]">
              <BentoCover src={continueBook.image} alt={continueBook.title} withScrim={false} />
            </div>
            <div className="min-w-0">
              <p className="font-ui text-[var(--text-meta-size)] text-[var(--bento-text-secondary)] uppercase tracking-[0.08em] leading-none mb-0">Continue Reading</p>
              <h3 className="font-bento-display text-[var(--text-title-sm-size)] text-[var(--bento-text-primary)] leading-tight line-clamp-2">
                {continueBook.title}
              </h3>
              <p className="font-ui text-[var(--text-meta-size)] text-[var(--bento-text-secondary)] italic leading-none mt-1">
                by {continueBook.author}
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto min-w-0">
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
      <div className="flex flex-col md:flex-row md:items-start gap-3 w-full min-w-0">
        <span className="font-ui text-[var(--text-meta-size)] text-[var(--bento-text-secondary)] uppercase tracking-[0.08em] whitespace-nowrap shrink-0">
          Browse by Realm
        </span>
        <div className="flex flex-wrap items-center gap-2 min-w-0 overflow-x-auto scrollbar-hide pb-1">
          {categories.map((cat) => {
            const count = categoryCounts[cat] || 0;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`flex-shrink-0 px-3 py-1 rounded-full border whitespace-nowrap text-[var(--text-meta-size)] font-medium transition-colors ${
                  active
                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--on-accent)] shadow-[var(--shadow-raised)]'
                    : 'border-[var(--bento-recessed-border)] bg-[var(--bento-card)] text-[var(--bento-text-secondary)] hover:border-[var(--control-border)] hover:bg-[var(--bento-elevated)]'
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
              className="flex-shrink-0 px-3 py-1 rounded-full border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] text-[var(--text-meta-size)] font-medium whitespace-nowrap inline-flex items-center gap-1"
            >
              <Heart className="w-4 h-4" aria-hidden="true" />
              <span className="whitespace-nowrap">Clear Favorites</span>
            </button>
          )}
        </div>
      </div>

      {/* ─── Catalog shelf grid ─── */}
      <div className="flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
          <div className="flex flex-col gap-0">
            <h2 className="font-bento-display text-[var(--text-title-size)] text-[var(--bento-text-primary)] leading-none">
              {heroHeadline || 'The Archives'}
            </h2>
            <p className="font-ui text-[var(--text-meta-size)] text-[var(--bento-text-secondary)]">
              {books.length} manuscript{books.length !== 1 ? 's' : ''} in the catalog
            </p>
          </div>
          <div className="flex items-center gap-3 min-w-0">
            <Search className="w-4 h-4 text-[var(--bento-text-secondary)] shrink-0" aria-hidden="true" />
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, authors, themes…"
              aria-label="Search the archives"
              className="input pl-2 w-full min-w-0 md:w-64"
            />
          </div>
        </div>

        {filteredBooks.length === 0 ? (
          <BentoCard recessed className="p-8 text-center border border-[var(--border-hairline)] w-full">
            <BookOpen className="mb-2 w-8 h-8 text-[var(--bento-text-secondary)] mx-auto" aria-hidden="true" />
            <h3 className="font-bento-display text-[var(--text-title)] text-[var(--bento-text-primary)] mb-2">
              The shelves are silent here.
            </h3>
            <p className="font-ui text-[var(--text-body-size)] text-[var(--bento-text-secondary)] max-w-[var(--measure)] mx-auto mb-4">
              No manuscripts match your search or favorite criteria. Try another realm or clear the favorites filter.
            </p>
            <button type="button" onClick={() => setSearchQuery('')} className="btn btn-secondary whitespace-nowrap">
              Reset Search
            </button>
          </BentoCard>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 w-full min-w-0">
            {filteredBooks.map((book) => (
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
      </div>
    </section>
  );
};

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
