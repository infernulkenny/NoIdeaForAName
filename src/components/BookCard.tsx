import React from 'react';
import { Book, IssuedBook, UserAccount } from '../types';
import { BookOpen, Download, CheckCircle2, AlertTriangle, Lock, ShieldCheck, FileText, Heart, CreditCard, Star as StarIcon, Coins } from 'lucide-react';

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

// Rarity -> Lucide glyph + token color (visual-only, rarity key unchanged)
const RARITY_GLYPH: Record<string, React.ElementType> = {
  Common: BookOpen,
  Rare: StarIcon,
  Epic: StarIcon,
  Mythic: StarIcon,
  Exotic: StarIcon,
};
const RARITY_TOKEN: Record<string, { bg: string; border: string; text: string }> = {
  Common: { bg: 'var(--bg-recessed)', border: 'var(--border-hairline)', text: 'var(--text-secondary)' },
  Rare: { bg: 'var(--accent-primary-soft)', border: 'var(--border-hairline)', text: 'var(--accent-primary)' },
  Epic: { bg: 'var(--accent-secondary-soft)', border: 'var(--border-hairline)', text: 'var(--accent-secondary-strong)' },
  Mythic: { bg: 'var(--accent-secondary-soft)', border: 'var(--border-hairline)', text: 'var(--accent-secondary-strong)' },
  Exotic: { bg: 'var(--status-error-soft)', border: 'var(--border-hairline)', text: 'var(--status-error)' },
};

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
  const isPremiumLocked = book.premium && !hasUserUnlocked && (!user || user.discountRate === 1.0);

  const rarity = book.rarity ?? 'Common';
  const Glyph = RARITY_GLYPH[rarity] || BookOpen;
  const token = RARITY_TOKEN[rarity] || RARITY_TOKEN.Common;

  let isOverdue = false;
  let overdueDays = 0;
  let penalty = 0;

  if (issuedBook) {
    const today = new Date();
    const due = new Date(issuedBook.dueDate);
    if (today > due) {
      isOverdue = true;
      overdueDays = Math.floor((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
      penalty = overdueDays * 100;
    }
  }

  const handleDownloadPdf = (e: React.MouseEvent) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = book.pdfUrl;
    link.target = '_blank';
    link.download = `${book.title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="surface shadow-[var(--shadow-raised)] flex flex-col justify-between h-full border border-[var(--border-hairline)] rounded-[var(--radius-md)] group">
      {/* Cover Image & Badges */}
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-t-[var(--radius-md)] border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)] shadow-[var(--shadow-pressed)]">
        <img
          src={book.image}
          alt={book.title}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><rect width="100%" height="100%" fill="%23E5DBC7"/><text x="50%" y="50%" font-family="serif" font-size="16" fill="%23594E43" text-anchor="middle">Tome</text></svg>';
          }}
        />
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
          <span className="px-2 py-0.5 rounded-[var(--radius-pill)] border text-[var(--text-meta-size)] font-medium whitespace-nowrap shadow-[var(--shadow-pressed)]" style={{ backgroundColor: token.bg, borderColor: token.border, color: token.text }}>
            <Glyph className="w-3 h-3" aria-hidden="true" />
            {rarity}
          </span>
          <span className="px-2 py-0.5 rounded-[var(--radius-pill)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-meta-size)] font-medium whitespace-nowrap">
            {book.category}
          </span>
          {hasRngDiscount && (
            <span className="px-2 py-0.5 rounded-[var(--radius-pill)] border border-[var(--accent-secondary-strong)] bg-[var(--accent-secondary-soft)] text-[var(--text-meta-size)] font-medium whitespace-nowrap">
              RNG Discount Active
            </span>
          )}
          {book.premium && (
            <span className={`px-2 py-0.5 rounded-[var(--radius-pill)] border text-[var(--text-meta-size)] font-medium whitespace-nowrap ${hasUserUnlocked
              ? 'bg-[var(--status-success-soft)] border-[var(--status-success)] text-[var(--status-success)]'
              : 'bg-[var(--status-error-soft)] border-[var(--status-error)] text-[var(--status-error)]'
            }`}>
              {hasUserUnlocked ? 'Unlocked' : 'Premium'}
            </span>
          )}
        </div>

        {/* Top Right Badges: Favorite + Rating */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
          {onToggleFavorite && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(book.id);
              }}
              className="btn-icon p-0 surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <div className="px-2 py-0.5 rounded-[var(--radius-pill)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)] text-[var(--text-meta-size)] font-medium whitespace-nowrap flex items-center gap-1">
            <span className="w-1 h-1 rounded-full bg-[var(--accent-secondary-strong)]" />
            {book.rating.toFixed(1)}
          </div>
        </div>

        {/* Read PDF Quick Overlay Button */}
        <button
          type="button"
          onClick={() => onReadPdf(book)}
          className="absolute bottom-3 right-3 z-10 btn btn-secondary whitespace-nowrap px-2.5 py-1 min-h-0"
        >
          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline whitespace-nowrap">Read PDF</span>
        </button>
      </div>

      {/* Content Section */}
      <div className="p-4 space-y-2 min-w-0">
        <h3 className="font-display text-title-sm text-[var(--text-primary)] leading-tight line-clamp-2 group-hover:text-[var(--accent-primary)] transition-colors">
          {book.title}
        </h3>
        <p className="font-ui text-meta text-[var(--text-secondary)] italic leading-none line-clamp-1">
          by {book.author}
        </p>

        <p className="text-[var(--text-meta-size)] text-[var(--text-secondary)]/80 line-clamp-2 leading-relaxed">
          {book.description ?? ''}
        </p>

        {/* Price & Penalty Information */}
        <div className="pt-2 border-t border-[var(--border-hairline)] flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono numeric text-base font-semibold text-[var(--accent-primary)]">
              ₹{calculatedPrice}
            </span>
            {effectiveDiscountRate < 1.0 && (
              <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] line-through">
                ₹{book.price}
              </span>
            )}
          </div>
          <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] whitespace-nowrap">
            {book.pageCount} pp.
          </span>
        </div>

        {/* Issued Status / Overdue Banner */}
        {isIssued && (
          <div className="mt-2 p-2 rounded-[var(--radius-sm)] border text-[var(--text-meta-size)] font-medium shadow-[var(--shadow-pressed)]" style={{
            backgroundColor: isOverdue ? 'var(--status-error-soft)' : 'var(--bg-recessed)',
            borderColor: isOverdue ? 'var(--status-error)' : 'var(--border-hairline)',
            color: isOverdue ? 'var(--status-error)' : 'var(--text-secondary)',
          }}>
            <div className="flex items-center justify-between">
              <span>Due: {new Date(issuedBook.dueDate).toLocaleDateString()}</span>
              {isOverdue && (
                <span className="font-semibold">Penalty: ₹{penalty}</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="p-4 pt-0 space-y-2">
        {/* Primary Action: Return / Real Money Buy / Coins Unlock */}
        {isIssued ? (
          <button
            type="button"
            onClick={() => onReturn(book.title)}
            className="w-full btn btn-primary whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">Return Book</span>
          </button>
        ) : isPremiumLocked ? (
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => onBuyWithRealMoney && onBuyWithRealMoney(book)}
              className="w-full btn btn-secondary whitespace-nowrap"
              title={`Buy ${book.title} directly (₹${calculatedPrice})`}
            >
              <CreditCard className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Buy for ₹{calculatedPrice}</span>
            </button>
            <button
              type="button"
              onClick={() => onUnlockWithCoins && onUnlockWithCoins(book, coinCost)}
              className="w-full btn btn-secondary whitespace-nowrap"
              title={`Unlock permanent access for ${coinCost} Obsidian Coins`}
            >
              <Coins className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Unlock ({coinCost} coins)</span>
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onBuyWithRealMoney && onBuyWithRealMoney(book)}
              className="flex-1 btn btn-secondary whitespace-nowrap px-2"
              title="Buy permanent license"
            >
              <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Buy</span>
            </button>
            <button
              type="button"
              onClick={() => onIssue(book)}
              className="flex-1 btn btn-primary whitespace-nowrap px-2"
              title="Issue book for 14 days"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Issue</span>
            </button>
          </div>
        )}

        {/* Secondary Actions: Download PDF & AI Oracle */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="btn-icon p-0 surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            title="Download PDF file"
            aria-label="Download PDF"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onOpenOracle(book)}
            className="btn-icon p-0 surface text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
            title="Ask AI Obsidian Oracle for deep analysis"
            aria-label="Ask the Oracle"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
