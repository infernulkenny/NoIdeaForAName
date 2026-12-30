import React, { useCallback, useMemo, useState } from 'react';
import {
  Star, Users, BookOpen, ChevronRight, Play, User as UserIcon, Crown,
  Search, Plus, X,
} from 'lucide-react';
import { Book, UserAccount } from '../types';
import { BookCard } from './BookCard';

// Unsplash monochrome/grayscale mountain ridge photography
const MOUNTAIN_IMAGES = {
  sciFi: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1200&auto=format&fit=crop',
  fantasy: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=1200&auto=format&fit=crop',
  featured: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1200&auto=format&fit=crop',
  collection: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=1600&auto=format&fit=crop',
  soundscape: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1200&auto=format&fit=crop',
};

interface BentoImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackClass?: string;
}

const BentoImage: React.FC<BentoImageProps> = ({ src, alt, className = '', fallbackClass = '' }) => {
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

interface DarkBentoGridProps {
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

export const DarkBentoGrid: React.FC<DarkBentoGridProps> = ({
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
  const [activeGenre, setActiveGenre] = useState<string | null>(null);
  const [activeAuthor, setActiveAuthor] = useState<string | null>(null);
  const [bookmarked, setBookmarked] = useState<string[]>([]);
  const [soundscapePlaying, setSoundscapePlaying] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerActive, setTimerActive] = useState(false);

  const featuredBook = books[0];
  const sciFiBook = books.find((b) => b.category === 'Sci-Fi Dystopia');
  const fantasyBook = books.find((b) => b.category === 'Dark Fantasy');
  const mysteryBook = books.find((b) => b.category === 'Classic Mystery');

  // Unique authors from catalog
  const authorList = useMemo(() => {
    const seen = new Set<string>();
    const result: { name: string; count: number; avatar: string }[] = [];
    const avatars = ['raven', 'gargoyle', 'phantom', 'alchemist', 'vampire', 'dragon'];
    let ai = 0;
    books.forEach((b) => {
      if (seen.has(b.author)) return;
      seen.add(b.author);
      result.push({ name: b.author, count: books.filter((x) => x.author === b.author).length, avatar: avatars[ai % avatars.length] });
      ai += 1;
    });
    return result.slice(0, 6);
  }, [books]);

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
    const matchesGenre = !activeGenre || b.category === activeGenre;
    const matchesAuthor = !activeAuthor || b.author === activeAuthor;
    const matchesFavorites = !showFavoritesOnly || favorites.includes(b.id);
    return matchesSearch && matchesCategory && matchesGenre && matchesAuthor && matchesFavorites;
  });

  // Timer effect
  React.useEffect(() => {
    let interval: number | null = null;
    if (timerActive && timerSeconds > 0) {
      interval = window.setInterval(() => {
        setTimerSeconds((s) => (s <= 1 ? 0 : s - 1));
      }, 1000);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [timerActive, timerSeconds]);

  const mm = Math.floor(timerSeconds / 60);
  const ss = timerSeconds % 60;
  const timerDisplay = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;

  const handleGenreToggle = useCallback((cat: string) => {
    setActiveGenre((prev) => (prev === cat ? null : cat));
    if (onScrollToCatalog) onScrollToCatalog();
  }, [onScrollToCatalog]);

  const handleAuthorFilter = useCallback((name: string) => {
    setActiveAuthor((prev) => (prev === name ? null : name));
    if (onScrollToCatalog) onScrollToCatalog();
  }, [onScrollToCatalog]);

  const handleToggleBookmark = useCallback((id: string) => {
    setBookmarked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const handleBookRead = useCallback((book: Book) => {
    onReadPdf(book);
  }, [onReadPdf]);

  const handleClearAll = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('All Categories');
    setActiveGenre(null);
    setActiveAuthor(null);
    setShowFavoritesOnly(false);
  }, [setSearchQuery, setSelectedCategory, setShowFavoritesOnly]);

  const handleToggleTimer = useCallback(() => {
    setTimerActive((prev) => !prev);
  }, []);

  const handleResetTimer = useCallback(() => {
    setTimerActive(false);
    setTimerSeconds(25 * 60);
  }, []);

  const handleSoundscapeToggle = useCallback(() => {
    setSoundscapePlaying((prev) => !prev);
  }, []);

  const issueBook = (book: Book) => {
    onIssue(book);
  };

  return (
    <section className="w-full min-w-0 bento-canvas text-[var(--text-primary)]">
      {/* Dark-Mode Bento Grid (>=1024px) */}
      <div className="max-w-[1440px] mx-auto px-6 py-12">
        <div className="grid grid-cols-12 gap-4">
          {/* ===== LEFT COLUMN (col-span-3) ===== */}
          <div className="col-span-3 flex flex-col gap-4 min-w-0">
            {/* 1. Featured Book Showcase (Warm Amber Glow) */}
            <div
              className="relative overflow-hidden aspect-[2/3] group cursor-pointer"
              onClick={() => { if (featuredBook) onReadPdf(featuredBook); }}
            >
              <div className="absolute inset-0 z-0">
                <BentoImage
                  src={featuredBook?.image || MOUNTAIN_IMAGES.featured}
                  alt={featuredBook?.title || 'Featured book cover'}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  fallbackClass="bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] text-sm"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-canvas)]/70 via-transparent to-transparent" />
              </div>
              <div className="absolute inset-0 z-10 p-6 flex flex-col justify-between h-full">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-medium text-[var(--accent-secondary-strong)] mb-4">
                    RECOMMENDATION
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-tight mb-2 line-clamp-2">
                    {featuredBook?.title || 'Featured Book'}
                  </h3>
                  <p className="text-[var(--text-secondary)] text-sm leading-relaxed line-clamp-2 mb-4 flex-1">
                    {featuredBook?.description || 'A timeless masterpiece waiting to be discovered in the Athenaeum.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); if (featuredBook) onReadPdf(featuredBook); }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--accent-primary)] text-xs font-bold text-[var(--on-accent)] hover:bg-[var(--accent-hover)] transition-colors"
                >
                  Read Now <Play className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 2. Genre Filter Tile — Science Fiction (Monochrome Mountain Backdrop) */}
            <div
              className="relative overflow-hidden aspect-[2/3] group flex flex-col"
              onClick={() => handleGenreToggle('Sci-Fi Dystopia')}
            >
              <div className="absolute inset-0 z-0">
                <BentoImage
                  src={sciFiBook?.image || MOUNTAIN_IMAGES.sciFi}
                  alt={sciFiBook?.title || 'Science Fiction mountain backdrop'}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                  fallbackClass="bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] text-sm"
                />
                <div className="absolute inset-0 bg-[var(--bg-surface)]/78" />
              </div>
              <div className="absolute inset-0 z-10 flex flex-col justify-end p-6">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-medium text-[var(--text-primary)] mb-4">
                  GENRE
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-tight mb-1 line-clamp-1">
                  Science Fiction
                </h3>
                <p className="text-[var(--text-secondary)] text-sm line-clamp-2 mb-6">
                  Explore the frontiers of tomorrow with the greatest speculative fiction ever written.
                </p>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleGenreToggle('Sci-Fi Dystopia'); }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    activeGenre === 'Sci-Fi Dystopia'
                      ? 'bg-[var(--accent-primary)] border border-[var(--border-hairline)] text-[var(--on-accent)] shadow-[var(--shadow-raised)]'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:border-[var(--control-border)]'
                  }`}
                >
                  {activeGenre === 'Sci-Fi Dystopia' ? <X className="w-3 h-3" aria-hidden="true" /> : <Plus className="w-3 h-3" aria-hidden="true" />}
                  {activeGenre === 'Sci-Fi Dystopia' ? 'Active' : '+ Add'}
                </button>
              </div>
            </div>

            {/* 3. Continue Reading & Streak Utility Bento */}
            <div className="relative overflow-hidden aspect-[2/3] bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[var(--bento-card-radius)] group flex flex-col">
              <div className="absolute inset-0 z-0 opacity-20">
                <BentoImage
                  src={MOUNTAIN_IMAGES.soundscape}
                  alt="Reading streak mountain backdrop"
                  className="w-full h-full object-cover grayscale"
                  fallbackClass="bg-[var(--bg-surface)]"
                />
                <div className="absolute inset-0 bg-[var(--bg-canvas)]/40" />
              </div>
              <div className="relative z-10 p-5 h-full flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                    <span className="font-display text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider">Continue Reading</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[10px] font-bold text-[var(--accent-secondary-strong)]">
                    {user?.readingStreak || 0} Day Streak
                  </span>
                </div>
                {user ? (
                  <>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="relative w-12 h-12 shrink-0">
                        {featuredBook && (
                          <BentoImage
                            src={featuredBook.image}
                            alt={featuredBook.title}
                            className="w-full h-full object-cover rounded-lg border border-white/10"
                            fallbackClass="bg-[var(--bg-recessed)] rounded-lg flex items-center justify-center text-[var(--text-muted)] text-[10px]"
                          />
                        )}
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-[var(--state-success)] border-2 border-[var(--bg-canvas)]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-[var(--text-primary)] line-clamp-1">
                          {featuredBook?.title || 'No active book'}
                        </p>
                        <p className="text-[var(--text-meta-size)] text-[var(--text-secondary)] italic">
                          by {featuredBook?.author || '—'}
                        </p>
                      </div>
                    </div>
                    <div className="w-full bg-[var(--bg-recessed)] rounded-full h-1.5 overflow-hidden mb-2">
                      <div className="h-full bg-[var(--accent-primary)] rounded-full" style={{ width: '64%' }} />
                    </div>
                    <div className="flex justify-between text-[var(--text-meta-size)] text-[var(--text-secondary)] mb-4">
                      <span>182 / 284 pages</span>
                      <span>64%</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); if (featuredBook) onReadPdf(featuredBook); }}
                      className="w-full py-2 rounded-full bg-[var(--accent-primary)] text-xs font-bold text-[var(--on-accent)] hover:bg-[var(--accent-hover)] transition-colors"
                    >
                      Resume
                    </button>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <p className="text-[var(--text-secondary)] text-sm mb-3">No book in progress yet.</p>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); if (featuredBook) onReadPdf(featuredBook); }}
                      className="px-4 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
                    >
                      Start Reading
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 4. Reader Highlight Quote Card (Royal Indigo Glow) */}
            <div className="relative overflow-hidden aspect-[2/3] flex flex-col">
              <div className="absolute inset-0 z-0 opacity-30">
                <div className="absolute inset-0" style={{
                  background: 'radial-gradient(circle at 50% 0%, var(--accent-primary-soft), transparent 80%)',
                }} aria-hidden="true" />
              </div>
              <div className="relative z-10 p-6 h-full flex flex-col items-center text-center">
                <p className="font-display italic text-lg sm:text-xl text-[var(--text-primary)] leading-relaxed mb-6 line-clamp-4">
                  "A book is a dream that you hold in your hands."
                </p>
                <div className="w-8 h-[1px] bg-[var(--accent-secondary)] mx-auto mb-4" />
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
                  onClick={() => { if (featuredBook) onReadPdf(featuredBook); }}
                >
                  Read Source Book <ChevronRight className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* ===== CENTER SHOWCASE (col-span-6, grid-cols-2) ===== */}
          <div className="col-span-6 grid grid-cols-2 gap-4 min-w-0">
            {/* 1. Wide Editorial Collection Banner (col-span-2) */}
            <div
              className="col-span-2 relative overflow-hidden aspect-[16/9] group flex items-end cursor-pointer"
              onClick={() => {
                setSelectedCategory('Classic Mystery');
                if (onScrollToCatalog) onScrollToCatalog();
              }}
            >
              <div className="absolute inset-0 z-0">
                <BentoImage
                  src={MOUNTAIN_IMAGES.collection}
                  alt="Crime and mystery mountain mist collection banner"
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                  fallbackClass="bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] text-sm"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-canvas)]/55 via-transparent to-transparent" />
              </div>
              <div className="absolute inset-0 z-10 p-6 w-full">
                <div className="flex items-center gap-2 mb-3">
                  <Play className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">Best of crime and mystery</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] leading-tight mb-4 line-clamp-2">
                  Best of crime and mystery books
                </h3>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-bold hover:bg-[var(--bg-elevated)] transition-colors"
                  onClick={(e) => { e.stopPropagation(); setSelectedCategory('Classic Mystery'); if (onScrollToCatalog) onScrollToCatalog(); }}
                >
                  Explore Books <ChevronRight className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
              {/* 3 fanned book covers bleeding off bottom-right */}
              <div className="absolute bottom-0 right-0 z-10 flex gap-[-8px]">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="w-20 h-28 rounded-lg border border-[var(--border-hairline)] shadow-lg overflow-hidden">
                    <BentoImage
                      src={mysteryBook?.image || 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg'}
                      alt=""
                      className="w-full h-full object-cover"
                      fallbackClass="bg-[var(--bg-recessed)]"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Genre Filter Tile — Fantasy */}
            <div
              className="relative overflow-hidden aspect-[2/3] group flex flex-col cursor-pointer"
              onClick={() => handleGenreToggle('Dark Fantasy')}
            >
              <div className="absolute inset-0 z-0">
                <BentoImage
                  src={fantasyBook?.image || MOUNTAIN_IMAGES.fantasy}
                  alt={fantasyBook?.title || 'Fantasy mountain backdrop'}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                  fallbackClass="bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] text-sm"
                />
                <div className="absolute inset-0 bg-[var(--bg-surface)]/78" />
              </div>
              <div className="absolute inset-0 z-10 flex flex-col justify-end p-6">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-medium text-[var(--text-primary)] mb-4">
                  GENRE
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-tight mb-1 line-clamp-1">
                  Fantasy
                </h3>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleGenreToggle('Dark Fantasy'); }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    activeGenre === 'Dark Fantasy'
                      ? 'bg-[var(--accent-primary)] border border-[var(--border-hairline)] text-[var(--on-accent)] shadow-[var(--shadow-raised)]'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:border-[var(--control-border)]'
                  }`}
                >
                  {activeGenre === 'Dark Fantasy' ? <X className="w-3 h-3" aria-hidden="true" /> : <Plus className="w-3 h-3" aria-hidden="true" />}
                  {activeGenre === 'Dark Fantasy' ? 'Active' : '+ Add'}
                </button>
              </div>
            </div>

            {/* 3. Tall Full-Bleed Feature Book Card (row-span-2) */}
            <div
              className="row-span-2 relative overflow-hidden aspect-[2/3] group cursor-pointer"
              onClick={() => { if (mysteryBook) onReadPdf(mysteryBook); }}
            >
              <div className="absolute inset-0 z-0">
                <BentoImage
                  src={mysteryBook?.image || MOUNTAIN_IMAGES.collection}
                  alt={mysteryBook?.title || 'Full-bleed feature book cover'}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  fallbackClass="bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] text-sm"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-canvas)]/70 via-transparent to-transparent" />
              </div>
              <div className="absolute inset-0 z-10 flex flex-col justify-end p-6">
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] leading-tight mb-1 line-clamp-2">
                  {mysteryBook?.title || 'Featured Masterpiece'}
                </h3>
                <p className="text-[var(--text-secondary)] text-sm font-medium">
                  {mysteryBook?.author || 'The Athenaeum'}
                </p>
                <p className="mt-2 text-[var(--text-secondary)] text-sm leading-relaxed line-clamp-3">
                  An essential work that defined its genre, now available in your digital library.
                </p>
              </div>
            </div>

            {/* 4. Tall Book Showcase Card */}
            <div className="relative overflow-hidden aspect-[2/3] group flex flex-col cursor-pointer" onClick={() => { if (featuredBook) onReadPdf(featuredBook); }}>
              <div className="absolute inset-0 z-0 opacity-30">
                <div className="absolute inset-0" style={{
                  background: 'radial-gradient(circle at 50% 0%, var(--accent-primary-soft), transparent 75%)',
                }} aria-hidden="true" />
              </div>
              <div className="relative z-10 p-6 h-full flex flex-col">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-medium text-[var(--accent-secondary-strong)] mb-4">
                  RECOMMENDATION
                </span>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] leading-tight mb-2 line-clamp-2 flex-1">
                  {featuredBook?.title || 'Curated Book Showcase'}
                </h3>
                <p className="text-[var(--text-secondary)] text-sm leading-relaxed line-clamp-2 mb-4">
                  Hand-selected for discerning readers who appreciate literary craftsmanship.
                </p>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setBookmarked((prev) => (prev.includes(featuredBook?.id || '') ? prev.filter((x) => x !== featuredBook?.id) : [...prev, featuredBook?.id || ''])); }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                    bookmarked.includes(featuredBook?.id || '')
                      ? 'bg-[var(--accent-primary)] text-[var(--on-accent)] border border-[var(--border-hairline)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {bookmarked.includes(featuredBook?.id || '') ? <X className="w-3 h-3" aria-hidden="true" /> : <Plus className="w-3 h-3" aria-hidden="true" />}
                  {bookmarked.includes(featuredBook?.id || '') ? 'Bookmarked' : 'Bookmark'}
                </button>
              </div>
            </div>

            {/* 5. Author Spotlight Card */}
            <div className="relative overflow-hidden aspect-[2/3] group cursor-pointer" onClick={() => {
              const first = authorList[0];
              if (first) { setActiveAuthor(first.name); if (onScrollToCatalog) onScrollToCatalog(); }
            }}>
              <div className="absolute inset-0 z-0">
                <BentoImage
                  src={MOUNTAIN_IMAGES.fantasy}
                  alt="Author spotlight mountain backdrop"
                  className="w-full h-full object-cover grayscale"
                  fallbackClass="bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] text-sm"
                />
                <div className="absolute inset-0 bg-[var(--bg-canvas)]/55" />
              </div>
              <div className="absolute inset-0 z-10 flex flex-col justify-end p-6">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-tight mb-1 line-clamp-1">
                  Author Spotlight
                </h3>
                <p className="text-[var(--text-secondary)] text-sm font-medium">{authorList[0]?.name || 'Featured Author'}</p>
                <p className="text-[var(--text-secondary)] text-sm line-clamp-2 mt-1">
                  {authorList[0]?.count} books in the catalog
                </p>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); const first = authorList[0]; if (first) { setActiveAuthor(first.name); if (onScrollToCatalog) onScrollToCatalog(); } }}
                  className="absolute bottom-6 right-6 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-bold hover:bg-[var(--bg-elevated)] transition-colors"
                >
                  <Plus className="w-3 h-3" aria-hidden="true" />
                  Follow
                </button>
              </div>
            </div>

            {/* 6. Ambient Reading Soundscape & Focus Timer Bento (col-span-2) */}
            <div className="col-span-2 relative overflow-hidden aspect-[2/3] bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[var(--bento-card-radius)] group flex flex-col">
              <div className="absolute inset-0 z-0 opacity-20">
                <BentoImage
                  src={MOUNTAIN_IMAGES.soundscape}
                  alt="Soundscape mountain backdrop"
                  className="w-full h-full object-cover grayscale"
                  fallbackClass="bg-[var(--bg-surface)]"
                />
                <div className="absolute inset-0 bg-[var(--bg-canvas)]/40" />
              </div>
              <div className="relative z-10 p-5 h-full flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <HeadphonesIcon className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                    <span className="font-display text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider">Soundscape & Timer</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSoundscapeToggle}
                    className={`p-1.5 rounded-full transition-colors ${soundscapePlaying ? 'bg-[var(--state-success)]/20 text-[var(--state-success)] border border-[var(--state-success)]/30' : 'bg-[var(--bg-recessed)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'}`}
                    aria-pressed={soundscapePlaying}
                    aria-label={soundscapePlaying ? 'Pause soundscape' : 'Play soundscape'}
                  >
                    {soundscapePlaying ? (
                      <PauseIcon className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <PlayIcon className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <div className="flex gap-2 mb-4">
                  {[
                    { label: 'Rain on Peaks', key: 'rain' },
                    { label: 'Fireplace', key: 'fire' },
                    { label: 'Night Library', key: 'library' },
                  ].map((preset) => (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => setSoundscapePlaying((prev) => !prev)}
                      className="px-2.5 py-1 rounded bg-[var(--bg-recessed)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display text-sm font-bold text-[var(--text-primary)]">Reading Timer</span>
                  <span className="font-mono text-lg font-bold text-[var(--text-primary)]">{timerDisplay}</span>
                </div>
                <div className="w-full bg-[var(--bg-recessed)] rounded-full h-1.5 overflow-hidden mb-3">
                  <div className="h-full bg-[var(--accent-primary)] rounded-full" style={{ width: `${((25 * 60 - timerSeconds) / (25 * 60)) * 100}%` }} />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleToggleTimer}
                    className="flex-1 py-2 rounded-full bg-[var(--accent-primary)] text-xs font-bold text-[var(--on-accent)] hover:bg-[var(--accent-hover)] transition-colors"
                  >
                    {timerActive ? 'Pause' : 'Start'}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetTimer}
                    className="px-3 py-2 rounded-full bg-[var(--bg-recessed)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ===== RIGHT SIDEBAR (col-span-3) ===== */}
          <div className="col-span-3 flex flex-col gap-4 min-w-0">
            {/* 1. Browse Authors Utility Card */}
            <div className="relative overflow-hidden p-6 flex flex-col gap-4 min-h-[320px]">
              <div className="absolute inset-0 z-0 opacity-20">
                <BentoImage
                  src={MOUNTAIN_IMAGES.fantasy}
                  alt="Author directory mountain backdrop"
                  className="w-full h-full object-cover grayscale"
                  fallbackClass="bg-[var(--bg-surface)]"
                />
                <div className="absolute inset-0 bg-[var(--bg-canvas)]/40" />
              </div>
              <div className="relative z-10 flex flex-col gap-4">
                <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] leading-tight">Browse Authors</h3>
                <div className="flex gap-3">
                  {authorList.slice(0, 3).map((author) => (
                    <div key={author.name} className="relative group cursor-pointer" onClick={() => handleAuthorFilter(author.name)}>
                      <div className="w-10 h-10 rounded-full border border-[var(--border-hairline)]/15 bg-[var(--bg-surface)] flex items-center justify-center shrink-0 relative z-10 mx-auto">
                        <span className="text-[10px] font-bold text-[var(--text-secondary)]">{author.avatar.charAt(0).toUpperCase()}</span>
                      </div>
                      <p className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[var(--text-meta-size)] text-[var(--text-secondary)] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                        {author.name}
                      </p>
                      <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs font-medium text-[var(--text-primary)] opacity-0 group-hover:opacity-100 transition-opacity">
                        {author.count} books
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className="w-full px-4 py-2.5 rounded-full bg-[var(--accent-primary)] text-xs font-bold text-[var(--on-accent)] uppercase tracking-wider hover:bg-[var(--accent-hover)] transition-colors"
                  onClick={() => {
                    const first = authorList[0];
                    if (first) { setActiveAuthor(first.name); if (onScrollToCatalog) onScrollToCatalog(); }
                  }}
                >
                  Explore All Authors
                </button>
              </div>
            </div>

            {/* 2. Live Search & Filter Tag Cloud Card */}
            <div className="relative overflow-hidden p-6 flex flex-col gap-4 min-h-[320px]">
              <div className="absolute inset-0 z-0 opacity-20">
                <BentoImage
                  src={MOUNTAIN_IMAGES.soundscape}
                  alt="Search tag cloud mountain backdrop"
                  className="w-full h-full object-cover grayscale"
                  fallbackClass="bg-[var(--bg-surface)]"
                />
                <div className="absolute inset-0 bg-[var(--bg-canvas)]/40" />
              </div>
              <div className="relative z-10 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] leading-tight">Live Search</h3>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-[var(--text-meta-size)] font-medium text-[var(--accent-primary)] hover:text-[var(--accent-hover)] transition-colors"
                  >
                    Clear all
                  </button>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search books, authors…"
                    aria-label="Search catalog"
                    className="w-full pl-9 pr-4 py-2.5 rounded-full bg-[var(--bg-recessed)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder-[var(--text-secondary)] text-sm focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {categories.slice(0, 6).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => { setSelectedCategory(cat); if (onScrollToCatalog) onScrollToCatalog(); }}
                      className={`flex-shrink-0 px-3 py-1.5 rounded-full text-[var(--text-meta-size)] font-medium whitespace-nowrap transition-colors ${
                        selectedCategory === cat || activeGenre === cat
                          ? 'bg-[var(--accent-primary)] border border-[var(--border-hairline)] text-[var(--on-accent)] shadow-[var(--shadow-raised)]'
                          : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:border-[var(--control-border)]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Reading List / Bookmark Queue Bento */}
            <div className="relative overflow-hidden p-6 flex flex-col gap-4 min-h-[320px]">
              <div className="absolute inset-0 z-0 opacity-20">
                <BentoImage
                  src={MOUNTAIN_IMAGES.featured}
                  alt="Bookmark queue mountain backdrop"
                  className="w-full h-full object-cover grayscale"
                  fallbackClass="bg-[var(--bg-surface)]"
                />
                <div className="absolute inset-0 bg-[var(--bg-canvas)]/40" />
              </div>
              <div className="relative z-10 flex flex-col gap-3">
                <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] leading-tight">Bookmark Queue</h3>
                {bookmarked.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <p className="text-[var(--text-secondary)] text-sm italic">No bookmarks yet. Save a book to start your queue.</p>
                  </div>
                ) : (
                  <div className="flex-1 space-y-2 overflow-y-auto max-h-[200px]">
                    {books.filter((b) => bookmarked.includes(b.id)).map((b) => (
                      <div key={b.id} className="flex items-center gap-3 p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] group">
                        <div className="relative w-8 h-8 shrink-0 rounded overflow-hidden border border-[var(--border-hairline)]/10">
                          <BentoImage
                            src={b.image}
                            alt={b.title}
                            className="w-full h-full object-cover"
                            fallbackClass="bg-[var(--bg-recessed)] flex items-center justify-center text-[var(--text-muted)] text-[10px]"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-[var(--text-primary)] line-clamp-1">{b.title}</p>
                          <p className="text-[var(--text-meta-size)] text-[var(--text-secondary)] italic line-clamp-1">{b.author}</p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleToggleBookmark(b.id); }}
                          className="p-1 text-[var(--text-secondary)] hover:text-[var(--accent-secondary-strong)] transition-colors"
                          aria-label={`Remove ${b.title} from bookmarks`}
                        >
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="border-t border-[var(--border-hairline)] pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      const first = bookmarked.length > 0 ? books.find((b) => bookmarked.includes(b.id)) : null;
                      if (first) onReadPdf(first);
                    }}
                    className="w-full py-2 rounded-full bg-[var(--accent-primary)] text-xs font-bold text-[var(--on-accent)] hover:bg-[var(--accent-hover)] transition-colors"
                    disabled={bookmarked.length === 0}
                  >
                    Read Saved Book
                  </button>
                </div>
              </div>
            </div>

            {/* 4. Quick Menu Navigation Card (Every Row Wired) */}
            <div className="relative overflow-hidden p-6 flex flex-col gap-3 min-h-[320px]">
              <div className="absolute inset-0 z-0 opacity-20">
                <BentoImage
                  src={MOUNTAIN_IMAGES.fantasy}
                  alt="Quick menu mountain backdrop"
                  className="w-full h-full object-cover grayscale"
                  fallbackClass="bg-[var(--bg-surface)]"
                />
                <div className="absolute inset-0 bg-[var(--bg-canvas)]/40" />
              </div>
              <div className="relative z-10 flex flex-col gap-2">
                <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] leading-tight">Quick Menu</h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Books Collections', color: 'var(--accent-secondary-strong)', icon: BookOpen, onClick: () => { if (onScrollToCatalog) onScrollToCatalog(); } },
                    { label: 'Browse Authors', color: 'var(--accent-primary)', icon: Users, onClick: () => { const first = authorList[0]; if (first) { setActiveAuthor(first.name); if (onScrollToCatalog) onScrollToCatalog(); } } },
                    { label: 'Saved & Offline Shelf', color: 'var(--accent-primary)', icon: Crown, onClick: () => { setShowFavoritesOnly(true); if (onScrollToCatalog) onScrollToCatalog(); } },
                    { label: 'Your Dashboard & Social', color: 'var(--state-success)', icon: UserIcon, onClick: () => {} },
                  ].map((item, idx) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={(e) => { e.stopPropagation(); item.onClick(); }}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors group"
                    >
                      <span className="flex items-center gap-2">
                        <div className={`w-5 h-5 rounded-lg bg-[${item.color}]/20 flex items-center justify-center shrink-0`}>
                          <item.icon className={`w-2.5 h-2.5 text-[${item.color}]`} aria-hidden="true" />
                        </div>
                        <span className="line-clamp-1">{item.label}</span>
                      </span>
                      <ChevronRight className="w-3 h-3 text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)] transition-colors" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===== Full Searchable Catalog Shelf Below Bento ===== */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)] leading-tight">Catalog</h2>
              <p className="text-[var(--text-meta-size)] text-[var(--text-secondary)]">
                {filteredBooks.length} book{(filteredBooks.length !== 1 ? 's' : '')} available
                {(searchQuery || selectedCategory !== 'All Categories' || activeGenre || activeAuthor || showFavoritesOnly) && (
                  <span className="ml-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[10px] font-bold text-[var(--accent-secondary-strong)]">
                    Filtering…
                  </span>
                )}
              </p>
            </div>
            {(!searchQuery && selectedCategory === 'All Categories' && !activeGenre && !activeAuthor && !showFavoritesOnly) ? null : (
              <button
                type="button"
                onClick={handleClearAll}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--accent-primary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--accent-hover)] transition-colors"
              >
                <X className="w-3 h-3" aria-hidden="true" />
                Reset Filters
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filteredBooks.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
                <p className="text-[var(--text-secondary)] text-sm">No books match your current filters.</p>
                <button type="button" onClick={handleClearAll} className="mt-4 btn btn-secondary whitespace-nowrap">
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredBooks.map((book) => (
                <div key={book.id} className="min-w-0">
                  <BookCard
                    book={book}
                    issuedBook={issuedBooks.find((i) => i.title === book.title)}
                    user={user}
                    isFavorite={favorites.includes(book.id)}
                    isUnlocked={Boolean(user?.unlockedBookIds?.includes(book.id))}
                    onToggleFavorite={onToggleFavorite}
                    onIssue={issueBook}
                    onReturn={onReturn}
                    onReadPdf={onReadPdf}
                    onOpenOracle={onOpenOracle}
                    onUnlockWithCoins={onUnlockWithCoins}
                    onBuyWithRealMoney={onBuyWithRealMoney}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

// Local icon components to avoid unused import errors
const HeadphonesIcon = (props: { className?: string }) => <svg className={props.className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 18v-6a6 6 0 0112 0v6m0 0H6m0 0V9.6A6 6 0 0112 3.6c3.113 0 5.8 2.437 5.8 5.4V18h-9z" /></svg>;
const PlayIcon = (props: { className?: string }) => <svg className={props.className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.12-2.4A1 1 0 0010 9.87v4.263c0 .556.416 1.028.908 1.104l3.12 2.4a1 1 0 001.364-.056c.32-.267.492-.708.43-1.18V11.168z" /></svg>;
const PauseIcon = (props: { className?: string }) => <svg className={props.className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 9v6m4-6v6m4-6v6m4-6v6" /></svg>;
