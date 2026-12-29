import React from 'react';
import { Book, IssuedBook, UserAccount } from '../types';
import { BookOpen, Download, CheckCircle2, AlertTriangle, Lock, ShieldCheck, FileText, Heart, CreditCard, Star as StarIcon, Coins } from 'lucide-react';
import { AvatarGlyph } from './ui/AvatarGlyph';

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
    <article className="flex flex-col h-full min-w-0 group">
      {/* Cover well — 2:3, thin cream mat, spine crease, cover radius 3px */}
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[var(--radius-xs)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-raised)]">
        <img
          src={book.image}
          alt={book.title}
          className="w-full h-full object-cover block"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><rect width="100%" height="100%" fill="%23E7DECB"/><text x="50%" y="50%" font-family="serif" font-size="16" fill="%235E5245" text-anchor="middle">Tome</text></svg>';
          }}
        />
        {/* 8px spine crease */}
        <div className="absolute inset-0 w-[8px] left-0 bg-[var(--leather)]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" aria-hidden="true" />
        <div className="absolute top-[var(--space-3xs)] left-[var(--space-3xs)] z-10 flex flex-col gap-[var(--space-3xs)]">
          <span
            className="px-[var(--space-3xs)] py-[0.125rem] rounded-[var(--radius-sm)] border text-[var(--text-meta-size)] font-medium whitespace-nowrap shadow-[var(--shadow-pressed)]"
            style={{ backgroundColor: token.bg, borderColor: token.border, color: token.text }}
          >
            <Glyph className="w-3 h-3" aria-hidden="true" />
            {rarity}
          </span>
          <span className="px-[var(--space-3xs)] py-[0.125rem] rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-meta-size)] font-medium whitespace-nowrap">
            {book.category}
          </span>
          {hasRngDiscount && (
            <span className="px-[var(--space-3xs)] py-[0.125rem] rounded-[var(--radius-sm)] border border-[var(--accent-secondary-strong)] bg-[var(--accent-secondary-soft)] text-[var(--text-meta-size)] font-medium whitespace-nowrap">
              RNG Discount
            </span>
          )}
          {book.premium && (
            <span className={`px-[var(--space-3xs)] py-[0.125rem] rounded-[var(--radius-sm)] border text-[var(--text-meta-size)] font-medium whitespace-nowrap ${hasUserUnlocked
              ? 'bg-[var(--status-success-soft)] border-[var(--status-success)] text-[var(--status-success)]'
              : 'bg-[var(--status-error-soft)] border-[var(--status-error)] text-[var(--status-error)]'
            }`}>
              {hasUserUnlocked ? 'Unlocked' : 'Premium'}
            </span>
          )}
        </div>

        {/* Top right: favorite + rating */}
        <div className="absolute top-[var(--space-3xs)] right-[var(--space-3xs)] z-10 flex items-center gap-[var(--space-3xs)]">
          {onToggleFavorite && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(book.id);
              }}
              className="p-[var(--space-3xs)] rounded-[var(--radius-sm)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          )}
          <div className="px-[var(--space-3xs)] py-[0.125rem] rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)] text-[var(--text-meta-size)] font-medium whitespace-nowrap flex items-center gap-[var(--space-3xs)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-secondary-strong)]" />
            {book.rating.toFixed(1)}
          </div>
        </div>

        {/* Read PDF quick button */}
        <button
          type="button"
          onClick={() => onReadPdf(book)}
          className="absolute bottom-[var(--space-3xs)] right-[var(--space-3xs)] z-10 p-[var(--space-3xs)] rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          aria-label="Read PDF"
        >
          <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>

      {/* Content — no box around the text, serif title + author */}
      <div className="p-[var(--space-2xs)] space-y-[var(--space-3xs)] min-w-0">
        <h3 className="font-display text-[var(--text-title-sm-size)] text-[var(--text-primary)] leading-tight line-clamp-2">
          {book.title}
        </h3>
        <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)] italic leading-none line-clamp-1">
          by {book.author}
        </p>

        <div className="pt-[var(--space-3xs)] border-t border-[var(--border-hairline)] flex items-center justify-between">
          <div className="flex items-baseline gap-[var(--space-3xs)]">
            <span className="font-mono numeric text-[var(--text-body-size)] font-semibold text-[var(--accent-primary)]">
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

        {/* Issued status / overdue */}
        {isIssued && (
          <div className="p-[var(--space-3xs)] rounded-[var(--radius-sm)] border text-[var(--text-meta-size)] font-medium shadow-[var(--shadow-pressed)]" style={{
            backgroundColor: isOverdue ? 'var(--status-error-soft)' : 'var(--bg-recessed)',
            borderColor: isOverdue ? 'var(--status-error)' : 'var(--border-hairline)',
            color: isOverdue ? 'var(--status-error)' : 'var(--text-secondary)',
          }}>
            <div className="flex items-center justify-between">
              <span>Due: {new Date(issuedBook!.dueDate).toLocaleDateString()}</span>
              {isOverdue && <span className="font-semibold">Penalty: ₹{penalty}</span>}
            </div>
          </div>
        )}
      </div>

      {/* Action buttons — never wrap */}
      <div className="p-[var(--space-2xs)] pt-0 space-y-[var(--space-3xs)]">
        {isIssued ? (
          <button
            type="button"
            onClick={() => onReturn(book.title)}
            className="w-full btn btn-primary whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">Return Book</span>
          </button>
        ) : isPremiumLocked ? (
          <div className="space-y-[var(--space-3xs)]">
            <button
              type="button"
              onClick={() => onBuyWithRealMoney && onBuyWithRealMoney(book)}
              className="w-full btn btn-secondary whitespace-nowrap"
              title={`Buy ${book.title} directly (₹${calculatedPrice})`}
            >
              <CreditCard className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Buy for ₹{calculatedPrice}</span>
            </button>
            <button
              type="button"
              onClick={() => onUnlockWithCoins && onUnlockWithCoins(book, coinCost)}
              className="w-full btn btn-secondary whitespace-nowrap"
              title={`Unlock permanent access for ${coinCost} Obsidian Coins`}
            >
              <Coins className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Unlock ({coinCost} coins)</span>
            </button>
          </div>
        ) : (
          <div className="flex gap-[var(--space-3xs)]">
            <button
              type="button"
              onClick={() => onBuyWithRealMoney && onBuyWithRealMoney(book)}
              className="flex-1 btn btn-secondary whitespace-nowrap px-[var(--space-3xs)]"
              title="Buy permanent license"
            >
              <CreditCard className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Buy</span>
            </button>
            <button
              type="button"
              onClick={() => onIssue(book)}
              className="flex-1 btn btn-primary whitespace-nowrap px-[var(--space-3xs)]"
              title="Issue book for 14 days"
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Issue</span>
            </button>
          </div>
        )}
        <div className="grid grid-cols-2 gap-[var(--space-3xs)]">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="p-0 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            title="Download PDF file"
            aria-label="Download PDF"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onOpenOracle(book)}
            className="p-0 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors"
            title="Ask AI Obsidian Oracle for deep analysis"
            aria-label="Ask the Oracle"
          >
            <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
};
