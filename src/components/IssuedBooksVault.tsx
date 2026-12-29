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

  // Calculate total penalties across all overdue books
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

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-8 space-y-6">
      {/* Header Banner */}
      <div className="surface shadow-[var(--shadow-raised)] p-5 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="font-display text-title text-[var(--text-primary)] leading-none">
              My Issued Vault <span className="font-mono text-meta text-[var(--text-muted)]">({issuedBooks.length})</span>
            </h2>
          </div>
          <p className="font-ui text-meta text-[var(--text-secondary)] leading-none">
            Current checked out manuscripts for scholar{' '}
            <span className="font-medium text-[var(--text-primary)]">{user.username}</span>
          </p>
        </div>

        {totalPenalty > 0 ? (
          <div className="px-3 py-2 rounded-[var(--radius-pill)] border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] font-mono text-sm font-medium flex items-center gap-2 whitespace-nowrap">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Total Overdue Penalty:</span>
            <span className="font-semibold">₹{totalPenalty}</span>
          </div>
        ) : (
          <div className="px-3 py-2 rounded-[var(--radius-pill)] border border-[var(--status-success)] bg-[var(--status-success-soft)] text-[var(--status-success)] font-mono text-sm font-medium flex items-center gap-2 whitespace-nowrap">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>All accounts in good standing. No active penalties.</span>
          </div>
        )}
      </div>

      {/* Issued Books Ledger */}
      {processedItems.length === 0 ? (
        <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-lg)] p-12 text-center border border-[var(--border-hairline)]">
          <BookOpen className="mb-4 w-12 h-12 text-[var(--text-muted)] mx-auto" aria-hidden="true" />
          <p className="font-ui text-body text-[var(--text-secondary)] max-w-[var(--measure)] mx-auto">
            No books currently issued. Explore the Library Archives to issue your first tome.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[var(--space-lg)]">
          {processedItems.map((item) => (
            <div
              key={item.title}
              className={`surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] flex flex-col justify-between overflow-hidden ${item.isOverdue
                ? 'border-[var(--status-error)] shadow-[var(--shadow-floating)]'
                : ''
              }`}
            >
              <div className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-title-sm text-[var(--text-primary)] leading-none">
                    {item.title}
                  </h3>
                  {item.isOverdue && (
                    <span className="px-2 py-0.5 rounded-[var(--radius-pill)] border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] text-[var(--text-meta-size)] font-medium whitespace-nowrap">
                      Overdue
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
                    <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">Due Date: {item.due.toLocaleDateString()}</span>
                  </div>
                  {item.isOverdue && (
                    <div className="flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-[var(--status-error)]" />
                      <span className="font-mono text-[var(--text-meta-size)] text-[var(--status-error)] font-semibold">
                        Overdue by {item.overdueDays} day(s) &bull; Penalty: ₹{item.penalty}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 border-t border-[var(--border-hairline)] bg-[var(--bg-recessed)] shadow-[var(--shadow-pressed)] inset">
                {item.bookObj && (
                  <button
                    type="button"
                    onClick={() => onReadPdf(item.bookObj!)}
                    className="w-full btn-secondary whitespace-nowrap mb-2"
                  >
                    <FileText className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline whitespace-nowrap">Read PDF</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onReturnBook(item.title)}
                  className="w-full btn-primary whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline whitespace-nowrap">Return to Vault</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
