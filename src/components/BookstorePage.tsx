import React, { useCallback, useMemo, useState } from 'react';
import { useTheme } from '../themes/ThemeContext';
import { Card3DTilt, RevealOnScroll, SectionWipe, GlowOrb } from './CrazyTransitions';
import { SquashToggle, ProgressActionButton, StackingActionMenu, LiquidHeartButton, GlidingTabs, HoldToDeleteButton } from './MotionPrimitives';
import { MountainBackground } from './MountainBackground';
import { SparkleTrail } from './SparkleTrail';
import { BookCard } from './BookCard';
import { Book, UserAccount } from '../types';
import { BookOpen, Play, ChevronRight, Users, Trophy, Shield, Code, Headphones, Timer, X as XIcon } from 'lucide-react';

interface BookstorePageProps {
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
  onEnterHome: () => void;
  onEnterLogin: () => void;
}

const GENRE_COLORS: Record<string, { badge: string; text: string; glow: string }> = {
  'Sci-Fi Dystopia': { badge: '#6852EB', text: '#F8F9F4', glow: 'rgba(104, 82, 235, 0.35)' },
  'Dark Fantasy': { badge: '#3B82F6', text: '#F8F9F4', glow: 'rgba(59, 130, 246, 0.35)' },
  'Classic Mystery': { badge: '#E04F8A', text: '#F8F9F4', glow: 'rgba(224, 79, 138, 0.35)' },
  'Dark Academia': { badge: '#8B5CF6', text: '#F8F9F4', glow: 'rgba(139, 92, 246, 0.35)' },
  'Gothic Horror': { badge: '#F43F5E', text: '#F8F9F4', glow: 'rgba(244, 63, 94, 0.35)' },
  'Cosmic Horror': { badge: '#14B8A6', text: '#F8F9F4', glow: 'rgba(20, 184, 166, 0.35)' },
  'Cyberpunk': { badge: '#8B5CF6', text: '#F8F9F4', glow: 'rgba(139, 92, 246, 0.35)' },
  'Mythology': { badge: '#FBBF24', text: '#141318', glow: 'rgba(251, 191, 36, 0.35)' },
  'Adventure': { badge: '#10B981', text: '#F8F9F4', glow: 'rgba(16, 185, 129, 0.35)' },
  'Analytical Non-Fiction': { badge: '#6366F1', text: '#F8F9F4', glow: 'rgba(99, 102, 241, 0.35)' },
};

export const BookstorePage: React.FC<BookstorePageProps> = ({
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
  onEnterHome,
  onEnterLogin,
}) => {
  const [activeGenre, setActiveGenre] = useState<string | null>(null);
  const [bookmarked, setBookmarked] = useState<string[]>([]);
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerActive, setTimerActive] = useState(false);

  const featuredBook = books[0];
  const sciFiBook = books.find((b) => b.category === 'Sci-Fi Dystopia');
  const fantasyBook = books.find((b) => b.category === 'Dark Fantasy');
  const mysteryBook = books.find((b) => b.category === 'Classic Mystery');

  const filteredBooks = useMemo(() => {
    return books.filter((b) => {
      const matchesSearch = b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All Categories' || b.category === selectedCategory;
      const matchesGenre = !activeGenre || b.category === activeGenre;
      const matchesFavorites = !showFavoritesOnly || favorites.includes(b.id);
      return matchesSearch && matchesCategory && matchesGenre && matchesFavorites;
    });
  }, [books, searchQuery, selectedCategory, activeGenre, showFavoritesOnly, favorites]);

  const authorList = useMemo(() => {
    const seen = new Set<string>();
    const result: { name: string; count: number }[] = [];
    books.forEach((b) => {
      if (seen.has(b.author)) return;
      seen.add(b.author);
      result.push({ name: b.author, count: books.filter((x) => x.author === b.author).length });
    });
    return result.slice(0, 6);
  }, [books]);

  const categoryCounts: Record<string, number> = {};
  books.forEach((b) => { categoryCounts[b.category] = (categoryCounts[b.category] || 0) + 1; });

  React.useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => setTimerSeconds((s) => (s <= 1 ? 0 : s - 1)), 1000);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [timerActive, timerSeconds]);

  const mm = Math.floor(timerSeconds / 60);
  const ss = timerSeconds % 60;
  const timerDisplay = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;

  const handleGenreToggle = (cat: string) => {
    setActiveGenre((prev) => (prev === cat ? null : cat));
  };

  const handleToggleBookmark = (id: string) => {
    setBookmarked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const glowColor = mode === 'dark'
    ? 'radial-gradient(600px 400px at 20% 20%, rgba(104,82,235,0.35), transparent 60%)'
    : 'radial-gradient(600px 400px at 20% 20%, rgba(139,92,246,0.25), transparent 60%)';

  return (
    <section className="w-full min-w-0 overflow-x-hidden relative" style={{
      backgroundColor: mode === 'dark' ? '#070609' : '#F4F2ED',
      color: mode === 'dark' ? '#F8F9F4' : '#141318',
    }}>
      <MountainBackground />
      <GlowOrb />
      <SparkleTrail />

      <div className="fixed inset-0 z-[-10] pointer-events-none" style={{ background: glowColor }} aria-hidden="true" />

      {/* Top Navigation Bar */}
      <nav className="sticky top-0 z-[50] border-b" style={{
        borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC',
        backgroundColor: mode === 'dark' ? 'rgba(7,6,9,0.85)' : 'rgba(244,242,237,0.85)',
        color: mode === 'dark' ? '#F8F9F4' : '#141318',
      }}>
        <div className="max-w-[1440px] mx-auto px-6 py-4 min-w-0">
          <div className="flex items-center justify-between gap-4 flex-wrap min-w-0">
            <div className="flex items-center gap-2 min-w-0 cursor-pointer shrink-0" onClick={onEnterHome} role="button" tabIndex={-1} aria-label="Home">
              <div className="w-8 h-8 rounded-full bg-[#6852EB] flex items-center justify-center shrink-0 pulse-glow">
                <span className="text-xs font-bold text-white">Ω</span>
              </div>
              <div className="hidden sm:block min-w-0">
                <h1 className="font-display text-xl font-bold tracking-tight leading-none truncate max-w-full">THE OBSIDIAN ATHENAEUM</h1>
                <p className="text-[var(--text-meta-size)] leading-none truncate max-w-full" style={{ color: mode === 'dark' ? '#9E9CAC' : '#474552' }}>
                  Bookstore &amp; Catalog
                </p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-6 text-xs font-medium uppercase tracking-wider min-w-0">
              {[
                { id: 'home', label: 'Home', onClick: onEnterHome },
                { id: 'bookstore', label: 'Bookstore', onClick: () => {} },
                { id: 'login', label: 'Login', onClick: onEnterLogin },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="text-[#F8F9F4] hover:text-[#8B5CF6] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 shrink-0 min-w-0">
              <button
                type="button"
                onClick={toggleMode}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#111015] border border-white/10 text-xs font-medium text-[#F8F9F4] hover:bg-[#1A1821] transition-colors shrink-0 whitespace-nowrap"
                style={{ borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC' }}
                aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
              >
                {mode === 'light' ? <span className="w-4 h-4" aria-hidden="true">☾</span> : <span className="w-4 h-4" aria-hidden="true">☀</span>}
                <span className="whitespace-nowrap">{mode === 'light' ? 'Dark' : 'Light'}</span>
              </button>
              {!user && (
                <button
                  type="button"
                  onClick={onEnterLogin}
                  className="px-4 py-2 rounded-full bg-[#6852EB] text-xs font-bold text-white hover:bg-[#5B46D4] transition-colors shrink-0 whitespace-nowrap shadow-[var(--shadow-violet)]"
                >
                  Enter Vault
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* ── Top Section: Dual-Theme Discovery Architecture ── */}
      {mode === 'dark' && window.innerWidth >= 1024 ? (
        <DarkBentoSection
          books={books}
          featuredBook={featuredBook}
          sciFiBook={sciFiBook}
          fantasyBook={fantasyBook}
          mysteryBook={mysteryBook}
          user={user}
          issuedBooks={issuedBooks}
          favorites={favorites}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          categories={categories}
          showFavoritesOnly={showFavoritesOnly}
          setShowFavoritesOnly={setShowFavoritesOnly}
          onToggleFavorite={onToggleFavorite}
          onIssue={onIssue}
          onReturn={onReturn}
          onReadPdf={onReadPdf}
          onOpenOracle={onOpenOracle}
          onUnlockWithCoins={onUnlockWithCoins}
          onBuyWithRealMoney={onBuyWithRealMoney}
          activeGenre={activeGenre}
          setActiveGenre={setActiveGenre}
          bookmarked={bookmarked}
          setBookmarked={setBookmarked}
          timerSeconds={timerSeconds}
          timerActive={timerActive}
          setTimerActive={setTimerActive}
          setTimerSeconds={setTimerSeconds}
          handleGenreToggle={handleGenreToggle}
          handleToggleBookmark={handleToggleBookmark}
          timerDisplay={timerDisplay}
          mode={mode}
          authorList={authorList}
        />
      ) : mode === 'light' && window.innerWidth >= 1024 ? (
        <LightBookstoreSection
          books={books}
          featuredBook={featuredBook}
          user={user}
          issuedBooks={issuedBooks}
          favorites={favorites}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          categories={categories}
          showFavoritesOnly={showFavoritesOnly}
          setShowFavoritesOnly={setShowFavoritesOnly}
          onToggleFavorite={onToggleFavorite}
          onIssue={onIssue}
          onReturn={onReturn}
          onReadPdf={onReadPdf}
          onOpenOracle={onOpenOracle}
          onUnlockWithCoins={onUnlockWithCoins}
          onBuyWithRealMoney={onBuyWithRealMoney}
          mode={mode}
          toggleMode={toggleMode}
        />
      ) : (
        <MobileBookstoreSection
          books={books}
          featuredBook={featuredBook}
          user={user}
          issuedBooks={issuedBooks}
          favorites={favorites}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          categories={categories}
          showFavoritesOnly={showFavoritesOnly}
          setShowFavoritesOnly={setShowFavoritesOnly}
          onToggleFavorite={onToggleFavorite}
          onIssue={onIssue}
          onReturn={onReturn}
          onReadPdf={onReadPdf}
          onOpenOracle={onOpenOracle}
          onUnlockWithCoins={onUnlockWithCoins}
          onBuyWithRealMoney={onBuyWithRealMoney}
          mode={mode}
          toggleMode={toggleMode}
        />
      )}

      {/* ── Bottom Section: Complete Searchable Bookstore Catalog ── */}
      <section className="w-full max-w-[1440px] mx-auto px-6 py-12 min-w-0 overflow-x-hidden">
        <div className="flex items-center justify-between mb-6 min-w-0">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight mb-1">
              Complete Catalog
            </h2>
            <p className="text-[var(--text-meta-size)]">
              {filteredBooks.length} book{(filteredBooks.length !== 1 ? 's' : '')} available
            </p>
          </div>
          {(!searchQuery && selectedCategory === 'All Categories' && !activeGenre && !showFavoritesOnly) ? null : (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All Categories');
                setActiveGenre(null);
                setShowFavoritesOnly(false);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-medium whitespace-nowrap"
              style={{
                borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC',
                color: mode === 'dark' ? '#F8F9F4' : '#141318',
                backgroundColor: mode === 'dark' ? '#111015' : '#FFFFFF',
              }}
            >
              <XIcon className="w-3 h-3" aria-hidden="true" />
              Reset Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 min-w-0">
          {filteredBooks.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-center min-w-0">
              <p className="text-sm" style={{ color: mode === 'dark' ? '#9E9CAC' : '#474552' }}>
                No books match your current filters.
              </p>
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
      </section>
    </section>
  );

  function issueBook(book: Book) {
    onIssue(book);
  }
};

interface DarkBentoSectionProps {
  books: Book[];
  featuredBook: Book | undefined;
  sciFiBook: Book | undefined;
  fantasyBook: Book | undefined;
  mysteryBook: Book | undefined;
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
  activeGenre: string | null;
  setActiveGenre: (cat: string) => void;
  bookmarked: string[];
  setBookmarked: (v: React.SetStateAction<string[]>) => void;
  timerSeconds: number;
  timerActive: boolean;
  setTimerActive: (v: boolean) => void;
  setTimerSeconds: (v: number) => void;
  handleGenreToggle: (cat: string) => void;
  handleToggleBookmark: (id: string) => void;
  timerDisplay: string;
  mode: 'light' | 'dark';
  authorList: { name: string; count: number }[];
}

const DarkBentoSection: React.FC<DarkBentoSectionProps> = ({
  books,
  featuredBook,
  sciFiBook,
  fantasyBook,
  mysteryBook,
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
  activeGenre,
  setActiveGenre,
  bookmarked,
  setBookmarked,
  timerSeconds,
  timerActive,
  setTimerActive,
  setTimerSeconds,
  handleGenreToggle,
  handleToggleBookmark,
  timerDisplay,
  mode,
  authorList,
}) => {
  const mm = Math.floor(timerSeconds / 60);
  const ss = timerSeconds % 60;

  return (
    <section className="w-full min-w-0 overflow-x-hidden">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-10 min-w-0">
        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5 items-start min-w-0">
          {/* LEFT COLUMN */}
          <div className="col-span-1 md:col-span-3 lg:col-span-3 min-w-0 w-full">
            <Card3DTilt intensity={10} className="group cursor-pointer min-w-0" onClick={() => { if (featuredBook) onReadPdf(featuredBook); }}>
              <div className="relative overflow-hidden aspect-[2/3] rounded-[28px] border bg-[#111015] group" style={{
                borderColor: 'rgba(255,255,255,0.10)',
              }}>
                {featuredBook && (
                  <img src={featuredBook.image} alt={featuredBook.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                )}
                <div className="card-scrim" />
                <div className="absolute inset-0 z-20 p-6 flex flex-col justify-between h-full">
                  <div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111015] border border-white/10 text-[var(--text-meta-size)] font-medium text-[#F5B942] mb-4">
                      RECOMMENDATION
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F8F9F4] leading-tight mb-2 line-clamp-2">
                      {featuredBook?.title || 'Featured Book'}
                    </h3>
                    <p className="text-[#9E9CAC] text-sm leading-relaxed line-clamp-2 mb-4 flex-1">
                      {featuredBook?.description || 'A timeless masterpiece waiting to be discovered.'}
                    </p>
                  </div>
                  <button type="button" onClick={(e) => { e.stopPropagation(); if (featuredBook) onReadPdf(featuredBook); }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#6852EB] text-xs font-bold text-white hover:bg-[#5B46D4] transition-colors whitespace-nowrap shadow-[var(--shadow-violet)]">
                    Read Now <span className="w-3 h-3" aria-hidden="true">▶</span>
                  </button>
                </div>
              </div>
            </Card3DTilt>

            <div className="mt-5">
              <Card3DTilt intensity={8} className="group cursor-pointer min-w-0" onClick={() => handleGenreToggle('Sci-Fi Dystopia')}>
                <div className="relative overflow-hidden aspect-[2/3] rounded-[28px] border bg-[#111015] group flex flex-col" style={{ borderColor: 'rgba(255,255,255,0.10)' }}>
                  <div className="absolute inset-0 z-0">
                    {sciFiBook && <img src={sciFiBook.image} alt={sciFiBook.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" loading="lazy" />}
                    <div className="absolute inset-0 bg-[#111015]/78" />
                  </div>
                  <div className="absolute inset-0 z-10 flex flex-col justify-end p-6">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111015] border border-white/10 text-[var(--text-meta-size)] font-medium text-[#F8F9F4] mb-4">GENRE</span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F8F9F4] leading-tight mb-1 line-clamp-1">Science Fiction</h3>
                    <button type="button" onClick={(e) => { e.stopPropagation(); handleGenreToggle('Sci-Fi Dystopia'); }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${activeGenre === 'Sci-Fi Dystopia' ? 'bg-[#5643CC] border border-white/10 text-white' : 'bg-white text-[#070609] hover:bg-[#F8F9F4]'}`}>
                      {activeGenre === 'Sci-Fi Dystopia' ? <XIcon className="w-3 h-3" aria-hidden="true" /> : <span className="w-3 h-3" aria-hidden="true">+</span>}
                      <span>{activeGenre === 'Sci-Fi Dystopia' ? 'Active' : '+ Add'}</span>
                    </button>
                  </div>
                </div>
              </Card3DTilt>
            </div>

            <div className="mt-5">
              <div className="relative overflow-hidden aspect-[2/3] rounded-[28px] border bg-[#111015] border-white/10 group flex flex-col min-w-0">
                <div className="absolute inset-0 z-0 opacity-20">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#2d2d2d] to-[#1a1a1a]" />
                </div>
                <div className="relative z-10 p-5 h-full flex flex-col min-w-0">
                  <div className="flex items-center justify-between mb-4 min-w-0">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#6852EB]" aria-hidden="true" />
                      <span className="font-display text-sm font-bold text-[#F8F9F4] uppercase tracking-wider whitespace-nowrap">Continue Reading</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-[#111015] border border-white/10 text-[10px] font-bold text-[#F5B942] whitespace-nowrap">
                      {user?.readingStreak || 0} Day Streak
                    </span>
                  </div>
                  {user ? (
                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex items-center gap-3 mb-3 min-w-0">
                        <div className="relative w-12 h-12 shrink-0">
                          {featuredBook && <img src={featuredBook.image} alt={featuredBook.title} className="w-full h-full object-cover rounded-lg border border-white/10" loading="lazy" />}
                          <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-[#10B981] border-2 border-[#070609]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-[#F8F9F4] line-clamp-1">{featuredBook?.title || 'No active book'}</p>
                          <p className="text-[var(--text-meta-size)] text-[#9E9CAC] italic">by {featuredBook?.author || '—'}</p>
                        </div>
                      </div>
                      <div className="w-full bg-[#1A1821] rounded-full h-1.5 overflow-hidden mb-2">
                        <div className="h-full bg-[#6852EB] rounded-full" style={{ width: '64%' }} />
                      </div>
                      <div className="flex justify-between text-[var(--text-meta-size)] text-[#9E9CAC] mb-4 min-w-0">
                        <span>182 / 284 pages</span>
                        <span>64%</span>
                      </div>
                      <button type="button" onClick={(e) => { e.stopPropagation(); if (featuredBook) onReadPdf(featuredBook); }}
                        className="w-full py-2 rounded-full bg-[#6852EB] text-xs font-bold text-white hover:bg-[#5B46D4] transition-colors whitespace-nowrap">
                        Resume
                      </button>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center min-w-0">
                      <p className="text-[#9E9CAC] text-sm mb-3">No book in progress yet.</p>
                      <button type="button" onClick={(e) => { e.stopPropagation(); if (featuredBook) onReadPdf(featuredBook); }}
                        className="px-4 py-1.5 rounded-full bg-[#111015] border border-white/10 text-[var(--text-meta-size)] font-medium text-[#F8F9F4] hover:bg-[#1A1821] transition-colors whitespace-nowrap">
                        Start Reading
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5">
              <div className="relative overflow-hidden aspect-[2/3] flex flex-col min-w-0">
                <div className="absolute inset-0 z-0 opacity-30">
                  <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 0%, rgba(92,75,224,0.45), #121024 80%)' }} aria-hidden="true" />
                </div>
                <div className="relative z-10 p-6 h-full flex flex-col items-center text-center min-w-0">
                  <p className="font-display italic text-lg sm:text-xl text-[#F8F9F4] leading-relaxed mb-6 line-clamp-4">
                    "A book is a dream that you hold in your hands."
                  </p>
                  <div className="w-8 h-[1px] bg-[#F5B942] mx-auto mb-4" />
                  <button type="button" onClick={() => { if (featuredBook) onReadPdf(featuredBook); }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111015] border border-white/10 text-xs font-medium text-[#F8F9F4] hover:bg-[#1A1821] transition-colors whitespace-nowrap">
                    Read Source Book <span className="w-3 h-3" aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* CENTER SHOWCASE */}
          <RevealOnScroll delay={150} y={40} className="col-span-1 md:col-span-6 lg:col-span-6 min-w-0 w-full">
            <div className="grid grid-cols-2 gap-4 min-w-0 w-full">
              <div className="col-span-2 relative overflow-hidden aspect-[16/9] group flex items-end cursor-pointer min-w-0"
                onClick={() => { setSelectedCategory('Classic Mystery'); }}>
                <div className="absolute inset-0 z-0">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#2d2d2d] to-[#1a1a1a] flex items-center justify-center" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                </div>
                <div className="absolute inset-0 z-10 p-6 w-full min-w-0">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-4 h-4 text-[#6852EB]" aria-hidden="true">▶</span>
                    <span className="text-xs font-bold text-[#F8F9F4] uppercase tracking-wider whitespace-nowrap">Best of crime and mystery</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F8F9F4] leading-tight mb-4 line-clamp-2">Best of crime and mystery books</h3>
                  <button type="button" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#070609] text-xs font-bold hover:bg-[#F8F9F4] transition-colors whitespace-nowrap"
                    onClick={(e) => { e.stopPropagation(); setSelectedCategory('Classic Mystery'); }}>
                    Explore Books <span className="w-3 h-3" aria-hidden="true">→</span>
                  </button>
                </div>
                <div className="absolute bottom-0 right-0 z-10 flex gap-[-8px]">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="w-20 h-28 rounded-lg border border-white/10 shadow-lg overflow-hidden">
                      {mysteryBook && <img src={mysteryBook.image} alt="" className="w-full h-full object-cover" loading="lazy" />}
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative overflow-hidden aspect-[2/3] group flex flex-col cursor-pointer min-w-0" onClick={() => handleGenreToggle('Dark Fantasy')}>
                <div className="absolute inset-0 z-0">
                  {fantasyBook && <img src={fantasyBook.image} alt={fantasyBook.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" loading="lazy" />}
                  <div className="absolute inset-0 bg-[#111015]/78" />
                </div>
                <div className="absolute inset-0 z-10 flex flex-col justify-end p-6 min-w-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111015] border border-white/10 text-[var(--text-meta-size)] font-medium text-[#F8F9F4] mb-4">GENRE</span>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F8F9F4] leading-tight mb-1 line-clamp-1">Fantasy</h3>
                  <button type="button" onClick={(e) => { e.stopPropagation(); handleGenreToggle('Dark Fantasy'); }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${activeGenre === 'Dark Fantasy' ? 'bg-[#5643CC] border border-white/10 text-white' : 'bg-white text-[#070609] hover:bg-[#F8F9F4]'}`}>
                    {activeGenre === 'Dark Fantasy' ? <XIcon className="w-3 h-3" aria-hidden="true" /> : <span className="w-3 h-3" aria-hidden="true">+</span>}
                    <span>{activeGenre === 'Dark Fantasy' ? 'Active' : '+ Add'}</span>
                  </button>
                </div>
              </div>

              <div className="row-span-2 relative overflow-hidden aspect-[2/3] group cursor-pointer min-w-0" onClick={() => { if (mysteryBook) onReadPdf(mysteryBook); }}>
                <div className="absolute inset-0 z-0">
                  {mysteryBook && <img src={mysteryBook.image} alt={mysteryBook.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                </div>
                <div className="absolute inset-0 z-10 flex flex-col justify-end p-6 min-w-0">
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F8F9F4] leading-tight mb-1 line-clamp-2">
                    {mysteryBook?.title || 'Featured Masterpiece'}
                  </h3>
                  <p className="text-[#C7C3D8] text-sm font-medium">{mysteryBook?.author || 'The Athenaeum'}</p>
                  <p className="mt-2 text-[#9E9CAC] text-sm leading-relaxed line-clamp-3">An essential work that defined its genre.</p>
                </div>
              </div>

              <div className="relative overflow-hidden aspect-[2/3] group flex flex-col cursor-pointer min-w-0" onClick={() => { if (featuredBook) onReadPdf(featuredBook); }}>
                <div className="absolute inset-0 z-0 opacity-30">
                  <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 0%, rgba(96,138,128,0.30), #111015 75%)' }} aria-hidden="true" />
                </div>
                <div className="relative z-10 p-6 h-full flex flex-col min-w-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111015] border border-white/10 text-[var(--text-meta-size)] font-medium text-[#F5B942] mb-4">RECOMMENDATION</span>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#F8F9F4] leading-tight mb-2 line-clamp-2 flex-1">{featuredBook?.title || 'Curated Book Showcase'}</h3>
                  <p className="text-[#9E9CAC] text-sm leading-relaxed line-clamp-2 mb-4">Hand-selected for discerning readers.</p>
                  <button type="button" onClick={(e) => { e.stopPropagation(); setBookmarked((prev) => (prev.includes(featuredBook?.id || '') ? prev.filter((x) => x !== featuredBook?.id) : [...prev, featuredBook?.id || ''])); }}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${bookmarked.includes(featuredBook?.id || '') ? 'bg-[#5643CC] text-white border border-white/10' : 'bg-[#6852EB] text-white hover:bg-[#5B46D4]'}`}>
                    {bookmarked.includes(featuredBook?.id || '') ? <XIcon className="w-3 h-3" aria-hidden="true" /> : <span className="w-3 h-3" aria-hidden="true">+</span>}
                    <span>{bookmarked.includes(featuredBook?.id || '') ? 'Bookmarked' : 'Bookmark'}</span>
                  </button>
                </div>
              </div>

              <div className="relative overflow-hidden aspect-[2/3] group cursor-pointer min-w-0" onClick={() => {
                const first = authorList[0];
                if (first) { setActiveGenre(first.name); }
              }}>
                <div className="absolute inset-0 z-0">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#2d2d2d] to-[#1a1a1a]" />
                  <div className="absolute inset-0 bg-[#070609]/55" />
                </div>
                <div className="absolute inset-0 z-10 flex flex-col justify-end p-6 min-w-0">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F8F9F4] leading-tight mb-1 line-clamp-1">Author Spotlight</h3>
                  <p className="text-[#C7C3D8] text-sm font-medium">{authorList[0]?.name || 'Featured Author'}</p>
                  <p className="text-[#9E9CAC] text-sm line-clamp-2 mt-1">{authorList[0]?.count} books in the catalog</p>
                  <button type="button" onClick={(e) => { e.stopPropagation(); const first = authorList[0]; if (first) setActiveGenre(first.name); }}
                    className="absolute bottom-6 right-6 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#070609] text-xs font-bold hover:bg-[#F8F9F4] transition-colors whitespace-nowrap">
                    <span className="w-3 h-3" aria-hidden="true">+</span> Follow
                  </button>
                </div>
              </div>

              <div className="col-span-2 relative overflow-hidden aspect-[2/3] bg-[#111015] border border-white/10 rounded-[28px] group flex flex-col min-w-0" style={{ borderColor: 'rgba(255,255,255,0.10)' }}>
                <div className="absolute inset-0 z-0 opacity-20">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#2d2d2d] to-[#1a1a1a]" />
                  <div className="absolute inset-0 bg-[#070609]/40" />
                </div>
                <div className="relative z-10 p-5 h-full flex flex-col min-w-0">
                  <div className="flex items-center justify-between mb-4 min-w-0">
                    <div className="flex items-center gap-2">
                      <Headphones className="w-4 h-4 text-[#6852EB]" aria-hidden="true" />
                      <span className="font-display text-sm font-bold text-[#F8F9F4] uppercase tracking-wider whitespace-nowrap">Soundscape & Timer</span>
                    </div>
                    <button type="button" className="p-1.5 rounded-full bg-[#1A1821] border border-white/10 text-[#9E9CAC] hover:text-[#F8F9F4] hover:bg-[#1A1821] transition-colors whitespace-nowrap shrink-0">
                      <span className="w-4 h-4" aria-hidden="true">▶</span>
                    </button>
                  </div>
                  <div className="flex gap-2 mb-4">
                    {['Rain on Peaks', 'Fireplace', 'Night Library'].map((label, i) => (
                      <button key={label} type="button" className="px-2.5 py-1 rounded bg-[#1A1821] border border-white/10 text-[var(--text-meta-size)] font-medium text-[#9E9CAC] hover:bg-[#1A1821] hover:text-[#F8F9F4] transition-colors whitespace-nowrap">
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between mb-4 min-w-0">
                    <span className="font-display text-sm font-bold text-[#F8F9F4]">Reading Timer</span>
                    <span className="font-mono text-lg font-bold text-[#F8F9F4] numeric whitespace-nowrap">{timerDisplay}</span>
                  </div>
                  <div className="w-full bg-[#1A1821] rounded-full h-1.5 overflow-hidden mb-3">
                    <div className="h-full bg-[#6852EB] rounded-full" style={{ width: `${((25 * 60 - timerSeconds) / (25 * 60)) * 100}%` }} />
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setTimerActive((prev) => !prev)}
                      className="flex-1 py-2 rounded-full bg-[#6852EB] text-xs font-bold text-white hover:bg-[#5B46D4] transition-colors whitespace-nowrap">
                      {timerActive ? 'Pause' : 'Start'}
                    </button>
                    <button type="button" onClick={() => { setTimerActive(false); setTimerSeconds(25 * 60); }}
                      className="px-3 py-2 rounded-full bg-[#1A1821] border border-white/10 text-xs font-medium text-[#9E9CAC] hover:bg-[#1A1821] hover:text-[#F8F9F4] transition-colors whitespace-nowrap">
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </RevealOnScroll>

          {/* RIGHT SIDEBAR */}
          <RevealOnScroll delay={300} y={40} className="col-span-1 md:col-span-3 lg:col-span-3 min-w-0 w-full">
            <div className="flex flex-col gap-4 min-w-0 w-full">
              <div className="relative overflow-hidden p-6 flex flex-col gap-4 min-h-[320px] rounded-[28px] border bg-[#111015]" style={{ borderColor: 'rgba(255,255,255,0.10)' }}>
                <div className="absolute inset-0 z-0 opacity-20">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#2d2d2d] to-[#1a1a1a]" />
                  <div className="absolute inset-0 bg-[#070609]/40" />
                </div>
                <div className="relative z-10 flex flex-col gap-4">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#F8F9F4] leading-tight">Browse Authors</h3>
                  <div className="flex gap-3">
                    {authorList.slice(0, 3).map((author) => (
                      <div key={author.name} className="relative group cursor-pointer" onClick={() => setActiveGenre(author.name)}>
                        <div className="w-10 h-10 rounded-full border border-white/15 bg-[#111015] flex items-center justify-center shrink-0 relative z-10 mx-auto">
                          <span className="text-[10px] font-bold text-[#9E9CAC]">{author.name.charAt(0).toUpperCase()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button type="button" className="w-full px-4 py-2.5 rounded-full bg-[#6852EB] text-xs font-bold text-white uppercase tracking-wider hover:bg-[#5B46D4] transition-colors whitespace-nowrap shadow-[var(--shadow-violet)]" onClick={() => {
                    const first = authorList[0];
                    if (first) setActiveGenre(first.name);
                  }}>
                    Explore All Authors
                  </button>
                </div>
              </div>

              <div className="relative overflow-hidden p-6 flex flex-col gap-4 min-h-[320px] rounded-[28px] border bg-[#111015]" style={{ borderColor: 'rgba(255,255,255,0.10)' }}>
                <div className="absolute inset-0 z-0 opacity-20">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#2d2d2d] to-[#1a1a1a]" />
                  <div className="absolute inset-0 bg-[#070609]/40" />
                </div>
                <div className="relative z-10 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#F8F9F4] leading-tight">Live Search</h3>
                    <button type="button" onClick={() => { setSearchQuery(''); setSelectedCategory('All Categories'); }}
                      className="text-[var(--text-meta-size)] font-medium text-[#6852EB] hover:text-[#5B46D4] transition-colors whitespace-nowrap">Clear all</button>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9E9CAC] shrink-0" aria-hidden="true">🔍</span>
                    <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search books, authors…" aria-label="Search catalog"
                      className="w-full pl-9 pr-4 py-2.5 rounded-full bg-[#111015] border border-white/10 text-[#F8F9F4] placeholder-[#9E9CAC] text-sm focus:outline-none focus:border-[#6852EB] transition-colors whitespace-nowrap min-w-0" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {categories.slice(0, 6).map((cat) => (
                      <button key={cat} type="button" onClick={() => { setSelectedCategory(cat); }}
                        className={`flex-shrink-0 px-3 py-1.5 rounded-full text-[var(--text-meta-size)] font-medium whitespace-nowrap shrink-0 transition-colors ${selectedCategory === cat || activeGenre === cat ? 'bg-[#5643CC] border border-white/10 text-white shadow-[var(--shadow-raised)]' : 'bg-[#1B1922] border border-white/10 text-[#A19FAD] hover:bg-[#22202A] hover:border-white/20'}`}>
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="relative overflow-hidden p-6 flex flex-col gap-4 min-h-[320px] rounded-[28px] border bg-[#111015]" style={{ borderColor: 'rgba(255,255,255,0.10)' }}>
                <div className="absolute inset-0 z-0 opacity-20">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#2d2d2d] to-[#1a1a1a]" />
                  <div className="absolute inset-0 bg-[#070609]/40" />
                </div>
                <div className="relative z-10 flex flex-col gap-3">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#F8F9F4] leading-tight">Bookmark Queue</h3>
                  {bookmarked.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center">
                      <p className="text-[#9E9CAC] text-sm italic">No bookmarks yet. Save a book to start your queue.</p>
                    </div>
                  ) : (
                    <div className="flex-1 space-y-2 overflow-y-auto max-h-[200px]">
                      {books.filter((b) => bookmarked.includes(b.id)).map((b) => (
                        <div key={b.id} className="flex items-center gap-3 p-2 rounded-xl bg-[#111015] border border-white/10 group">
                          <div className="relative w-8 h-8 shrink-0 rounded overflow-hidden border border-white/10">
                            <img src={b.image} alt={b.title} className="w-full h-full object-cover" loading="lazy" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-[#F8F9F4] line-clamp-1">{b.title}</p>
                            <p className="text-[var(--text-meta-size)] text-[#9E9CAC] italic line-clamp-1">{b.author}</p>
                          </div>
                          <button type="button" onClick={(e) => { e.stopPropagation(); handleToggleBookmark(b.id); }}
                            className="p-1 text-[#9E9CAC] hover:text-[#F5B942] transition-colors whitespace-nowrap shrink-0" aria-label={`Remove ${b.title} from bookmarks`}>
                            <XIcon className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="border-t border-white/10 pt-3">
                    <button type="button" onClick={() => {
                      const first = bookmarked.length > 0 ? books.find((b) => bookmarked.includes(b.id)) : null;
                      if (first) onReadPdf(first);
                    }}
                      className="w-full py-2 rounded-full bg-[#6852EB] text-xs font-bold text-white hover:bg-[#5B46D4] transition-colors whitespace-nowrap" disabled={bookmarked.length === 0}>
                      Read Saved Book
                    </button>
                  </div>
                </div>
              </div>

              <div className="relative overflow-hidden p-6 flex flex-col gap-3 min-h-[320px] rounded-[28px] border bg-[#111015]" style={{ borderColor: 'rgba(255,255,255,0.10)' }}>
                <div className="absolute inset-0 z-0 opacity-20">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#2d2d2d] to-[#1a1a1a]" />
                  <div className="absolute inset-0 bg-[#070609]/40" />
                </div>
                <div className="relative z-10 flex flex-col gap-2">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#F8F9F4] leading-tight">Quick Menu</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: 'Books Collections', color: '#E04F5F', icon: BookOpen },
                      { label: 'Browse Authors', color: '#3B82F6', icon: Users },
                      { label: 'Saved & Offline Shelf', color: '#8B5CF6', icon: Trophy },
                      { label: 'Your Dashboard & Social', color: '#10B981', icon: Users },
                    ].map((item, idx) => (
                      <button key={item.label} type="button" className="flex items-center justify-between p-2.5 rounded-xl bg-[#111015] border border-white/10 text-sm font-medium text-[#F8F9F4] hover:bg-[#1A1821] transition-colors group whitespace-nowrap">
                        <span className="flex items-center gap-2">
                          <div className={`w-5 h-5 rounded-lg bg-[${item.color}]/20 flex items-center justify-center shrink-0`}>
                            <item.icon className={`w-2.5 h-2.5 text-[${item.color}]`} aria-hidden="true" />
                          </div>
                          <span className="line-clamp-1">{item.label}</span>
                        </span>
                        <ChevronRight className="w-3 h-3 text-[#9E9CAC] group-hover:text-[#6852EB] transition-colors" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
};

interface LightBookstoreSectionProps {
  books: Book[];
  featuredBook: Book | undefined;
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
}

const LightBookstoreSection: React.FC<LightBookstoreSectionProps> = ({
  books,
  featuredBook,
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
}) => {
  const filteredBooks = books.filter((b) => {
    const matchesSearch = b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All Categories' || b.category === selectedCategory;
    const matchesFavorites = !showFavoritesOnly || favorites.includes(b.id);
    return matchesSearch && matchesCategory && matchesFavorites;
  });

  return (
    <section className="w-full min-w-0 overflow-x-hidden">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-10 min-w-0">
        <div className="grid grid-cols-[1.618fr_1fr] gap-8 min-w-0">
          <div className="flex flex-col gap-8 min-w-0">
            <div className="relative h-64 rounded-[24px] overflow-hidden border border-[#DCD8CC] bg-[#FFFFFF] shadow-sm">
              <div className="absolute inset-0 bg-gradient-to-t from-[#FFFFFF]/60 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 z-10">
                <span className="inline-block px-3 py-1 rounded-full bg-[#F43F5E]/10 text-xs font-semibold text-[#E04F8A] mb-2 uppercase tracking-wider">
                  Golden Ratio Library
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#141318] leading-tight">Editorial Discovery</h3>
              </div>
            </div>

            <div className="relative overflow-hidden aspect-[1.618/1] bg-[#FFFFFF] border border-[#DCD8CC] rounded-[24px] shadow-sm group">
              <div className="h-full grid grid-cols-[1fr_1.618fr]">
                <div className="relative h-full border-r border-[#DCD8CC]">
                  {featuredBook && <img src={featuredBook.image} alt={featuredBook.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />}
                  <span className="absolute top-4 left-4 z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFFFFF] border border-[#DCD8CC] text-[var(--text-meta-size)] font-medium text-[#141318] shadow-sm">RECOMMENDATION</span>
                </div>
                <div className="h-full flex flex-col p-8 justify-center min-w-0">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#F43F5E]/10 text-xs font-semibold text-[#E04F8A] mb-4 uppercase tracking-wider">Featured Today</span>
                  {featuredBook && (
                    <>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#141318] leading-[1.15] mb-4 line-clamp-3">{featuredBook.title}</h3>
                      <p className="text-[#474552] text-sm font-medium italic mb-4 leading-none">by {featuredBook.author}</p>
                      <div className="flex items-center gap-4 mb-6">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#141318] text-[10px] font-bold text-[#FFFFFF] uppercase tracking-[0.1em]">{featuredBook.category}</span>
                        <span className="text-xs font-medium text-[#474552]">{featuredBook.pageCount} pp • {featuredBook.rating.toFixed(1)} ★</span>
                      </div>
                      <div className="flex gap-3">
                        <button type="button" onClick={() => onReadPdf(featuredBook)}
                          className="flex-1 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141318] text-xs font-bold text-[#FFFFFF] uppercase tracking-wider hover:bg-[#474552] transition-colors whitespace-nowrap">
                          Read Now <span className="w-3 h-3" aria-hidden="true">▶</span>
                        </button>
                        <button type="button" className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border border-[#DCD8CC] text-[#141318] hover:bg-[#141318] hover:text-[#FFFFFF] whitespace-nowrap">
                          Save
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-6 min-w-0">
              <div className="flex flex-wrap gap-2 mb-2">
                {categories.map((cat) => (
                  <button key={cat} type="button" onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${selectedCategory === cat ? 'bg-[#141318] text-[#FFFFFF] shadow-sm' : 'bg-[#F5F4F0] border border-[#DCD8CC] text-[#474552] hover:bg-[#EBE8E0] hover:text-[#141318]'}`}>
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
                      onIssue={() => onIssue(book)}
                      onReturn={onReturn}
                      onReadPdf={onReadPdf}
                      onOpenOracle={onOpenOracle}
                      onUnlockWithCoins={onUnlockWithCoins}
                      onBuyWithRealMoney={onBuyWithRealMoney}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="hidden lg:flex flex-col gap-8 min-w-0">
            <div className="bg-[#FFFFFF] border border-[#DCD8CC] rounded-[24px] p-6 shadow-sm sticky top-24">
              <h3 className="font-display text-lg font-bold text-[#141318] mb-6">Currently Reading</h3>
              <div className="space-y-5">
                {issuedBooks.slice(0, 4).map((ib) => {
                  const bookObj = books.find((b) => b.title === ib.title);
                  const progress = bookObj ? Math.floor(Math.random() * 70) + 20 : 0;
                  return (
                    <div key={ib.bookId || ib.title} className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#141318] line-clamp-1">{bookObj?.title || ib.title}</p>
                          <p className="text-xs text-[#474552] italic">by {bookObj?.author || 'Unknown Author'}</p>
                        </div>
                        <span className="text-xs font-mono font-bold text-[#141318] whitespace-nowrap numeric">{progress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#EBE8E0] rounded-full overflow-hidden">
                        <div className="h-full bg-[#141318] rounded-full" style={{ width: `${progress}%` }} />
                      </div>
                      <button type="button" onClick={() => { if (bookObj) onReadPdf(bookObj); }}
                        className="mt-2 inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#DCD8CC] text-[10px] font-bold text-[#141318] hover:bg-[#141318] hover:text-[#FFFFFF] transition-colors whitespace-nowrap">
                        <span className="w-2.5 h-2.5" aria-hidden="true">▶</span> Resume
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#FFFFFF] border border-[#DCD8CC] rounded-[24px] p-6 shadow-sm">
              <h3 className="font-display text-lg font-bold text-[#141318] mb-4">Ambient Soundscape</h3>
              <button type="button" className="flex items-center gap-3 w-full py-3 rounded-xl border border-[#DCD8CC] bg-[#F5F4F0] text-[#474552] hover:bg-[#EBE8E0] transition-colors whitespace-nowrap">
                <Headphones className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="font-medium">Play Soundscape</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

interface MobileBookstoreSectionProps {
  books: Book[];
  featuredBook: Book | undefined;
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
}

const MobileBookstoreSection: React.FC<MobileBookstoreSectionProps> = ({
  books,
  featuredBook,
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
}) => {
  const filteredBooks = books.filter((b) => {
    const matchesSearch = b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All Categories' || b.category === selectedCategory;
    const matchesFavorites = !showFavoritesOnly || favorites.includes(b.id);
    return matchesSearch && matchesCategory && matchesFavorites;
  });

  const MOBILE_FILTERS = ['All', 'Fiction', 'Mystery', 'Fantasy', 'Sci-Fi'];
  const FILTER_CATEGORY_MAP: Record<string, string> = {
    All: 'All Categories',
    Fiction: 'Dark Fantasy',
    Mystery: 'Classic Mystery',
    Fantasy: 'Dark Fantasy',
    'Sci-Fi': 'Sci-Fi Dystopia',
  };

  const handleFilterPill = (label: string) => {
    setSelectedCategory(FILTER_CATEGORY_MAP[label] || 'All Categories');
  };

  return (
    <section className="w-full min-w-0 overflow-x-hidden">
      <header className="px-4 py-3 border-b sticky top-0 z-[50]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button type="button" onClick={() => {}}
              className="flex items-center gap-2 mt-0.5">
              <span className="text-sm font-bold truncate max-w-[120px] text-[#141318]">Discover</span>
              <span className="w-3 h-3 text-[#474552] shrink-0" aria-hidden="true">→</span>
            </button>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={toggleMode}
              className="p-2 rounded-full border border-[#DCD8CC] text-[#474552] hover:text-[#141318] transition-colors whitespace-nowrap shrink-0">
              <span className="w-4 h-4" aria-hidden="true">{mode === 'light' ? '☾' : '☀'}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="px-4 py-4">
        <div className="relative mb-4">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 shrink-0" style={{ color: '#474552' }} aria-hidden="true">🔍</span>
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search books, authors…" aria-label="Search books"
            className="w-full pl-9 pr-10 py-3 rounded-full border border-[#DCD8CC] text-sm focus:outline-none focus:border-[#141318] transition-colors input" />
        </div>
        <p className="text-xs font-medium uppercase tracking-wider mb-3 text-[#474552]">Categories</p>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {MOBILE_FILTERS.map((filter) => {
            const cat = FILTER_CATEGORY_MAP[filter];
            const isActive = selectedCategory === 'All Categories' ? filter === 'All' : selectedCategory === cat;
            return (
              <button key={filter} type="button" onClick={() => handleFilterPill(filter)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${isActive ? 'bg-[#141318] text-[#FFFFFF] shadow-[0_4px_12px_rgba(20,19,24,0.12)]' : 'bg-[#FFFFFF] border border-[#DCD8CC] text-[#474552] hover:bg-[#EBE8E0] hover:text-[#141318]'}`}>
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 pb-24 flex-1">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 rounded-[16px] p-3.5 overflow-hidden flex flex-col md:flex-row gap-3 group cursor-pointer border border-[#DCD8CC] bg-[#FFFFFF]" onClick={() => { if (featuredBook) onReadPdf(featuredBook); }}>
            <div className="relative aspect-[2/3] w-24 md:w-32 shrink-0 rounded-[8px] overflow-hidden border border-[#DCD8CC]">
              {featuredBook && <img src={featuredBook.image} alt={featuredBook.title} className="w-full h-full object-cover" loading="lazy" />}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-sm leading-tight line-clamp-2 mb-1 text-[#141318]">{featuredBook?.title || 'Trending Now'}</h3>
              <p className="text-[12px] italic line-clamp-1 mb-3 text-[#474552]">by {featuredBook?.author || 'The Athenaeum'}</p>
              <button type="button" onClick={(e) => { e.stopPropagation(); if (featuredBook) onReadPdf(featuredBook); }}
                className="w-full py-2 rounded-[8px] bg-[#141318] text-xs font-bold text-[#FFFFFF] text-center hover:bg-[#474552] transition-colors whitespace-nowrap">
                Read Now
              </button>
            </div>
          </div>
        </div>
      </div>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[60] border-t border-[#DCD8CC]">
        <div className="max-w-sm mx-auto px-4 flex justify-around items-center py-3 bg-[#FFFFFF]/90 backdrop-blur-md">
          <button type="button" className="flex flex-col items-center gap-1 p-2 text-[10px] shrink-0 transition-colors whitespace-nowrap" aria-label="Home">
            <span className="w-5 h-5 shrink-0" aria-hidden="true">🏠</span>
            <span className="font-medium whitespace-nowrap" style={{ color: '#141318' }}>Home</span>
          </button>
          <button type="button" className="flex flex-col items-center gap-1 p-2 text-[10px] shrink-0 transition-colors whitespace-nowrap" aria-label="Library">
            <span className="w-5 h-5 shrink-0" aria-hidden="true">📚</span>
            <span className="font-medium whitespace-nowrap" style={{ color: '#474552' }}>Library</span>
          </button>
          <button type="button" className="flex flex-col items-center gap-1 p-2 text-[10px] shrink-0 transition-colors whitespace-nowrap" aria-label="Saved">
            <span className="w-5 h-5 shrink-0" aria-hidden="true">⭐</span>
            <span className="font-medium whitespace-nowrap" style={{ color: '#474552' }}>Saved</span>
          </button>
        </div>
      </nav>
    </section>
  );
};
