import React from 'react';
import { Book, IssuedBook, UserAccount } from '../types';
import { Shield, BookOpen, Clock, AlertCircle, FileText, CheckCircle2, RotateCcw } from 'lucide-react';

interface IssuedBooksVaultProps {
  issuedBooks: IssuedBook[];
  allBooks: Book[];
  user: UserAccount | null;
  onReturnBook: (title: string) => void;
  onReadPdf: (book: Book) => void;
  onOpenAuth: () => void;
}

const LEATHER_TONES = [
  'bg-[var(--leather)]',
  'bg-[#4A3426]',
  'bg-[#6B4C37]',
  'bg-[#8E322A]',
  'bg-[#A87F3D]',
  'bg-[#2F5E40]',
];

export const IssuedBooksVault: React.FC<IssuedBooksVaultProps> = ({
  issuedBooks,
  allBooks,
  user,
  onReturnBook,
  onReadPdf,
  onOpenAuth,
}) => {
  if (!user) {
    return (
      <div className="max-w-2xl mx-auto my-12 surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-lg)] p-10 text-center border border-[var(--border-hairline)] space-y-4">
        <div className="w-16 h-16 mx-auto surface rounded-[var(--radius-md)] flex items-center justify-center shadow-[var(--shadow-raised)]">
          <Shield className="w-8 h-8 text-[var(--accent-primary)]" aria-hidden="true" />
        </div>
        <h2 className="font-display text-title text-[var(--text-primary)] leading-none">Vault Authentication Required</h2>
        <p className="font-ui text-body text-[var(--text-secondary)] max-w-[var(--measure)] mx-auto">
          Log into your scholar account to view your issued tomes, return dates, penalties, and margin notes.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="btn-primary whitespace-nowrap"
        >
          Authenticate Vault
        </button>
      </div>
    );
  }

  const today = new Date();

  let totalPenalty = 0;
  const processedItems = issuedBooks.map((item) => {
    const bookObj = allBooks.find((b) => b.title === item.title);
    const due = new Date(item.dueDate);
    const isOverdue = today > due;
    let overdueDays = 0;
    let penalty = 0;

    if (isOverdue) {
      overdueDays = Math.floor((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
      penalty = overdueDays * 100;
      totalPenalty += penalty;
    }

    return {
      ...item,
      bookObj,
      due,
      isOverdue,
      overdueDays,
      penalty,
    };
  });

  const issuedCount = processedItems.length;
  const overdueCount = processedItems.filter((i) => i.isOverdue).length;
  const clearCount = issuedCount - overdueCount;

  const TABS = [
    { id: 'all', label: 'Issued', count: issuedCount },
    { id: 'clear', label: 'In Good Standing', count: clearCount },
    { id: 'overdue', label: 'Overdue', count: overdueCount },
  ] as const;
  const [activeTab, setActiveTab] = React.useState<'all' | 'clear' | 'overdue'>('all');

  const filtered = processedItems.filter((item) => {
    if (activeTab === 'clear') return !item.isOverdue;
    if (activeTab === 'overdue') return item.isOverdue;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto py-[var(--space-lg)] px-[var(--space-xs)] sm:px-[var(--space-sm)] space-y-[var(--space-md)]">
      {/* Shelf banner — material moment: flat spines in varied leather tones with brass lines */}
      <div className="surface shadow-[var(--shadow-raised)] border border-[var(--border-hairline)] rounded-[var(--radius-md)] overflow-hidden">
        <div className="bg-[var(--leather)] px-[var(--space-md)] py-[var(--space-xs)] border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-[var(--space-xs)]">
            <Shield className="w-5 h-5 text-[var(--on-accent)] shrink-0" aria-hidden="true" />
            <span className="font-display text-[var(--text-title-size)] text-[var(--on-accent)] leading-none">My Issued Vault</span>
          </div>
        </div>
        <div className="flex items-end gap-[1px] px-[var(--space-xs)] py-[var(--space-xs)] h-[140px] sm:h-[160px] overflow-x-auto scrollbar-hide snap-mandatory sm:px-[var(--space-sm)]">
          {[...Array(10)].map((_, i) => {
            const tone = LEATHER_TONES[i % LEATHER_TONES.length];
            const width = 18 + (i % 5) * 4;
            return (
              <div
                key={i}
                className={`snap-start flex-shrink-0 w-[${width}px] sm:w-[${width + 4}px] h-full border-l-[1px] border-[var(--brass)]/40 ${tone}`}
                aria-hidden="true"
              />
            );
          })}
        </div>
        <div className="px-[var(--space-md)] py-[var(--space-xs)] border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] uppercase tracking-[0.08em]">
            Issued Ledger • {issuedCount} tome{issuedCount !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Tabs with counts */}
      <div className="flex bg-[var(--bg-recessed)] p-[var(--space-3xs)] rounded-[var(--radius-sm)] border border-[var(--border-hairline)] shadow-[var(--shadow-pressed)]">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-[var(--space-2xs)] rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-medium whitespace-nowrap transition-colors border ${
                active
                  ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--on-accent)] shadow-[var(--shadow-raised)] underline underline-offset-[3px] decoration-[var(--accent-primary)] decoration-2'
                  : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)] hover:border-[var(--control-border)]'
              }`}
            >
              {tab.label} <span className="font-mono opacity-80 ml-[var(--space-3xs)]">{tab.count}</span>
            </button>
          );
        })}
      </div>

      {/* Issued Books Ledger */}
      {filtered.length === 0 ? (
        <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-lg)] p-[var(--space-lg)] text-center border border-[var(--border-hairline)]">
          <BookOpen className="mb-[var(--space-xs)] w-10 h-10 text-[var(--text-muted)] mx-auto" aria-hidden="true" />
          <p className="font-ui text-[var(--text-body-size)] text-[var(--text-secondary)] max-w-[var(--measure)] mx-auto">
            No books currently issued. Explore the Library Archives to issue your first tome.
          </p>
        </div>
      ) : (
        <div className="space-y-[var(--space-xs)]">
          {filtered.map((item) => (
            <div
              key={item.title}
              className={`surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] flex flex-col justify-between overflow-hidden ${item.isOverdue
                ? 'border-[var(--status-error)] shadow-[var(--shadow-floating)]'
                : ''
              }`}
            >
              <div className="p-[var(--space-xs)] space-y-[var(--space-3xs)]">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-[var(--text-title-sm-size)] text-[var(--text-primary)] leading-none">
                    {item.title}
                  </h3>
                  {item.isOverdue && (
                    <span className="px-[var(--space-3xs)] py-[0.05rem] rounded-[var(--radius-pill)] border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] text-[var(--text-meta-size)] font-medium whitespace-nowrap shrink-0">
                      Overdue
                    </span>
                  )}
                </div>

                <div className="space-y-[var(--space-3xs)]">
                  <div className="flex items-center gap-[var(--space-xs)]">
                    <Clock className="w-4 h-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                    <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] shrink-0">
                      Due {item.due.toLocaleDateString()}
                    </span>
                  </div>
                  {item.isOverdue && (
                    <div className="flex items-center gap-[var(--space-xs)]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-error)] shrink-0" />
                      <span className="font-mono text-[var(--text-meta-size)] text-[var(--status-error)] font-semibold shrink-0">
                        Overdue by {item.overdueDays} day(s) &middot; Penalty: ₹{item.penalty}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-[var(--space-xs)] text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)]">
                    <span>Genre</span>
                    <span className="w-1 h-1 rounded-full bg-[var(--accent-secondary-strong)] shrink-0" />
                    <span>{item.bookObj?.category}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-[var(--space-xs)] border-t border-[var(--border-hairline)] bg-[var(--bg-recessed)] shadow-[var(--shadow-pressed)]">
                {item.bookObj && (
                  <button
                    type="button"
                    onClick={() => onReadPdf(item.bookObj!)}
                    className="w-full btn btn-secondary whitespace-nowrap mb-[var(--space-3xs)]"
                  >
                    <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline whitespace-nowrap">Read PDF</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onReturnBook(item.title)}
                  className="w-full btn btn-primary whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline whitespace-nowrap">Return to Vault</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Penalty summary */}
      {totalPenalty > 0 && (
        <div className="px-3 py-[var(--space-2xs)] rounded-[var(--radius-pill)] border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] font-mono text-[var(--text-meta-size)] font-medium flex items-center gap-[var(--space-xs)] whitespace-nowrap mx-auto fit-content border-[var(--status-error)]">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Total Overdue Penalty: </span>
          <span className="font-semibold">₹{totalPenalty}</span>
        </div>
      )}
    </div>
  );
};
