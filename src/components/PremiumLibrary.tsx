import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Search, Heart, Shield, CreditCard, MoreHorizontal, Moon, Star,
} from 'lucide-react';
import { Book, IssuedBook, UserAccount } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { Numeric } from './ui/Numeric';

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

// Rarity → Lucide glyph + token color (visual-only, rarity key unchanged)
const RARITY_GLYPH: Record<string, React.ElementType> = {
  Common: BookOpen,
  Rare: Star,
  Epic: Star,
  Mythic: Star,
  Exotic: Star,
};
const RARITY_TOKEN: Record<string, { bg: string; border: string; text: string }> = {
  Common: { bg: 'var(--bg-recessed)', border: 'var(--border-hairline)', text: 'var(--text-secondary)' },
  Rare: { bg: 'var(--accent-primary-soft)', border: 'var(--border-hairline)', text: 'var(--accent-primary)' },
  Epic: { bg: 'var(--accent-secondary-soft)', border: 'var(--border-hairline)', text: 'var(--accent-secondary-strong)' },
  Mythic: { bg: 'var(--accent-secondary-soft)', border: 'var(--border-hairline)', text: 'var(--accent-secondary-strong)' },
  Exotic: { bg: 'var(--status-error-soft)', border: 'var(--border-hairline)', text: 'var(--status-error)' },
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

  const isIssued = (title: string) => issuedBooks.some((b) => b.title === title);
  const isPremiumLocked = (book: Book) =>
    book.premium && (!user || user.discountRate === 1.0);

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

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-8">

      {/* ─── Daily Oracle Reading — recessed excerpt folio ─── */}
      <div className="surface-recessed shadow-[var(--shadow-pressed)] p-4 sm:p-6 md:flex md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Moon className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
          <div>
            <p className="font-ui text-meta text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">Daily Oracle Reading</p>
            <blockquote className="font-display text-lead text-[var(--text-primary)] italic mt-1 leading-relaxed" hanging-punctuation>
              "{getDailyQuote().text}"
            </blockquote>
            <p className="font-mono text-meta text-[var(--text-muted)] mt-2">{getDailyQuote().author}</p>
          </div>
        </div>
        <div className="hidden md:flex flex-col items-end gap-1">
          <Star className="w-5 h-5 text-[var(--accent-secondary-strong)]" aria-hidden="true" />
          <p className="font-ui text-meta text-[var(--text-muted)] whitespace-nowrap">Return tomorrow for a new prophecy</p>
        </div>
      </div>

      {/* ─── Hero Masthead — "The Archives" with text-decode motion ─── */}
      <div className="relative">
        <div className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-lg)] overflow-hidden border border-[var(--border-hairline)]">
          <div className="px-6 sm:px-10 py-8 flex flex-col lg:flex-row lg:items-center gap-6 border-b border-[var(--border-hairline)]">
            <div className="flex items-center gap-3">
              <span className="surface-recessed p-1.5 rounded-[var(--radius-sm)] flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-4xl md:text-5xl tracking-tight font-semibold text-[var(--text-primary)] leading-none">
                  {heroHeadline}
                </h2>
                <p className="font-ui text-meta text-[var(--text-secondary)] italic mt-1 leading-none">Forbidden tomes &amp; silent scholars</p>
              </div>
            </div>
            <div className="flex-1 max-w-md relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search titles, authors, themes…"
                className="input pl-9 whitespace-nowrap"
              />
            </div>
          </div>
          <div className="divider-double my-0" />
        </div>
      </div>

      {/* ─── Category Index — pills ─── */}
      <div className="flex flex-col md:flex-row items-center gap-3">
        <span className="font-ui text-meta text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap">Browse by Realm</span>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-[var(--radius-pill)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-medium whitespace-nowrap transition-all shadow-[var(--shadow-raised)] ${selectedCategory === cat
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
              className="flex-shrink-0 px-3 py-1.5 rounded-[var(--radius-pill)] border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] text-[var(--text-meta-size)] font-medium whitespace-nowrap transition-all items-center gap-1.5"
            >
              <Heart className="w-4 h-4" aria-hidden="true" />
              <span className="whitespace-nowrap">Clear Favorites</span>
            </button>
          )}
        </div>
      </div>

      {books.length === 0 ? (
        <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-lg)] p-10 text-center border border-[var(--border-hairline)]">
          <BookOpen className="mb-4 w-12 h-12 text-[var(--text-muted)] mx-auto" aria-hidden="true" />
          <h3 className="font-display text-title text-[var(--text-primary)] mb-2">The shelves are silent here.</h3>
          <p className="font-ui text-body text-[var(--text-secondary)] max-w-[var(--measure)] mx-auto mb-6">
            No manuscripts match your search or favorite criteria. Try another realm or clear the favorites filter.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="btn-secondary whitespace-nowrap"
          >
            Reset Search
          </button>
        </div>
      ) : (
        <AnimatePresence>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[var(--space-lg)]">
            {books.map((book, idx) => {
              const issued = issuedBooks.find((i) => i.title === book.title);
              const isFav = favorites.includes(book.id);
              const locked = isPremiumLocked(book);
              const rarity = book.rarity ?? 'Common';
              const glyph = RARITY_GLYPH[rarity] || BookOpen;
              const token = RARITY_TOKEN[rarity] || RARITY_TOKEN.Common;
              return (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: idx * 0.03 }}
                  whileHover={{ y: -2 }}
                  className="relative group cursor-pointer"
                >
                  {/* Cover well — reserved 2:3 aspect ratio, skeleton while loading */}
                  <div className="relative aspect-[2/3] overflow-hidden rounded-[var(--radius-xs)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)] shadow-[var(--shadow-pressed)]">
                    <img
                      src={book.image}
                      alt={book.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><rect width="100%" height="100%" fill="%23E5DBC7"/><text x="50%" y="50%" font-family="serif" font-size="16" fill="%23594E43" text-anchor="middle">Tome</text></svg>';
                      }}
                    />
                    <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-2 py-0.5 rounded-[var(--radius-pill)] border text-[var(--text-meta-size)] font-medium whitespace-nowrap shadow-[var(--shadow-pressed)]" style={{ backgroundColor: token.bg, borderColor: token.border, color: token.text }}>
                      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
                      <glyph className="w-3 h-3" aria-hidden="true" />
                      {rarity}
                    </div>
                    {book.premium && (
                      <div className="absolute top-3 right-3 z-10">
                        <div className="px-2 py-0.5 rounded-[var(--radius-pill)] border text-[var(--text-meta-size)] font-medium whitespace-nowrap shadow-[var(--shadow-pressed)]" style={{ backgroundColor: 'var(--status-error-soft)', borderColor: 'var(--status-error)', color: 'var(--status-error)' }}>
                          <CreditCard className="w-3 h-3" aria-hidden="true" />
                          Premium
                        </div>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onToggleFavorite(book.id); }}
                      className="absolute top-3 right-3 z-20 w-9 h-9 rounded-[var(--radius-sm)] flex items-center justify-center transition-all border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                      aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      <Heart className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="p-3">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-display text-title-sm text-[var(--text-primary)] leading-none line-clamp-2 group-hover:text-[var(--accent-primary)] transition-colors">
                        {book.title}
                      </h3>
                      {locked && (
                        <div className="w-6 h-6 rounded-[var(--radius-sm)] border border-[var(--status-error)] bg-[var(--status-error-soft)] flex items-center justify-center text-[var(--text-meta-size)]" title="Premium — locked">
                          <CreditCard className="w-3 h-3" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] leading-none truncate">{book.author}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Shield className="w-3 h-3 text-[var(--text-muted)]" aria-hidden="true" />
                        <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">{book.pageCount} pp.</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono numeric text-[var(--text-meta-size)] text-[var(--text-secondary)]">{book.rating.toFixed(1)}</span>
                        <span className="w-1 h-1 rounded-full bg-[var(--text-muted)]/40" />
                        <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] truncate max-w-[80px]">{book.category}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action footer */}
                  <div className="px-3 pb-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onReadPdf(book)}
                      disabled={!user || (locked && !issued)}
                      className={`flex-1 btn whitespace-nowrap ${!user || (locked && !issued)
                        ? 'btn-secondary text-[var(--text-muted)]'
                        : 'btn-primary'
                      }`}
                    >
                      {issued ? 'Return' : user && locked ? 'Unlock' : 'Read'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenOracle(book)}
                      className="btn-icon p-0 surface shadow-[var(--shadow-raised)] text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                      title="Ask the Oracle"
                      aria-label="Ask the Oracle"
                    >
                      <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  {book.premium && user && user.discountRate === 1.0 && !issued && (
                    <div className="mt-3 p-3 rounded-[var(--radius-md)] border border-[var(--status-error)] bg-[var(--status-error-soft)]">
                      <div className="flex items-center gap-2 mb-1">
                        <CreditCard className="w-3 h-3 text-[var(--status-error)]" aria-hidden="true" />
                        <p className="font-mono text-[var(--text-meta-size)] text-[var(--status-error)] uppercase tracking-wider whitespace-nowrap">Premium Tome</p>
                      </div>
                      <p className="font-ui text-meta text-[var(--text-secondary)]">Unlock with Obsidian Coins or real purchase</p>
                      <button
                        type="button"
                        onClick={() => onBuyWithRealMoney(book)}
                        className="mt-2 btn-secondary whitespace-nowrap"
                      >
                        Buy
                      </button>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </AnimatePresence>
      )}
    </section>
  );
};
