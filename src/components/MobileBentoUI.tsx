import React from 'react';
import {
  Search, Book as BookIcon, Play, Star, Users, User as UserIcon, BookOpen, ChevronRight,
  Bell, Home as HomeIcon, Library as LibraryIcon, Compass, Sliders, Moon, Sun,
} from 'lucide-react';
import { Book, UserAccount } from '../types';
import { BookCard } from './BookCard';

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

const MOBILE_FILTERS = ['All', 'Fiction', 'Mystery', 'Fantasy', 'Sci-Fi'];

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
  const genreBook = books.find((b) => b.category === 'Dark Fantasy');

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

  const canvasBg = mode === 'light' ? '#F7F6F3' : '#070609';
  const cardBg = mode === 'light' ? '#FFFFFF' : '#111015';
  const textPrimary = mode === 'light' ? '#161519' : '#F8F9F4';
  const textSecondary = mode === 'light' ? '#5C5A66' : '#9E9CAC';
  const borderColor = mode === 'light' ? '#E6E3DC' : 'white/10';
  const activePillBg = mode === 'light' ? '#161519' : '#6852EB';
  const activePillText = mode === 'light' ? '#F7F6F3' : '#FFFFFF';

  const activePillColor = activePillBg;

  return (
    <section className={`w-full min-w-0 bg-${mode === 'light' ? '#F7F6F3' : '#070609'} text-${mode === 'light' ? '#161519' : '#F8F9F4'}`} style={{ backgroundColor: canvasBg, color: textPrimary }}>
      {/* Mobile Top Header */}
      <header className="px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] sticky top-0 z-[50]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <p className="text-xs text-[#9E9CAC] leading-none">Hello, Reader</p>
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className="flex items-center gap-2 mt-0.5"
            >
              <span className="text-sm sm:text-base font-bold text-[#161519] truncate max-w-[120px]">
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
                className="p-2 rounded-full bg-[#111015] border border-white/10 text-[#9E9CAC] hover:text-[#F8F9F4] shrink-0"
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
                className="p-2 rounded-full bg-[#111015] border border-white/10 text-[#9E9CAC] hover:text-[#F8F9F4] shrink-0"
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
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9E9CAC] shrink-0" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search books, authors…"
            aria-label="Search books"
            className="w-full pl-9 pr-10 py-3 rounded-full bg-[#111015] border border-white/10 text-[#F8F9F4] placeholder-[#9E9CAC] text-sm focus:outline-none focus:border-[#6852EB] transition-colors"
          />
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[#1A1821] border border-white/10 text-[#9E9CAC] hover:text-[#F8F9F4] shrink-0"
            aria-label="Filters"
          >
            <Sliders className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs font-medium text-[#9E9CAC] mb-3 uppercase tracking-wider">
          Categories
        </p>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {MOBILE_FILTERS.map((filter) => {
            const isActive = selectedCategory === 'All Categories' ? filter === 'All' : selectedCategory === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setSelectedCategory(filter === 'All' ? 'All Categories' : filter)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? `bg-[${activePillColor}] text-[${activePillText}] shadow-sm`
                    : 'bg-[#111015] border border-white/10 text-[#9E9CAC] hover:bg-[#1A1821]'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Bento Grid */}
      <div className="px-4 pb-20">
        <div className="grid grid-cols-2 gap-3">
          {/* 1. Trending Now Hero Bento Card (col-span-2) */}
          <div className="col-span-2 rounded-2xl p-3.5 bg-[#111015] border border-white/10 overflow-hidden flex flex-col md:flex-row gap-3 group cursor-pointer">
            <div className="relative aspect-[2/3] w-24 md:w-32 shrink-0 rounded-xl overflow-hidden">
              {featuredBook && (
                <img src={featuredBook.image} alt={featuredBook.title} className="w-full h-full object-cover" loading="lazy" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-[#F8F9F4] text-sm leading-tight line-clamp-2 mb-1">
                {featuredBook?.title || 'Trending Now'}
              </h3>
              <p className="text-[var(--text-meta-size)] text-[#9E9CAC] italic line-clamp-1 mb-3">
                by {featuredBook?.author || 'The Athenaeum'}
              </p>
              <div className="flex items-center gap-1.5 mb-3">
                <Star className="w-3 h-3 fill-[#F5B942] text-[#F5B942]" aria-hidden="true" />
                <span className="text-xs font-bold text-[#F5B942]">
                  {featuredBook?.rating?.toFixed(1) || '4.8'}
                </span>
              </div>
              <p className="text-xs text-[#9E9CAC] line-clamp-2 mb-3">
                A must-read masterpiece that defines its genre.
              </p>
              <button
                type="button"
                className="w-full py-2 rounded-lg bg-[#6852EB] text-xs font-bold text-white text-center hover:bg-[#5B46D4] transition-colors"
              >
                Read Now
              </button>
            </div>
          </div>

          {/* 2a. Left Mini Bento - Genre / Staff Pick */}
          <div className="rounded-2xl p-3 bg-[#111015] border border-white/10 overflow-hidden flex flex-col group cursor-pointer" onClick={() => setSelectedCategory('Dark Fantasy')}>
            <div className="relative aspect-[1/1] w-full rounded-lg overflow-hidden mb-2.5">
              {genreBook && (
                <img src={genreBook.image} alt={genreBook.title} className="w-full h-full object-cover" loading="lazy" />
              )}
              <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#111015] border border-white/10 text-[10px] font-bold text-[#F5B942]">
                STAFF PICK
              </span>
            </div>
            <h3 className="font-bold text-[#F8F9F4] text-sm line-clamp-1 mb-1">
              Fantasy Spotlight
            </h3>
            <p className="text-xs text-[#9E9CAC] line-clamp-2 mb-2.5">
              Enter realms of magic and wonder.
            </p>
            <button
              type="button"
              className="w-full py-1.5 rounded bg-[#6852EB] text-[10px] font-bold text-white text-center hover:bg-[#5B46D4] transition-colors"
            >
              + Add
            </button>
          </div>

          {/* 2b. Right Mini Bento - Reading Progress / Library Stats */}
          <div className="rounded-2xl p-3 bg-[#111015] border border-white/10 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-[#F8F9F4] text-sm">Reading Progress</h3>
              <span className="text-[var(--text-meta-size)] text-[#9E9CAC]">60%</span>
            </div>
            <div className="w-full h-1.5 bg-[#1A1821] rounded-full overflow-hidden mb-3">
              <div className="h-full bg-[#6852EB] rounded-full" style={{ width: '60%' }} />
            </div>
            <p className="text-xs text-[#9E9CAC] mb-3">
              {issuedBooks.length} books in your vault
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#F8F9F4]">5h 20m</span>
              <span className="text-xs text-[#9E9CAC]">est. time left</span>
            </div>
          </div>
        </div>

        {/* 3. Recommended For You Shelf */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#F8F9F4] text-sm">Recommended For You</h3>
            <button
              type="button"
              className="text-[var(--text-meta-size)] font-medium text-[#6852EB] hover:text-[#5B46D4] transition-colors"
            >
              See All
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {filteredBooks.slice(0, 6).map((book) => (
              <div key={book.id} className="flex-shrink-0 w-24 min-w-[72px] group">
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-2">
                  <img src={book.image} alt={book.title} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <h3 className="font-bold text-[#F8F9F4] text-xs line-clamp-1 mb-1">
                  {book.title}
                </h3>
                <p className="text-[var(--text-meta-size)] text-[#9E9CAC] leading-none line-clamp-1">
                  {book.author}
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <Star className="w-3 h-3 fill-[#F5B942] text-[#F5B942]" aria-hidden="true" />
                  <span className="text-[10px] font-bold text-[#F5B942]">
                    {book.rating.toFixed(1)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[60] border-t border-white/10 bg-[#070609]/80 backdrop-blur-sm pb-4">
        <div className="max-w-sm mx-auto px-4 flex justify-around items-center py-2">
          {[
            { id: 'home', label: 'Home', icon: HomeIcon },
            { id: 'library', label: 'Library', icon: LibraryIcon },
            { id: 'discovery', label: 'Discovery', icon: Compass },
            { id: 'profile', label: 'Profile', icon: UserIcon },
          ].map((item) => {
            const isActive = activeTab === item.id || (item.id === 'home' && activeTab === '');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-1 p-2 text-[var(--text-meta-size)] shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#6852EB]'
                    : 'text-[#9E9CAC] hover:text-[#F8F9F4]'
                }`}
                aria-label={item.label}
              >
                <item.icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#6852EB]' : ''}`} aria-hidden="true" />
                <span className="text-[10px] font-medium whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </section>
  );
};
