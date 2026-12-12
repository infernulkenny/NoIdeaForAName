import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Search, Heart, Shield, CreditCard, MoreHorizontal, Moon, Star,
} from 'lucide-react';
import { Book, IssuedBook, UserAccount } from '../types';
import { useTheme } from '../themes/ThemeContext';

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

const RAREITY_COLORS: Record<string, string> = {
  Common: '#6b7280',
  Rare: '#a78bfa',
  Epic: '#f472b6',
  Mythic: '#fbbf24',
  Exotic: '#ef4444',
};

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
  const { theme } = useTheme();
  const searchRef = useRef<HTMLInputElement>(null);

  const surface = `rgba(255,255,255,0.03)`;

  // Focus search input when category changes
  useEffect(() => {
    searchRef.current?.focus();
  }, [selectedCategory]);

  const isIssued = (title: string) => issuedBooks.some((b) => b.title === title);
  const isPremiumLocked = (book: Book) =>
    book.premium && (!user || user.discountRate === 1.0);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">

      {/* ─── Daily Oracle Quote ─── */}
      <div className="px-2">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-[#1a102e] to-[#0f081a] p-4 md:p-6 shadow-xl shadow-purple-900/30 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Moon className="w-6 h-6 text-purple-400 animate-pulse" />
              <div>
                <p className="text-[10px] font-mono text-purple-400/70 uppercase tracking-wider">
                  Daily Oracle Reading
                </p>
                <p className="text-purple-200 font-serif text-lg md:text-xl italic leading-relaxed">
                  "{getDailyQuote().text}"
                </p>
                <p className="text-xs font-mono text-purple-400 mt-1">{getDailyQuote().author}</p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="text-xs font-mono text-amber-300">
                ✨ Return tomorrow for a new prophecy
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ─── Hero Banner ─── */}
      <div className="relative px-2">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative rounded-3xl overflow-hidden border border-[#2a1a1a] bg-black/40 backdrop-blur-md shadow-xl min-h-[160px] flex items-center"
          style={{
            background: `linear-gradient(135deg, ${theme.colors.bgHeader}, ${theme.colors.bgBase})`,
          }}
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-transparent via-[#8b0000]/10 to-transparent -z-10 blur-[60px]" />
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
          <div className="relative z-10 px-6 sm:px-10 py-8 flex flex-col lg:flex-row lg:items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl border border-[#8b0000]/40 bg-[#050505] flex items-center justify-center shadow-lg shadow-[#7b1f2e]/20">
                <BookOpen className="w-6 h-6" style={{ color: theme.colors.primary }} />
              </div>
              <div>
                <h2 className="font-cinzel text-xl lg:text-2xl tracking-[0.18em] uppercase font-light text-[#eaddca]">
                  The Archives
                </h2>
                <p className="font-garamond italic text-xs text-[#8a8278] mt-0.5">
                  Forbidden tomes &amp; silent scholars
                </p>
              </div>
            </div>

            <div className="flex-1 max-w-md relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b6366]" />
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search titles, authors, or themes…"
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#2a1a1a] bg-black/60 text-[#eaddca] placeholder-[#5a545c] text-sm font-mono focus:outline-none focus:border-[#8b0000] focus:ring-1 focus:ring-[#8b0000] transition-all"
                style={{ color: theme.colors.textPrimary }}
              />
            </div>
          </div>
        </motion.div>

        <div className="mt-4 h-1 w-full bg-gradient-to-r from-transparent via-[#8b0000]/30 to-transparent" />
      </div>

      {/* ─── Category Pills ─── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="flex-shrink-0 font-mono text-[10px] text-[#7a7a7a] uppercase tracking-widest ml-[1px]">Browse by Realm</span>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full whitespace-nowrap border text-xs font-mono tracking-wider uppercase transition-all ${selectedCategory === cat
              ? `bg-[#8b0000] text-white border-[#8b0000] shadow-lg shadow-[#7b1f2e]/25`
              : `bg-white/5 text-[#7a7a7a] border-[#2a1a1a] hover:bg-white/10 hover:border-[#8b0000]/50 hover:text-white`
            }`}
          >
            {cat}
          </button>
        ))}
        {showFavoritesOnly && (
          <button
            onClick={() => setShowFavoritesOnly(false)}
            className="flex-shrink-0 px-4 py-1.5 rounded-full bg-rose-950/40 border border-rose-600/50 text-rose-300 text-xs font-mono uppercase tracking-wider hover:bg-rose-950/60 transition flex items-center gap-2"
          >
            <Heart className="w-3 h-3 fill-rose-400" />
            <span>Clear Favorites</span>
          </button>
        )}
      </div>

      {books.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center rounded-3xl border-2 border-dashed border-[#2a1a1a] bg-black/20">
          <BookOpen className="mb-4 w-16 h-16 text-[#2a1a1a]" />
          <h3 className="font-cinzel text-lg text-[#eaddca] mb-2">The shelves are silent here.</h3>
          <p className="font-mono text-xs text-[#7a7a7a] max-w-xs mb-6">
            No manuscripts match your search or favorite criteria. Try another realm or clear the favorites filter.
          </p>
          <button
            onClick={() => setSearchQuery('')}
            className="px-5 py-2 rounded-xl border border-[#2a1a1a] text-xs font-mono font-bold text-[#eaddca] hover:bg-[#8b0000] hover:text-white transition"
          >
            Reset Search
          </button>
        </div>
      ) : (
        <AnimatePresence>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {books.map((book, idx) => {
              const issued = issuedBooks.find((i) => i.title === book.title);
              const isFav = favorites.includes(book.id);
              const locked = isPremiumLocked(book);
              const rarityColor = RAREITY_COLORS[book.rarity ?? 'Common'] ?? theme.colors.primary;
              return (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: idx * 0.04 }}
                  whileHover={{ y: -4 }}
                  className="relative group cursor-pointer"
                >
                  <div
                    className="relative overflow-hidden rounded-2xl border border-[#2a1a1a] bg-black/60 backdrop-blur-sm shadow-lg shadow-black/40 transition-all duration-300 group-hover:border-[#8b0000]/60 group-hover:shadow-[#7b1f2e]/20"
                    style={{
                      background: `linear-gradient(145deg, ${surface}, rgba(0,0,0,0.3))`,
                    }}
                  >
                    {/* Cover */}
                    <div className="relative aspect-[2/3] overflow-hidden bg-[#050505]">
                      <img
                        src={book.image}
                        alt={book.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x450/0a090e/eaddca?text=Tome';
                        }}
                      />
                      <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider shadow-inner"
                        style={{
                          background: `${rarityColor}20`,
                          border: `1px solid ${rarityColor}60`,
                          color: rarityColor,
                        }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
                        {book.rarity}
                      </div>
                      {book.premium && (
                        <div className="absolute top-3 right-3 z-10">
                          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider shadow-inner"
                            style={{ background: '#ef444420', border: '1px solid #ef444460', color: '#fca5a5' }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444] opacity-80" />
                            Premium
                          </div>
                        </div>
                      )}
                      <button
                        onClick={(e) => { e.stopPropagation(); onToggleFavorite(book.id); }}
                        className={`absolute top-3 right-3 z-20 w-8 h-8 rounded-full flex items-center justify-center transition-all ${isFav
                          ? 'bg-[#8b0000] text-white shadow-lg shadow-[#7b1f2e]/30'
                          : 'bg-white/10 border border-white/10 text-[#e5e5e5] hover:bg-[#8b0000] hover:text-white'
                        }`}
                      >
                        <Heart className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="font-cinzel text-sm font-light leading-tight line-clamp-2 text-[#eaddca] group-hover:text-amber-300 transition-colors">
                          {book.title}
                        </h3>
                        {locked && (
                          <div className="w-6 h-6 rounded-full bg-[#ef4444]/20 border border-[#ef4444]/40 flex items-center justify-center text-[9px] text-[#fca5a5]">
                            <CreditCard className="w-3 h-3" />
                          </div>
                        )}
                      </div>
                      <p className="font-mono text-[10px] text-[#7a7a7a] leading-tight">
                        {book.author}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Shield className="w-3 h-3 text-[#7a7a7a]" />
                          <span className="font-mono text-[10px] text-[#7a7a7a]">{book.pageCount} pp.</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="font-mono text-[10px] font-bold text-amber-300">{book.rating.toFixed(1)}</span>
                          <span className="w-1 h-1 rounded-full bg-amber-500/40" />
                          <span className="font-mono text-[10px] text-[#5a545c]">{book.category}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action footer */}
                    <div className="px-4 pb-4 border-t border-white/5 flex items-center justify-between gap-2">
                      <button
                        onClick={() => onReadPdf(book)}
                        disabled={!user || (locked && !issued)}
                        className={`flex-1 py-2.5 rounded-xl border border-[#2a1a1a] text-xs font-mono font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-all ${!user || (locked && !issued)
                          ? 'bg-white/5 text-[#5a545c]'
                          : 'bg-[#8b0000] text-white hover:bg-[#a00000] shadow-lg shadow-[#7b1f2e]/20'
                        }`}
                      >
                        {issued ? 'Return' : user && locked ? 'Unlock' : 'Read'}
                      </button>
                      <button
                        onClick={() => onOpenOracle(book)}
                        className="w-9 h-9 rounded-xl border border-[#2a1a1a] bg-white/5 text-[#7a7a7a] hover:bg-white/10 hover:text-white transition flex items-center justify-center"
                        title="Ask the Oracle"
                      >
                        <MoreHorizontal className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {book.premium && user && user.discountRate === 1.0 && !issued && (
                    <div className="mt-2 px-4 py-3 rounded-2xl border border-[#ef4444]/30 bg-[#ef4444]/10 flex items-center gap-3 animate-in fade-in zoom-in duration-300">
                      <CreditCard className="w-4 h-4 text-[#fca5a5]" />
                      <div className="flex-1">
                        <p className="text-[10px] font-mono text-[#fca5a5] uppercase tracking-wider">Premium Tome</p>
                        <p className="text-xs text-[#eaddca]">Unlock with Obsidian Coins or real purchase</p>
                      </div>
                      <button
                        onClick={() => onBuyWithRealMoney(book)}
                        className="px-3 py-1.5 rounded-lg border border-[#ef4444]/50 text-[10px] font-mono font-bold text-[#fca5a5] hover:bg-[#ef4444]/20 transition"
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
