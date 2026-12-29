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

  const canvasBg = mode === 'light' ? '#F4F2ED' : '#070609';
  const cardBg = mode === 'light' ? '#FFFFFF' : '#111015';
  const textPrimary = mode === 'light' ? '#141318' : '#F8F9F4';
  const textSecondary = mode === 'light' ? '#474552' : '#9E9CAC';
  const borderColor = mode === 'light' ? '#DDD9CE' : 'rgba(255,255,255,0.10)';
  const activePillBg = mode === 'light' ? '#141318' : '#6852EB';
  const activePillText = mode === 'light' ? '#FFFFFF' : '#FFFFFF';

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
    <section className="w-full min-w-0 flex flex-col" style={{ backgroundColor: canvasBg, color: textPrimary }}>
      {/* Mobile Top Header */}
      <header className="px-4 py-3 border-b sticky top-0 z-[50]" style={{
        borderColor: borderColor,
        backgroundColor: mode === 'light' ? 'rgba(247,246,243,0.8)' : 'rgba(7,6,9,0.8)',
        backdropBlur: '4px',
        color: textPrimary,
      }}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <p className="text-xs text-[#9E9CAC] leading-none">Hello, Reader</p>
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2 mt-0.5"
            >
              <span className="text-sm sm:text-base font-bold truncate max-w-[120px]" style={{ color: textPrimary }}>
                Discover
              </span>
              <ChevronRight className="w-3 h-3 text-[#9E9CAC] shrink-0" aria-hidden="true" />
            </button>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onOpenOverseer && (
              <button
                type="button"
                onClick={onOpenOverseer}
                className="p-2 rounded-full shrink-0" style={{
                  backgroundColor: cardBg,
                  border: `1px solid ${borderColor}`,
                  color: textSecondary,
                }}
                aria-label="Overseer / AI Tutor"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            {user && onOpenProfile ? (
              <button
                type="button"
                onClick={onOpenProfile}
                className="p-2 rounded-full bg-[#6852EB] text-white shrink-0"
                aria-label="View profile"
              >
                <span className="text-[10px] font-bold">{user.username.charAt(0).toUpperCase()}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="p-2 rounded-full shrink-0" style={{
                  backgroundColor: cardBg,
                  border: `1px solid ${borderColor}`,
                  color: textSecondary,
                }}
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
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 shrink-0" style={{ color: textSecondary }} aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search books, authors…"
            aria-label="Search books"
            className="w-full pl-9 pr-10 py-3 rounded-full text-sm focus:outline-none transition-colors" style={{
              backgroundColor: cardBg,
              border: `1px solid ${borderColor}`,
              color: textPrimary,
              caretColor: textPrimary,
            }}
          />
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full shrink-0" style={{
              backgroundColor: cardBg,
              border: `1px solid ${borderColor}`,
              color: textSecondary,
            }}
            aria-label="Filters"
          >
            <Sliders className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: textSecondary }}>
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
                    ? `bg-[${activePillBg}] text-[${activePillText}] shadow-sm`
                    : `bg-[${cardBg}] border border-[${borderColor}] text-[${textSecondary}] hover:bg-[#1A1821]`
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
          <div className="col-span-2 rounded-2xl p-3.5 overflow-hidden flex flex-col md:flex-row gap-3 group cursor-pointer" style={{ backgroundColor: cardBg, border: `1px solid ${borderColor}` }} onClick={() => { if (featuredBook) handleBookRead(featuredBook); }}>
            <div className="relative aspect-[2/3] w-24 md:w-32 shrink-0 rounded-xl overflow-hidden">
              {featuredBook && (
                <MobileImage
                  src={featuredBook.image}
                  alt={featuredBook.title}
                  className="w-full h-full object-cover"
                  fallbackClass="bg-[#e2e2e2] flex items-center justify-center text-[10px] text-[#888]"
                />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-sm leading-tight line-clamp-2 mb-1" style={{ color: textPrimary }}>
                {featuredBook?.title || 'Trending Now'}
              </h3>
              <p className="text-[var(--text-meta-size)] italic line-clamp-1 mb-3" style={{ color: textSecondary }}>
                by {featuredBook?.author || 'The Athenaeum'}
              </p>
              <div className="flex items-center gap-1.5 mb-3">
                <Star className="w-3 h-3 fill-[#F5B942] text-[#F5B942]" aria-hidden="true" />
                <span className="text-xs font-bold text-[#F5B942]">
                  {featuredBook?.rating?.toFixed(1) || '4.8'}
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); if (featuredBook) handleBookRead(featuredBook); }}
                className="w-full py-2 rounded-lg bg-[#6852EB] text-xs font-bold text-white text-center hover:bg-[#5B46D4] transition-colors"
              >
                Read Now
              </button>
            </div>
          </div>

          {/* 2a. Left Mini Bento - Staff Pick / Quick Bookmark */}
          <div className="rounded-2xl p-3 overflow-hidden flex flex-col group cursor-pointer" style={{ backgroundColor: cardBg, border: `1px solid ${borderColor}` }} onClick={() => {
            const fantasy = books.find((b) => b.category === 'Dark Fantasy');
            if (fantasy) setSelectedCategory('Dark Fantasy');
          }}>
            <div className="relative aspect-[1/1] w-full rounded-lg overflow-hidden mb-2.5">
              {featuredBook && (
                <MobileImage
                  src={featuredBook.image}
                  alt={featuredBook.title}
                  className="w-full h-full object-cover"
                  fallbackClass="bg-[#e2e2e2] flex items-center justify-center text-[10px] text-[#888]"
                />
              )}
              <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full shrink-0 text-[10px] font-bold" style={{
                backgroundColor: cardBg,
                border: `1px solid ${borderColor}`,
                color: textPrimary,
              }}>
                STAFF PICK
              </span>
            </div>
            <h3 className="font-bold text-sm line-clamp-1 mb-1" style={{ color: textPrimary }}>
              Staff Pick
            </h3>
            <p className="text-xs line-clamp-2 mb-2.5" style={{ color: textSecondary }}>
              A must-read masterpiece that defines its genre.
            </p>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); handleToggleBookmark(featuredBook?.id || ''); }}
              className="w-full py-1.5 rounded text-[10px] font-bold text-center transition-colors" style={{
                backgroundColor: bookmarked.includes(featuredBook?.id || '') ? '#5643CC' : '#6852EB',
                color: '#FFFFFF',
              }}
            >
              {bookmarked.includes(featuredBook?.id || '') ? 'Saved' : '+ Save'}
            </button>
          </div>

          {/* 2b. Right Mini Bento - Reading Progress & Timer */}
          <div className="rounded-2xl p-3 overflow-hidden flex flex-col" style={{ backgroundColor: cardBg, border: `1px solid ${borderColor}` }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm" style={{ color: textPrimary }}>
                Reading Progress
              </h3>
              <span className="text-[var(--text-meta-size)] font-bold" style={{ color: textPrimary }}>
                60%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full overflow-hidden mb-3" style={{ backgroundColor: mode === 'light' ? '#ECEAE4' : '#1A1821' }}>
              <div className="h-full rounded-full" style={{ width: '60%', backgroundColor: '#6852EB' }} />
            </div>
            <p className="text-xs mb-3" style={{ color: textSecondary }}>
              {issuedBooks.length} books in your vault
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold" style={{ color: textPrimary }}>5h 20m</span>
              <span className="text-xs" style={{ color: textSecondary }}>est. time left</span>
            </div>
          </div>

          {/* 4. Ambient Soundscape Mini-Bar Bento (col-span-2) */}
          <div className="col-span-2 rounded-2xl p-3 overflow-hidden flex flex-col" style={{ backgroundColor: cardBg, border: `1px solid ${borderColor}` }}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Headphones className="w-4 h-4 shrink-0" style={{ color: '#6852EB' }} aria-hidden="true" />
                <span className="font-bold text-sm" style={{ color: textPrimary }}>Soundscape</span>
              </div>
              <button
                type="button"
                onClick={() => setSoundscapePlaying((prev) => !prev)}
                className={`p-1.5 rounded-full transition-colors`} style={{
                  backgroundColor: soundscapePlaying ? '#10B981' : cardBg,
                  border: soundscapePlaying ? '1px solid #10B981' : `1px solid ${borderColor}`,
                  color: soundscapePlaying ? '#FFFFFF' : textSecondary,
                }}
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
                  className="flex-1 py-1.5 rounded text-[10px] font-medium transition-colors whitespace-nowrap" style={{
                    backgroundColor: mode === 'light' ? '#F5F4F0' : '#1A1821',
                    border: `1px solid ${borderColor}`,
                    color: textPrimary,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium" style={{ color: textSecondary }}>Reading Timer</span>
              <span className="text-xs font-mono font-bold" style={{ color: textPrimary }}>{timerDisplay}</span>
            </div>
            <div className="w-full h-1.5 rounded-full overflow-hidden mb-3" style={{ backgroundColor: mode === 'light' ? '#ECEAE4' : '#1A1821' }}>
              <div className="h-full rounded-full" style={{ width: `${((25 * 60 - timerSeconds) / (25 * 60)) * 100}%`, backgroundColor: '#6852EB' }} />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTimerActive((prev) => !prev)}
                className="flex-1 py-1.5 rounded bg-[#6852EB] text-[10px] font-bold text-white text-center hover:bg-[#5B46D4] transition-colors"
              >
                {timerActive ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                onClick={() => { setTimerActive(false); setTimerSeconds(25 * 60); }}
                className="px-2 py-1.5 rounded text-[10px] font-medium transition-colors" style={{
                  backgroundColor: mode === 'light' ? '#F5F4F0' : '#1A1821',
                  border: `1px solid ${borderColor}`,
                  color: textPrimary,
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[60] border-t" style={{
        borderColor: borderColor,
        backgroundColor: mode === 'light' ? 'rgba(247,246,243,0.8)' : 'rgba(7,6,9,0.8)',
        backdropBlur: '4px',
      }}>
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
                  // Stay within the mobile library view (activeTab === 'library')
                  // so the MobileBentoUI stays mounted. Use showFavoritesOnly
                  // and modals to switch mobile sections.
                  if (item.id === 'profile') {
                    onOpenProfile?.();
                    return;
                  }
                  setShowFavoritesOnly(item.id === 'saved');
                }}
                className="flex flex-col items-center gap-1 p-2 text-[10px] shrink-0 transition-colors" style={{
                  color: isActive ? '#6852EB' : textSecondary,
                }}
                aria-label={item.label}
                aria-pressed={isActive}
              >
                <item.icon className={`w-5 h-5 shrink-0`} style={{
                  color: isActive ? '#6852EB' : textSecondary,
                }} aria-hidden="true" />
                <span className="font-medium whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </section>
  );
};
