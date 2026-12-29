import React from 'react';
import {
  Star, Users, BookOpen, ChevronRight, Play, User as UserIcon, Crown, Clock,
} from 'lucide-react';
import { Book, UserAccount } from '../types';
import { BookCard } from './BookCard';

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
}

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
}) => {
  const featuredBook = books[0];
  const genreBooks = books.filter((b) => b.category === 'Dark Fantasy' || b.category === 'Sci-Fi Dystopia');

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
    return { ...ib, bookObj, progress: Math.floor(Math.random() * 80) + 20 };
  });

  return (
    <section className="w-full min-w-0 bg-[#F9F8F6] text-[#161519]">
      {/* Light Mode Golden Ratio Layout (>=1024px) */}
      <div className="max-w-[1440px] mx-auto px-6 py-12">
        <div className="grid grid-cols-[1.618fr_1fr] gap-8 min-w-0">
          {/* Major Column (61.8% — Left) */}
          <div className="flex flex-col gap-8 min-w-0">
            {/* 1. Golden Ratio Featured Book Hero */}
            <div className="aspect-[1.618/1] bg-[#FFFFFF] border border-[#E6E3DC] rounded-[24px] overflow-hidden shadow-sm relative group">
              <div className="h-full grid grid-cols-[1fr_1.618fr]">
                {/* Cover side */}
                <div className="relative h-full border-r border-[#E6E3DC]">
                  {featuredBook && (
                    <img
                      src={featuredBook.image}
                      alt={featuredBook.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  )}
                  <span className="absolute top-4 left-4 z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFFFFF] border border-[#E6E3DC] text-[var(--text-meta-size)] font-medium text-[#5C5A66] shadow-sm">
                    RECOMMENDATION
                  </span>
                </div>
                {/* Editorial side */}
                <div className="h-full flex flex-col p-8 justify-center min-w-0">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#F5E6D3] text-xs font-semibold text-[#7A4A17] mb-4 uppercase tracking-wider">
                    Featured Today
                  </span>
                  {featuredBook && (
                    <>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#161519] leading-[1.15] mb-4 line-clamp-3">
                        {featuredBook.title}
                      </h3>
                      <p className="text-[#5C5A66] text-sm font-medium italic mb-4 leading-none">
                        by {featuredBook.author}
                      </p>
                      <div className="flex items-center gap-4 mb-6">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#161519] text-[10px] font-bold text-[#F9F8F6] uppercase tracking-[0.1em]">
                          {featuredBook.category}
                        </span>
                        <span className="text-xs font-medium text-[#5C5A66]">
                          {featuredBook.pageCount} pp • {featuredBook.rating.toFixed(1)} ★
                        </span>
                        <span className="text-xs font-medium text-[#5C5A66]">
                          ~{Math.ceil(featuredBook.pageCount / 2)} min read
                        </span>
                      </div>
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E1D24] text-xs font-bold text-[#F9F8F6] uppercase tracking-wider hover:bg-[#000000] transition-colors"
                      >
                        Read Now <Play className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </>
                  )}
                  {!featuredBook && (
                    <div className="h-full flex items-center justify-center">
                      <p className="text-[#5C5A66] italic">No featured tome available.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Curated Catalog Grid */}
            <div className="flex flex-col gap-6 min-w-0">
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
            </div>
          </div>

          {/* Minor Column (38.2% — Right Sticky Rail) */}
          <div className="hidden lg:flex flex-col gap-8 min-w-0">
            {/* 1. Currently Reading & Progress Tracker */}
            <div className="bg-[#FFFFFF] border border-[#E6E3DC] rounded-[24px] p-6 shadow-sm sticky top-24">
              <h3 className="font-display text-lg font-bold text-[#161519] mb-6">Currently Reading</h3>
              <div className="space-y-5">
                {activeBooks.length > 0 ? (
                  activeBooks.map((ab) => (
                    <div key={ab.bookId || ab.title} className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#161519] line-clamp-1">
                            {ab.bookObj?.title || ab.title}
                          </p>
                          <p className="text-xs text-[#5C5A66] italic">
                            by {ab.bookObj?.author || 'Unknown Author'}
                          </p>
                        </div>
                        <span className="text-xs font-mono font-bold text-[#161519] whitespace-nowrap">
                          {ab.progress}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-[#ECEAE4] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#161519] rounded-full transition-all duration-500"
                          style={{ width: `${ab.progress}%` }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-[#5C5A66] text-sm italic text-center py-4">
                    No active reading sessions. Start a book to track your progress.
                  </p>
                )}
              </div>
            </div>

            {/* 2. Curated Collections & Authors Index */}
            <div className="bg-[#FFFFFF] border border-[#E6E3DC] rounded-[24px] p-6 shadow-sm">
              <h3 className="font-display text-lg font-bold text-[#161519] mb-6">Curated Collections</h3>
              <div className="space-y-4">
                {categories.slice(0, 6).map((cat) => (
                  <div key={cat} className="flex items-center justify-between gap-3 border-b border-[#ECEAE4] pb-3 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full border border-[#ECEAE4] bg-[#F9F8F6] flex items-center justify-center shrink-0">
                        <span className="text-[10px] font-bold text-[#5C5A66]">{cat.charAt(0)}</span>
                      </div>
                      <span className="text-sm font-medium text-[#161519] line-clamp-1">
                        {cat} <span className="font-mono text-xs text-[#5C5A66]">({categoryCounts[cat] || 0})</span>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className="text-xs font-medium text-[#7A4A17] hover:text-[#1E1D24] transition-colors"
                    >
                      Explore
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
