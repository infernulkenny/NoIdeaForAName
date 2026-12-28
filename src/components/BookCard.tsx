import React from 'react';
import { Book, IssuedBook, UserAccount } from '../types';
import { BookOpen, Download, Sparkles, CheckCircle2, AlertTriangle, Lock, ShieldCheck, FileText, Heart } from 'lucide-react';

interface BookCardProps {
  book: Book;
  issuedBook?: IssuedBook;
  user: UserAccount | null;
  isFavorite?: boolean;
  isUnlocked?: boolean;
  onToggleFavorite?: (bookId: string) => void;
  onIssue: (book: Book) => void;
  onReturn: (bookTitle: string) => void;
  onReadPdf: (book: Book) => void;
  onOpenOracle: (book: Book) => void;
  onUnlockWithCoins?: (book: Book, cost: number) => void;
  onBuyWithRealMoney?: (book: Book) => void;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  issuedBook,
  user,
  isFavorite = false,
  isUnlocked = false,
  onToggleFavorite,
  onIssue,
  onReturn,
  onReadPdf,
  onOpenOracle,
  onUnlockWithCoins,
  onBuyWithRealMoney,
}) => {
  const isIssued = !!issuedBook;
  const globalDiscountRate = user ? user.discountRate : 1.0;
  const rngRate = user?.rngBookDiscounts ? user.rngBookDiscounts[book.id] : undefined;
  const hasRngDiscount = rngRate !== undefined;
  const effectiveDiscountRate = hasRngDiscount ? Math.min(globalDiscountRate, rngRate) : globalDiscountRate;

  const calculatedPrice = Math.max(49, Math.round(book.price * effectiveDiscountRate));
  const coinCost = Math.max(10, Math.round(100 * effectiveDiscountRate));
  const hasUserUnlocked = isUnlocked || (user?.unlockedBookIds || []).includes(book.id);
  const isPremiumLocked = book.premium && !hasUserUnlocked;

  const getRarityBadge = () => {
    switch (book.rarity) {
      case 'Exotic':
        return { text: '🔴 EXOTIC', class: 'bg-red-950/90 border-red-500 text-red-200 villain-glow-red' };
      case 'Mythic':
        return { text: '🟡 MYTHIC', class: 'bg-amber-950/90 border-amber-400 text-amber-200' };
      case 'Epic':
        return { text: '💜 EPIC', class: 'bg-purple-950/90 border-purple-500 text-purple-200' };
      case 'Rare':
        return { text: '🔵 RARE', class: 'bg-blue-950/90 border-blue-500 text-blue-200' };
      default:
        return { text: '⚪ COMMON', class: 'bg-slate-950/90 border-slate-600 text-slate-300' };
    }
  };

  const rarityBadge = getRarityBadge();

  let isOverdue = false;
  let overdueDays = 0;
  let penalty = 0;

  if (issuedBook) {
    const today = new Date();
    const due = new Date(issuedBook.dueDate);
    if (today > due) {
      isOverdue = true;
      overdueDays = Math.floor((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
      penalty = overdueDays * 100; // ₹100 per day penalty as in original code
    }
  }

  const handleDownloadPdf = (e: React.MouseEvent) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = book.pdfUrl;
    link.target = '_blank';
    link.download = `${book.title.replace(/[^a-zA-Z0-0]/g, '_')}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="neumorphism rounded-none overflow-hidden flex flex-col justify-between h-full border border-[var(--border)] bg-[var(--card)] hover:border-[var(--accent)] transition-all duration-[var(--transition-base)] group">
      <div>
        {/* Cover Image & Badges */}
        <div className="relative h-56 w-full overflow-hidden bg-[var(--bg-base)]">
          <img
            src={book.image}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-80 group-hover:opacity-100"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--border-subtle)] via-transparent to-transparent" />

          {/* Category & Rarity Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
            <span className={`px-2 py-0.5 rounded-none text-[10px] font-mono uppercase tracking-wider font-bold border ${rarityBadge.class}`}>
              {rarityBadge.text}
            </span>
            <span className="px-2.5 py-0.5 rounded-none text-[10px] font-mono uppercase tracking-wider font-semibold bg-[var(--border-subtle)] border border-[var(--border)] text-[var(--text-muted)]">
              {book.category}
            </span>
            {hasRngDiscount && (
              <span className="px-2.5 py-0.5 rounded-none text-[10px] font-mono uppercase tracking-wider font-extrabold bg-gradient-to-r from-purple-900 to-indigo-900 border border-purple-400 text-purple-200 shadow-md animate-pulse">
                🎲 RNG DISCOUNT ACTIVE
              </span>
            )}
            {book.premium && (
              <span className={`px-2.5 py-0.5 rounded-none text-[10px] font-mono uppercase tracking-wider font-bold border flex items-center gap-1 ${hasUserUnlocked
                ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                : 'bg-[var(--accent)] border-[var(--accent)] text-white'
                }`}>
                {hasUserUnlocked ? '🔓 Unlocked' : '🔒 Premium'}
              </span>
            )}
          </div>

          {/* Top Right Badges: Favorite + Rating */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            {onToggleFavorite && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(book.id);
                }}
                className={`p-1 rounded-none border transition ${isFavorite
                  ? 'bg-rose-950/80 border-rose-600 text-rose-400'
                  : 'bg-[var(--border-subtle)] border border-[var(--border)] text-purple-400/60 hover:text-rose-400'
                  }`}
                title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-rose-400' : ''}`} />
              </button>
            )}
            <div className="px-2 py-0.5 rounded-none bg-[var(--border-subtle)] border border-[var(--border)] text-amber-400 text-[11px] font-mono flex items-center gap-1">
              ★ {book.rating.toFixed(1)}
            </div>
          </div>

          {/* Read PDF Quick Overlay Button */}
          <button
            onClick={() => onReadPdf(book)}
            className="absolute bottom-3 right-3 px-3 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-second)] text-white text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 shadow transition"
          >
            <FileText className="w-3.5 h-3.5 text-white" />
            <span>Read PDF</span>
          </button>
        </div>

        {/* Content Section */}
        <div className="p-4 space-y-2">
          <h3 className="font-cinzel text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition line-clamp-1">
            {book.title}
          </h3>
          <p className="font-garamond italic text-xs text-[var(--text-muted)]">
            by {book.author}
          </p>

          <p className="text-xs text-[var(--text-muted)]/80 line-clamp-2 leading-relaxed">
            {book.description}
          </p>

          {/* Price & Penalty Information */}
          <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-bold font-mono text-[var(--accent)]">
                ₹{calculatedPrice}
              </span>
              {effectiveDiscountRate < 1.0 && (
                <span className="text-xs font-mono text-[var(--text-muted)] line-through">
                  ₹{book.price}
                </span>
              )}
            </div>
            <span className="text-[10px] font-mono text-[var(--text-muted)]">
              {book.pageCount} Pages
            </span>
          </div>

          {/* Issued Status / Overdue Banner */}
          {isIssued && (
            <div className={`mt-2 p-2 rounded-none text-xs font-mono border ${isOverdue
              ? 'bg-[var(--error)]/20 border-[var(--error)] text-[var(--text-primary)]'
              : 'bg-[var(--card)] border-[var(--border)] text-[var(--text-muted)]'
              }`}>
              <div className="flex items-center justify-between">
                <span>Due: {new Date(issuedBook.dueDate).toLocaleDateString()}</span>
                {isOverdue && (
                  <span className="font-bold text-[var(--accent)]">
                    Penalty: ₹{penalty}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-4 pt-0 space-y-2">
        {/* Action Buttons: Return / Real Money Buy / Coins Unlock */}
        {isIssued ? (
          <button
            onClick={() => onReturn(book.title)}
            className="w-full py-2 bg-[var(--accent)] hover:bg-[var(--accent-second)] border border-[var(--accent)] text-white font-mono text-xs uppercase tracking-wider transition flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>Return Book</span>
          </button>
        ) : isPremiumLocked ? (
          <div className="space-y-1.5">
            {/* Real Money Direct Purchase Button */}
            <button
              onClick={() => onBuyWithRealMoney && onBuyWithRealMoney(book)}
              className="w-full py-2 bg-gradient-to-r from-red-700 via-rose-700 to-purple-800 hover:from-red-600 hover:to-purple-700 border border-red-500 text-white font-mono text-xs font-bold uppercase tracking-wider transition flex items-center justify-center gap-2 shadow villain-glow-red"
              title={`Buy ${book.title} directly with real money (₹${calculatedPrice})`}
            >
              <span>💳 Buy for ₹{calculatedPrice} (Real Money)</span>
            </button>

            {/* Coins Unlock Button */}
            <button
              onClick={() => onUnlockWithCoins && onUnlockWithCoins(book, coinCost)}
              className="w-full py-1.5 bg-amber-950/80 hover:bg-amber-900 border border-amber-500/80 text-amber-200 font-mono text-[11px] font-bold uppercase tracking-wider transition flex items-center justify-center gap-1.5"
              title={`Unlock permanent access to ${book.title} for 🪙 ${coinCost} Obsidian Coins`}
            >
              <span>🪙 Unlock (🪙 {coinCost} Coins)</span>
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => onBuyWithRealMoney && onBuyWithRealMoney(book)}
              className="flex-1 py-2 bg-[var(--card)] hover:bg-[var(--error)] border border-[var(--error)] text-red-300 font-mono text-[11px] uppercase tracking-wider transition flex items-center justify-center gap-1 shadow"
              title="Buy permanent license with real money"
            >
              <span>💳 Buy (₹{calculatedPrice})</span>
            </button>
            <button
              onClick={() => onIssue(book)}
              className="flex-1 py-2 bg-[var(--accent)] hover:bg-[var(--accent-second)] border border-[var(--accent)] text-white font-mono text-[11px] uppercase tracking-wider transition flex items-center justify-center gap-1 shadow"
              title="Issue book for 14 days"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-white" />
              <span>Issue</span>
            </button>
          </div>
        )}

        {/* Secondary Actions: Download PDF & AI Oracle */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleDownloadPdf}
            className="py-1.5 px-2 bg-[var(--card)] hover:bg-[#111] border border-[var(--border)] text-[var(--text-muted)] text-[11px] font-mono uppercase tracking-wider flex items-center justify-center gap-1 transition"
            title="Download PDF file"
          >
            <Download className="w-3 h-3 text-[var(--text-muted)]" />
            <span>Download</span>
          </button>

          <button
            onClick={() => onOpenOracle(book)}
            className="py-1.5 px-2 bg-[var(--card)] hover:bg-[#111] border border-[var(--accent)]/50 text-[var(--accent)] text-[11px] font-mono uppercase tracking-wider flex items-center justify-center gap-1 transition"
            title="Ask AI Obsidian Oracle for deep analysis"
          >
            <Sparkles className="w-3 h-3 text-[var(--accent)]" />
            <span>AI Oracle</span>
          </button>
        </div>
      </div>
    </div>
  );
};
