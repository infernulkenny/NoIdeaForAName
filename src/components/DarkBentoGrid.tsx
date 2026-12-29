import React from 'react';
import {
  Star, Users, BookOpen, ChevronRight, Play, User as UserIcon, Crown,
} from 'lucide-react';
import { Book, UserAccount } from '../types';
import { BookCard } from './BookCard';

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
}) => {
  const featuredBook = books[0];
  const genreBooks = books.filter((b) => b.category === 'Science Fiction' || b.category === 'Dark Fantasy');
  const fantasyBook = books.find((b) => b.category === 'Dark Fantasy');
  const sciFiBook = books.find((b) => b.category === 'Sci-Fi Dystopia');
  const authorBook = books.find((b) => b.author);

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

  return (
    <section className="w-full min-w-0 bg-[#070609] text-[#F8F9F4]">
      {/* Dark-Mode Bento Grid (>=1024px) */}
      <div className="max-w-[1440px] mx-auto px-6 py-12">
        <div className="grid grid-cols-12 gap-4">
          {/* Left Column (col-span-3) */}
          <div className="col-span-3 flex flex-col gap-4 min-w-0">
            {/* 1. Featured Book Showcase Card */}
            <div className="bento-card relative overflow-hidden aspect-[2/3] group">
              <div
                className="absolute inset-0 z-0"
                style={{
                  background: 'radial-gradient(circle at 50% 0%, rgba(217,146,48,0.32), #111015 75%)',
                }}
                aria-hidden="true"
              />
              <div className="relative z-10 p-6 h-full flex flex-col">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111015] border border-white/10 text-[var(--text-meta-size)] font-medium text-[#F5B942] mb-4">
                  RECOMMENDATION
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F8F9F4] leading-tight mb-2 line-clamp-2">
                  {featuredBook?.title || 'Featured Book'}
                </h3>
                <p className="text-[#9E9CAC] text-sm leading-relaxed line-clamp-2 mb-4 flex-1">
                  {featuredBook?.description || 'A timeless masterpiece waiting to be discovered in the Athenaeum.'}
                </p>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#6852EB] text-xs font-bold text-white hover:bg-[#5B46D4] transition-colors"
                >
                  Read Now <Play className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 2. Genre Photo Card (Science Fiction) */}
            <div className="bento-card relative overflow-hidden aspect-[2/3] group cursor-pointer" onClick={() => setSelectedCategory('Sci-Fi Dystopia')}>
              {sciFiBook && (
                <div className="absolute inset-0 z-0">
                  <img src={sciFiBook.image} alt={sciFiBook.title} className="w-full h-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-black/60" />
                </div>
              )}
              <div className="absolute inset-0 z-10 flex flex-col justify-end p-6">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111015] border border-white/10 text-[var(--text-meta-size)] font-medium text-[#F8F9F4] mb-4">
                  GENRE
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F8F9F4] leading-tight mb-1 line-clamp-1">
                  Science Fiction
                </h3>
                <p className="text-[#9E9CAC] text-sm line-clamp-2">
                  Explore the frontiers of tomorrow with the greatest speculative fiction ever written.
                </p>
                <button
                  type="button"
                  className="absolute bottom-6 right-6 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#070609] text-xs font-bold hover:bg-[#F8F9F4] transition-colors"
                >
                  + Add <Play className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 3. Editorial Quote Card */}
            <div className="bento-card relative overflow-hidden aspect-[2/3] flex flex-col">
              <div
                className="absolute inset-0 z-0 opacity-30"
                style={{
                  background: 'radial-gradient(circle at 50% 0%, rgba(92,75,224,0.45), #121024 80%)',
                }}
                aria-hidden="true"
              />
              <div className="relative z-10 p-6 h-full flex flex-col items-center text-center">
                <p className="font-display italic text-lg sm:text-xl text-[#F8F9F4] leading-relaxed mb-6 line-clamp-4">
                  "A book is a dream that you hold in your hands."
                </p>
                <div className="w-8 h-[1px] bg-[#F5B942] mx-auto mb-4" />
                <div className="flex items-center justify-center gap-1 text-[#F5B942]">
                  <Star className="w-4 h-4 fill-[#F5B942]" aria-hidden="true" />
                  <Star className="w-4 h-4 fill-[#F5B942]" aria-hidden="true" />
                  <Star className="w-4 h-4 fill-[#F5B942]" aria-hidden="true" />
                  <Star className="w-4 h-4 fill-[#F5B942]" aria-hidden="true" />
                  <Star className="w-4 h-4 fill-[#F5B942]" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>

          {/* Center Showcase (col-span-6) */}
          <div className="col-span-6 grid grid-cols-2 gap-4 min-w-0">
            {/* 1. Wide Collection Banner (col-span-2) */}
            <div className="col-span-2 bento-card relative overflow-hidden aspect-[16/9] group flex items-end">
              <div
                className="absolute inset-0 z-0"
                style={{
                  background: 'linear-gradient(to bottom, #242329, #0E0D12)',
                }}
                aria-hidden="true"
              />
              <div className="relative z-10 p-6 w-full">
                <div className="flex items-center gap-2 mb-3">
                  <Play className="w-4 h-4 text-[#6852EB]" aria-hidden="true" />
                  <span className="text-xs font-bold text-[#F8F9F4] uppercase tracking-wider">Best of crime and mystery</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F8F9F4] leading-tight mb-4 line-clamp-2">
                  Best of crime and mystery books
                </h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#6852EB] text-xs font-bold text-white hover:bg-[#5B46D4] transition-colors"
                  >
                    Explore Books <ChevronRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
              {/* 3 fanned book covers bleeding off bottom-right */}
              <div className="absolute bottom-0 right-0 z-10 flex gap-[-8px]">
                {[0, 1, 2].map((i) => (
                  <img
                    key={i}
                    src="https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg"
                    alt=""
                    className="w-20 h-28 object-cover rounded-lg border border-white/10 shadow-lg"
                    aria-hidden="true"
                    loading="lazy"
                  />
                ))}
              </div>
            </div>

            {/* 2. Genre Photo Card (Fantasy) */}
            <div className="bento-card relative overflow-hidden aspect-[2/3] group cursor-pointer" onClick={() => setSelectedCategory('Dark Fantasy')}>
              {fantasyBook && (
                <div className="absolute inset-0 z-0">
                  <img src={fantasyBook.image} alt={fantasyBook.title} className="w-full h-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-black/60" />
                </div>
              )}
              <div className="absolute inset-0 z-10 flex flex-col justify-end p-6">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111015] border border-white/10 text-[var(--text-meta-size)] font-medium text-[#F8F9F4] mb-4">
                  GENRE
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F8F9F4] leading-tight mb-1 line-clamp-1">
                  Fantasy
                </h3>
                <button
                  type="button"
                  className="absolute bottom-6 right-6 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#070609] text-xs font-bold hover:bg-[#F8F9F4] transition-colors"
                >
                  + Add <Play className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 3. Tall Full-Bleed Feature Book Card (row-span-2) */}
            <div className="row-span-2 bento-card relative overflow-hidden aspect-[2/3] group cursor-pointer">
              {authorBook && (
                <div className="absolute inset-0 z-0">
                  <img src={authorBook.image} alt={authorBook.title} className="w-full h-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                </div>
              )}
              <div className="absolute inset-0 z-10 flex flex-col justify-end p-6">
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F8F9F4] leading-tight mb-1 line-clamp-2">
                  {authorBook?.title || 'Featured Masterpiece'}
                </h3>
                <p className="text-[#C7C3D8] text-sm font-medium">{authorBook?.author || 'The Athenaeum'}</p>
                <p className="mt-2 text-[#9E9CAC] text-sm leading-relaxed line-clamp-3">
                  An essential work that defined its genre, now available in your digital library.
                </p>
              </div>
            </div>

            {/* 4. Tall Book Showcase Card */}
            <div className="bento-card relative overflow-hidden aspect-[2/3] group flex flex-col">
              <div
                className="absolute inset-0 z-0 opacity-30"
                style={{
                  background: 'radial-gradient(circle at 50% 0%, rgba(96,138,128,0.30), #111015 75%)',
                }}
                aria-hidden="true"
              />
              <div className="relative z-10 p-6 h-full flex flex-col">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111015] border border-white/10 text-[var(--text-meta-size)] font-medium text-[#F5B942] mb-4">
                  RECOMMENDATION
                </span>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#F8F9F4] leading-tight mb-2 line-clamp-2 flex-1">
                  Curated Book Showcase
                </h3>
                <p className="text-[#9E9CAC] text-sm leading-relaxed line-clamp-2 mb-4">
                  Hand-selected for discerning readers who appreciate literary craftsmanship.
                </p>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#6852EB] text-xs font-bold text-white hover:bg-[#5B46D4] transition-colors"
                >
                  Read Now <Play className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 5. Author Spotlight Photo Card */}
            <div className="bento-card relative overflow-hidden aspect-[2/3] group cursor-pointer">
              <div
                className="absolute inset-0 z-0"
                style={{
                  background: 'linear-gradient(135deg, rgba(217,146,48,0.4), rgba(92,75,224,0.2))',
                }}
                aria-hidden="true"
              />
              <div className="absolute inset-0 z-10 flex flex-col justify-end p-6">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F8F9F4] leading-tight mb-1 line-clamp-1">
                  Author Spotlight
                </h3>
                <p className="text-[#C7C3D8] text-sm font-medium">Featured Author</p>
                <p className="text-[#9E9CAC] text-sm line-clamp-2 mt-1">
                  Explore the complete works of our featured author this month.
                </p>
                <button
                  type="button"
                  className="absolute bottom-6 right-6 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#070609] text-xs font-bold hover:bg-[#F8F9F4] transition-colors"
                >
                  + Add <Play className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Sidebar (col-span-3) */}
          <div className="col-span-3 flex flex-col gap-4 min-w-0">
            {/* 1. Browse Authors Card */}
            <div className="bento-card p-6 flex flex-col gap-4">
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#F8F9F4] leading-tight">Browse Authors</h3>
              <div className="flex gap-3">
                {['raven', 'gargoyle', 'phantom'].map((kind, i) => (
                  <div key={kind} className="relative group">
                    <div className="w-10 h-10 rounded-full border border-white/15 bg-[#111015] flex items-center justify-center shrink-0 relative z-10">
                      <span className="text-[10px] font-bold text-[#9E9CAC]">{kind.charAt(0).toUpperCase()}</span>
                    </div>
                    <p className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[var(--text-meta-size)] text-[#9E9CAC] whitespace-nowrap">
                      Author {i + 1}
                    </p>
                    <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs font-medium text-[#F8F9F4]">
                      12 books
                    </span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="w-full px-4 py-2.5 rounded-full bg-[#6852EB] text-xs font-bold text-white uppercase tracking-wider hover:bg-[#5B46D4] transition-colors"
              >
                Explore All Authors
              </button>
            </div>

            {/* 2. Recent Search & Tag Cloud Card */}
            <div className="bento-card p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#F8F9F4] leading-tight">Recent Search</h3>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-[var(--text-meta-size)] font-medium text-[#6852EB] hover:text-[#5B46D4] transition-colors"
                >
                  Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.slice(0, 6).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex-shrink-0 px-3 py-1.5 rounded-full text-[var(--text-meta-size)] font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === cat
                        ? 'bg-[#5643CC] border border-white/10 text-white shadow-[var(--shadow-raised)]'
                        : 'bg-[#1B1922] border border-white/10 text-[#A19FAD] hover:bg-[#22202A] hover:border-white/20'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Quick Menu Card */}
            <div className="bento-card p-6 flex flex-col gap-3">
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#F8F9F4] leading-tight">Quick Menu</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Books Collections', color: '#E04F5F', icon: BookOpen },
                  { label: 'Browse Authors', color: '#3B82F6', icon: Users },
                  { label: 'Downloaded Books', color: '#8B5CF6', icon: Crown },
                  { label: 'Your Dashboard', color: '#10B981', icon: UserIcon },
                ].map((item, idx) => (
                  <button
                    key={item.label}
                    type="button"
                    className="flex items-center justify-between p-3 rounded-xl bg-[#111015] border border-white/10 text-sm font-medium text-[#F8F9F4] hover:bg-[#1A1821] transition-colors group"
                  >
                    <span className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-lg bg-[${item.color}]/20 flex items-center justify-center shrink-0`}>
                        <item.icon className={`w-3 h-3 text-[${item.color}]`} aria-hidden="true" />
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

        {/* Full Searchable Shelf Below Bento */}
        <div className="mt-12">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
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
        </div>
      </div>
    </section>
  );
};
