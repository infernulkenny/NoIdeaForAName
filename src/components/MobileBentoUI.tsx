import React, { useCallback, useState } from 'react';
import {
  Search, Play, Star, User as UserIcon, BookOpen, ChevronRight,
  Home as HomeIcon, Library as LibraryIcon, Sliders,
  Headphones, Bookmark, X,
} from 'lucide-react';
import { Book, UserAccount } from '../types';
import { BookCard } from './BookCard';

const MOBILE_FILTERS = ['All', 'Fiction', 'Mystery', 'Fantasy', 'Sci-Fi'];

const FILTER_CATEGORY_MAP: Record<string, string> = {
  All: 'All Categories',
  Fiction: 'Dark Fantasy',
  Mystery: 'Classic Mystery',
  Fantasy: 'Dark Fantasy',
  'Sci-Fi': 'Sci-Fi Dystopia',
};

interface MobileBentoUIProps {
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
  mode: 'light' | 'dark';
  toggleMode: () => void;
  onOpenProfile?: () => void;
  onOpenFriends?: () => void;
  onOpenOverseer?: () => void;
  onOpenAuth?: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const MobileImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackClass?: string;
}> = ({ src, alt, className = '', fallbackClass = '' }) => {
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

export const MobileBentoUI: React.FC<MobileBentoUIProps> = ({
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
  mode,
  toggleMode,
  onOpenProfile,
  onOpenFriends,
  onOpenOverseer,
  onOpenAuth,
  activeTab,
  setActiveTab,
}) => {
  const featuredBook = books[0];
  const [bookmarked, setBookmarked] = useState<string[]>([]);
  const [soundscapePlaying, setSoundscapePlaying] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerActive, setTimerActive] = useState(false);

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

  const mm = Math.floor(timerSeconds / 60);
  const ss = timerSeconds % 60;
  const timerDisplay = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;

  React.useEffect(() => {
    let interval: number | null = null;
    if (timerActive && timerSeconds > 0) {
      interval = window.setInterval(() => {
        setTimerSeconds((s) => (s <= 1 ? 0 : s - 1));
      }, 1000);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [timerActive, timerSeconds]);

  const handleFilterPill = useCallback((label: string) => {
    setSelectedCategory(FILTER_CATEGORY_MAP[label] || 'All Categories');
  }, [setSelectedCategory]);

  const handleToggleBookmark = (id: string) => {
    setBookmarked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBookRead = (book: Book) => {
    onReadPdf(book);
  };

  const NAV_TABS = [
    { id: 'home', label: 'Home', icon: HomeIcon },
    { id: 'library', label: 'Library', icon: LibraryIcon },
    { id: 'saved', label: 'Saved', icon: Bookmark },
    { id: 'profile', label: 'Profile', icon: UserIcon },
  ];

  return (
    <section className="w-full min-w-0 flex flex-col bento-canvas text-[var(--text-primary)]">
      {/* Mobile Top Header */}
      <header className="px-4 py-3 border-b border-[var(--border-hairline)] sticky top-0 z-[50] bg-[var(--bg-header)]/90 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <p className="text-xs text-[var(--text-secondary)] leading-none">Hello, Reader</p>
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2 mt-0.5"
            >
              <span className="text-sm sm:text-base font-bold truncate max-w-[120px] text-[var(--text-primary)]">
                Discover
              </span>
              <ChevronRight className="w-3 h-3 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
            </button>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onOpenOverseer && (
              <button
                type="button"
                onClick={onOpenOverseer}
                className="p-2 rounded-full shrink-0 surface shadow-[var(--shadow-raised)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                aria-label="Overseer / AI Tutor"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            {user && onOpenProfile ? (
              <button
                type="button"
                onClick={onOpenProfile}
                className="p-2 rounded-full bg-[var(--accent-primary)] text-[var(--on-accent)] shrink-0"
                aria-label="View profile"
              >
                <span className="text-[10px] font-bold">{user.username.charAt(0).toUpperCase()}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="p-2 rounded-full shrink-0 surface shadow-[var(--shadow-raised)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                aria-label="Enter Vault"
              >
                <UserIcon className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Search + Filter Pill Strip */}
      <div className="px-4 py-4">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search books, authors…"
            aria-label="Search books"
            className="w-full pl-9 pr-10 py-3 rounded-full text-sm focus:outline-none transition-colors input"
          />
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full shrink-0 surface shadow-[var(--shadow-raised)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            aria-label="Filters"
          >
            <Sliders className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs font-medium uppercase tracking-wider mb-3 text-[var(--text-secondary)]">
          Categories
        </p>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {MOBILE_FILTERS.map((filter) => {
            const cat = FILTER_CATEGORY_MAP[filter];
            const isActive = selectedCategory === 'All Categories' ? filter === 'All' : selectedCategory === cat;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => handleFilterPill(filter)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-primary)] text-[var(--on-accent)] shadow-[var(--shadow-raised)]'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Bento Grid */}
      <div className="px-4 pb-24 flex-1">
        <div className="grid grid-cols-2 gap-3">
          {/* 1. Trending Now Hero Bento Card (col-span-2) */}
          <div className="col-span-2 rounded-[var(--radius-md)] p-3.5 overflow-hidden flex flex-col md:flex-row gap-3 group cursor-pointer surface shadow-[var(--shadow-raised)]" onClick={() => { if (featuredBook) handleBookRead(featuredBook); }}>
            <div className="relative aspect-[2/3] w-24 md:w-32 shrink-0 rounded-[var(--radius-sm)] overflow-hidden border border-[var(--border-hairline)]">
              {featuredBook && (
                <MobileImage
                  src={featuredBook.image}
                  alt={featuredBook.title}
                  className="w-full h-full object-cover"
                  fallbackClass="bg-[var(--bg-elevated)] flex items-center justify-center text-[10px] text-[var(--text-muted)]"
                />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-sm leading-tight line-clamp-2 mb-1 text-[var(--text-primary)]">
                {featuredBook?.title || 'Trending Now'}
              </h3>
              <p className="text-[var(--text-meta-size)] italic line-clamp-1 mb-3 text-[var(--text-secondary)]">
                by {featuredBook?.author || 'The Athenaeum'}
              </p>
              <div className="flex items-center gap-1.5 mb-3">
                <Star className="w-3 h-3 text-[var(--accent-secondary-strong)]" aria-hidden="true" />
                <span className="text-xs font-bold text-[var(--accent-secondary-strong)]">
                  {featuredBook?.rating?.toFixed(1) || '4.8'}
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); if (featuredBook) handleBookRead(featuredBook); }}
                className="w-full py-2 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] text-xs font-bold text-[var(--on-accent)] text-center hover:bg-[var(--accent-hover)] transition-colors"
              >
                Read Now
              </button>
            </div>
          </div>

          {/* 2a. Left Mini Bento - Staff Pick / Quick Bookmark */}
          <div className="rounded-[var(--radius-md)] p-3 overflow-hidden flex flex-col group cursor-pointer surface shadow-[var(--shadow-raised)]" onClick={() => {
            const fantasy = books.find((b) => b.category === 'Dark Fantasy');
            if (fantasy) setSelectedCategory('Dark Fantasy');
          }}>
            <div className="relative aspect-[1/1] w-full rounded-[var(--radius-sm)] overflow-hidden mb-2.5">
              {featuredBook && (
                <MobileImage
                  src={featuredBook.image}
                  alt={featuredBook.title}
                  className="w-full h-full object-cover"
                  fallbackClass="bg-[var(--bg-elevated)] flex items-center justify-center text-[10px] text-[var(--text-muted)]"
                />
              )}
              <span className="absolute top-2 right-2 px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[10px] font-bold text-[var(--text-primary)]">
                STAFF PICK
              </span>
            </div>
            <h3 className="font-bold text-sm line-clamp-1 mb-1 text-[var(--text-primary)]">
              Staff Pick
            </h3>
            <p className="text-xs line-clamp-2 mb-2.5 text-[var(--text-secondary)]">
              A must-read masterpiece that defines its genre.
            </p>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); handleToggleBookmark(featuredBook?.id || ''); }}
              className="w-full py-1.5 rounded-[var(--radius-sm)] text-[10px] font-bold text-center transition-colors" style={{
                backgroundColor: bookmarked.includes(featuredBook?.id || '') ? 'var(--ink-secondary)' : 'var(--accent-primary)',
                color: bookmarked.includes(featuredBook?.id || '') ? 'var(--on-accent)' : 'var(--on-accent)',
              }}
            >
              {bookmarked.includes(featuredBook?.id || '') ? 'Saved' : '+ Save'}
            </button>
          </div>

          {/* 2b. Right Mini Bento - Reading Progress & Timer */}
          <div className="rounded-[var(--radius-md)] p-3 overflow-hidden flex flex-col surface shadow-[var(--shadow-raised)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-[var(--text-primary)]">
                Reading Progress
              </h3>
              <span className="text-[var(--text-meta-size)] font-bold text-[var(--text-primary)]">
                60%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full overflow-hidden mb-3 bg-[var(--bg-recessed)]">
              <div className="h-full rounded-full" style={{ width: '60%', backgroundColor: 'var(--accent-primary)' }} />
            </div>
            <p className="text-xs mb-3 text-[var(--text-secondary)]">
              {issuedBooks.length} books in your vault
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--text-primary)]">5h 20m</span>
              <span className="text-xs text-[var(--text-secondary)]">est. time left</span>
            </div>
          </div>

          {/* 4. Ambient Soundscape Mini-Bar Bento (col-span-2) */}
          <div className="col-span-2 rounded-[var(--radius-md)] p-3 overflow-hidden flex flex-col surface shadow-[var(--shadow-raised)]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Headphones className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                <span className="font-bold text-sm text-[var(--text-primary)]">Soundscape</span>
              </div>
              <button
                type="button"
                onClick={() => setSoundscapePlaying((prev) => !prev)}
                className={`p-1.5 rounded-full transition-colors ${soundscapePlaying ? 'bg-[var(--state-success)] border-[var(--state-success)] text-[var(--on-accent)]' : 'bg-[var(--bg-recessed)] border border-[var(--border-hairline)] text-[var(--text-secondary)]'}`}
                aria-pressed={soundscapePlaying}
                aria-label={soundscapePlaying ? 'Pause soundscape' : 'Play soundscape'}
              >
                {soundscapePlaying ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 9v6m4-6v6m4-6v6m4-6v6" /></svg>
                ) : (
                  <Play className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <div className="flex gap-2 mb-3">
              {['Rain', 'Fire', 'Night'].map((label, i) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setSoundscapePlaying((prev) => !prev)}
                  className="flex-1 py-1.5 rounded-[var(--radius-sm)] text-[10px] font-medium transition-colors whitespace-nowrap" style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Reading Timer</span>
              <span className="text-xs font-mono font-bold text-[var(--text-primary)]">{timerDisplay}</span>
            </div>
            <div className="w-full h-1.5 rounded-full overflow-hidden mb-3 bg-[var(--bg-recessed)]">
              <div className="h-full rounded-full" style={{ width: `${((25 * 60 - timerSeconds) / (25 * 60)) * 100}%`, backgroundColor: 'var(--accent-primary)' }} />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTimerActive((prev) => !prev)}
                className="flex-1 py-1.5 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] text-[10px] font-bold text-[var(--on-accent)] text-center hover:bg-[var(--accent-hover)] transition-colors"
              >
                {timerActive ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                onClick={() => { setTimerActive(false); setTimerSeconds(25 * 60); }}
                className="px-2 py-1.5 rounded-[var(--radius-sm)] text-[10px] font-medium transition-colors" style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[60] border-t border-[var(--border-hairline)] bg-[var(--bg-header)]/90 backdrop-blur-md">
        <div className="max-w-sm mx-auto px-4 flex justify-around items-center py-3">
          {NAV_TABS.map((item) => {
            const isActive = activeTab === 'library' && (
              item.id === 'home' ||
              (item.id === 'library' && !showFavoritesOnly) ||
              (item.id === 'saved' && showFavoritesOnly)
            );
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'profile') {
                    onOpenProfile?.();
                    return;
                  }
                  setShowFavoritesOnly(item.id === 'saved');
                }}
                className="flex flex-col items-center gap-1 p-2 text-[10px] shrink-0 transition-colors" style={{
                  color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
                aria-label={item.label}
                aria-pressed={isActive}
              >
                <item.icon className={`w-5 h-5 shrink-0`} style={{
                  color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }} aria-hidden="true" />
                <span className="font-medium whitespace-nowrap" style={{ color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </section>
  );
};
