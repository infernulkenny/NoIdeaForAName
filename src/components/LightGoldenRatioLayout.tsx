import React, { useCallback, useMemo, useState } from 'react';
import {
  Star, Users, BookOpen, ChevronRight, Play, User as UserIcon, Crown, Clock,
  Headphones, Bookmark, Plus, X,
} from 'lucide-react';
import { Book, UserAccount } from '../types';
import { BookCard } from './BookCard';

// Unsplash monochrome/grayscale mountain-mist texture for the header
const LIGHT_HEADER_MOUNTAIN = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1600&auto=format&fit=crop';

interface LightGoldenRatioProps {
  books: Book[];
  user: UserAccount | null;
  issuedBooks: { title: string }[];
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
  onScrollToCatalog?: () => void;
}

const GRADIENT_IMAGE = (src: string) => `url("${src}")`;

interface LightImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackClass?: string;
}

const LightImage: React.FC<LightImageProps> = ({ src, alt, className = '', fallbackClass = '' }) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div className={`w-full h-full ${fallbackClass}`} aria-hidden="true" />;
  }
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      aria-hidden={alt ? 'false' : 'true'}
    />
  );
};

export const LightGoldenRatioLayout: React.FC<LightGoldenRatioProps> = ({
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
  onScrollToCatalog,
}) => {
  const [soundscapePlaying, setSoundscapePlaying] = useState(false);
  const [bookmarked, setBookmarked] = useState<string[]>([]);

  const featuredBook = books[0];

  const categoryCounts: Record<string, number> = {};
  books.forEach((b) => {
    categoryCounts[b.category] = (categoryCounts[b.category] || 0) + 1;
  });

  const filteredBooks = books.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'All Categories' || b.category === selectedCategory;
    const matchesFavorites = !showFavoritesOnly || favorites.includes(b.id);
    return matchesSearch && matchesCategory && matchesFavorites;
  });

  // Active reading books for progress tracker
  const activeBooks = issuedBooks.slice(0, 4).map((ib) => {
    const bookObj = books.find((b) => b.title === ib.title);
    const progress = bookObj ? Math.floor((Math.random() * 70) + 20) : 0;
    return { ...ib, bookObj, progress };
  });

  const handleToggleBookmark = (id: string) => {
    setBookmarked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBookRead = (book: Book) => {
    onReadPdf(book);
  };

  const handleClearAll = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('All Categories');
    setShowFavoritesOnly(false);
  }, [setSearchQuery, setSelectedCategory, setShowFavoritesOnly]);

  return (
    <section className="w-full min-w-0 bento-canvas text-[var(--text-primary)]">
      {/* Light Mode Golden Ratio Layout (>=1024px) */}
      <div className="max-w-[1440px] mx-auto px-6 py-12">
        <div className="grid grid-cols-[1.618fr_1fr] gap-8 min-w-0">
          {/* ===== MAJOR COLUMN (61.8% — Left) ===== */}
          <div className="flex flex-col gap-8 min-w-0">
            {/* Header with subtle monochrome mountain-mist texture */}
            <div className="relative h-64 rounded-[24px] overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-sm">
              <LightImage
                src={LIGHT_HEADER_MOUNTAIN}
                alt="Monochrome mountain-mist header texture"
                className="w-full h-full object-cover grayscale opacity-10"
                fallbackClass="bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-muted)] text-sm"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-popover)]/60 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 z-10">
                <span className="inline-block px-3 py-1 rounded-full bg-[var(--accent-secondary-soft)] text-xs font-semibold text-[var(--accent-secondary-strong)] mb-2 uppercase tracking-wider">
                  Atmospheric Header
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-tight">
                  Golden Ratio Library
                </h3>
              </div>
            </div>

            {/* 1. Golden Ratio Featured Book Hero (1.618:1) */}
            <div className="relative overflow-hidden aspect-[1.618/1] bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[24px] shadow-sm group">
              <div className="h-full grid grid-cols-[1fr_1.618fr]">
                {/* Cover side */}
                <div className="relative h-full border-r border-[var(--border-hairline)]">
                  {featuredBook && (
                    <LightImage
                      src={featuredBook.image}
                      alt={featuredBook.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      fallbackClass="bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-muted)] text-sm"
                    />
                  )}
                  <span className="absolute top-4 left-4 z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--bg-popover)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] shadow-sm">
                    RECOMMENDATION
                  </span>
                </div>
                {/* Editorial side */}
                <div className="h-full flex flex-col p-8 justify-center min-w-0">
                  <span className="inline-block px-3 py-1 rounded-full bg-[var(--accent-secondary-soft)] text-xs font-semibold text-[var(--accent-secondary-strong)] mb-4 uppercase tracking-wider">
                    Featured Today
                  </span>
                  {featuredBook && (
                    <>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] leading-[1.15] mb-4 line-clamp-3">
                        {featuredBook.title}
                      </h3>
                      <p className="text-[var(--text-secondary)] text-sm font-medium italic mb-4 leading-none">
                        by {featuredBook.author}
                      </p>
                      <div className="flex items-center gap-4 mb-6">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--text-primary)] text-[10px] font-bold text-[var(--on-accent)] uppercase tracking-[0.1em]">
                          {featuredBook.category}
                        </span>
                        <span className="text-xs font-medium text-[var(--text-secondary)]">
                          {featuredBook.pageCount} pp • {featuredBook.rating.toFixed(1)} ★
                        </span>
                        <span className="text-xs font-medium text-[var(--text-secondary)]">
                          ~{Math.ceil(featuredBook.pageCount / 2)} min read
                        </span>
                      </div>
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => handleBookRead(featuredBook)}
                          className="flex-1 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--text-primary)] text-xs font-bold text-[var(--on-accent)] uppercase tracking-wider hover:bg-[var(--ink-secondary)] transition-colors"
                        >
                          Read Now <Play className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleBookmark(featuredBook.id)}
                          className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border ${
                            bookmarked.includes(featuredBook.id)
                              ? 'bg-[var(--ink-secondary)] border-[var(--ink-secondary)] text-[var(--on-accent)]'
                              : 'border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--ink-secondary)] hover:text-[var(--on-accent)]'
                          }`}
                        >
                          {bookmarked.includes(featuredBook.id) ? <X className="w-3 h-3" aria-hidden="true" /> : <Bookmark className="w-3 h-3" aria-hidden="true" />}
                          <span className="ml-1">{bookmarked.includes(featuredBook.id) ? 'Saved' : 'Save'}</span>
                        </button>
                      </div>
                    </>
                  )}
                  {!featuredBook && (
                    <div className="h-full flex items-center justify-center">
                      <p className="text-[var(--text-secondary)] italic">No featured tome available.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Curated Catalog Grid with working category tabs */}
            <div className="flex flex-col gap-6 min-w-0">
              <div className="flex flex-wrap gap-2 mb-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      if (onScrollToCatalog) onScrollToCatalog();
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === cat
                        ? 'bg-[var(--ink-primary)] text-[var(--on-accent)] shadow-sm'
                        : 'bg-[var(--bg-popover)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-6">
                {filteredBooks.slice(0, 9).map((book) => (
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
              {filteredBooks.length > 9 && (
                <button
                  type="button"
                  onClick={() => {
                    if (onScrollToCatalog) onScrollToCatalog();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--ink-primary)] text-xs font-bold text-[var(--on-accent)] hover:bg-[var(--ink-secondary)] transition-colors"
                >
                  View All Books <ChevronRight className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* ===== MINOR COLUMN (38.2% — Right Sticky Rail) ===== */}
          <div className="hidden lg:flex flex-col gap-8 min-w-0">
            {/* 1. Currently Reading & Progress Tracker */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[24px] p-6 shadow-sm sticky top-24">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)] mb-6">Currently Reading</h3>
              <div className="space-y-5">
                {activeBooks.length > 0 ? (
                  activeBooks.map((ab) => (
                    <div key={ab.bookId || ab.title} className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[var(--text-primary)] line-clamp-1">
                            {ab.bookObj?.title || ab.title}
                          </p>
                          <p className="text-xs text-[var(--text-secondary)] italic">
                            by {ab.bookObj?.author || 'Unknown Author'}
                          </p>
                        </div>
                        <span className="text-xs font-mono font-bold text-[var(--text-primary)] whitespace-nowrap">
                          {ab.progress}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-[var(--bg-recessed)] rounded-full overflow-hidden">
                        <div className="h-full bg-[var(--ink-primary)] rounded-full transition-colors duration-500" style={{ width: `${ab.progress}%` }} />
                      </div>
                      <button
                        type="button"
                        onClick={() => { if (ab.bookObj) handleBookRead(ab.bookObj); }}
                        className="mt-2 inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[var(--border-hairline)] text-[10px] font-bold text-[var(--text-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--on-accent)] transition-colors"
                      >
                        <Play className="w-2.5 h-2.5" aria-hidden="true" />
                        Resume
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-[var(--text-secondary)] text-sm italic text-center py-4">
                    No active reading sessions. Start a book to track your progress.
                  </p>
                )}
              </div>
            </div>

            {/* 2. Soundscape quick-toggle */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[24px] p-6 shadow-sm">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)] mb-4">Ambient Soundscape</h3>
              <button
                type="button"
                onClick={() => setSoundscapePlaying((prev) => !prev)}
                className={`flex items-center gap-3 w-full py-3 rounded-xl border transition-colors ${
                  soundscapePlaying
                    ? 'bg-[var(--state-success)]/10 border-[var(--state-success)]/30 text-[var(--state-success)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-popover)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <Headphones className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="font-medium">{soundscapePlaying ? 'Pause Soundscape' : 'Play Soundscape'}</span>
              </button>
              <div className="mt-4 flex gap-2">
                {['Rain on Peaks', 'Fireplace', 'Night Library'].map((label, i) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setSoundscapePlaying((prev) => !prev)}
                    className="flex-1 py-2 rounded-lg border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] transition-colors whitespace-nowrap"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Saved Reading List */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[24px] p-6 shadow-sm">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)] mb-4">Saved Reading List</h3>
              <div className="space-y-3">
                {bookmarked.length === 0 ? (
                  <p className="text-[var(--text-secondary)] text-sm italic text-center py-4">
                    No saved books yet. Tap Save on any book to build your list.
                  </p>
                ) : (
                  books.filter((b) => bookmarked.includes(b.id)).map((b) => (
                    <div key={b.id} className="flex items-center gap-3 p-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] group">
                      <div className="relative w-8 h-8 shrink-0 rounded overflow-hidden border border-[var(--border-hairline)]">
                        <LightImage
                          src={b.image}
                          alt={b.title}
                          className="w-full h-full object-cover"
                          fallbackClass="bg-[var(--bg-elevated)] flex items-center justify-center text-[10px] text-[var(--text-muted)]"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[var(--text-primary)] line-clamp-1">{b.title}</p>
                        <p className="text-xs text-[var(--text-secondary)] italic line-clamp-1">{b.author}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleBookmark(b.id)}
                        className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                        aria-label={`Remove ${b.title} from saved list`}
                      >
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 4. Author index */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[24px] p-6 shadow-sm">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)] mb-4">Author Index</h3>
              <div className="space-y-3">
                {['Mary Shelley', 'J.R.R. Tolkien', 'George Orwell', 'Leigh Bardugo', 'Madeline Miller', 'Haruki Murakami'].map((name, i) => {
                  const count = books.filter((b) => b.author === name).length;
                  return (
                    <div key={name} className="flex items-center justify-between gap-3 border-b border-[var(--bg-recessed)] pb-2 last:border-0 last:pb-0">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full border border-[var(--bg-recessed)] bg-[var(--bg-elevated)] flex items-center justify-center shrink-0">
                          <span className="text-[10px] font-bold text-[var(--text-secondary)]">{name.charAt(0)}</span>
                        </div>
                        <span className="text-sm font-medium text-[var(--text-primary)] line-clamp-1">{name}</span>
                      </div>
                      <span className="text-xs font-mono text-[var(--text-secondary)]">{count} book{(count !== 1 ? 's' : '')}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
