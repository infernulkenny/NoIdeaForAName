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
  onOpenAuth
}) => {
  if (!user) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 rounded-none bg-[#080808] border border-[#2a1a1a] text-center space-y-4 shadow-xl gothic-glow-crimson">
        <div className="w-16 h-16 mx-auto bg-black border border-[#8b0000] flex items-center justify-center text-[#8b0000]">
          <Shield className="w-8 h-8 text-[#8b0000]" />
        </div>
        <h2 className="font-cinzel text-xl uppercase tracking-[0.15em] font-light text-[#e5e5e5]">
          Vault Authentication Required
        </h2>
        <p className="font-garamond italic text-sm text-[#7a7a7a]">
          Log into your scholar account to view your issued tomes, return dates, penalties, and margin notes.
        </p>
        <button
          onClick={onOpenAuth}
          className="px-6 py-2.5 bg-[#8b0000] hover:bg-[#a00000] text-white font-mono text-xs uppercase tracking-[0.15em] transition shadow-lg"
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
      <div className="p-6 rounded-none bg-[#080808] border border-[#2a1a1a] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl gothic-glow-crimson">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#8b0000]">
            <Shield className="w-5 h-5 text-[#8b0000]" />
            <h2 className="font-cinzel text-xl uppercase tracking-[0.15em] font-light text-[#e5e5e5]">
              My Issued Vault ({issuedBooks.length})
            </h2>
          </div>
          <p className="font-garamond italic text-xs text-[#7a7a7a]">
            Current checked out manuscripts for scholar <span className="text-[#e5e5e5] font-semibold">{user.username}</span>
          </p>
        </div>

        {totalPenalty > 0 ? (
          <div className="px-4 py-2 bg-black border border-[#8b0000] text-[#8b0000] font-mono text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#8b0000]" />
            <span>Total Overdue Penalty: <strong className="text-white text-sm">₹{totalPenalty}</strong></span>
          </div>
        ) : (
          <div className="px-4 py-2 bg-black border border-[#2a1a1a] text-[#d1d1d1] font-mono text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#8b0000]" />
            <span>All accounts in good standing. No active penalties.</span>
          </div>
        )}
      </div>

      {/* Issued Books Grid */}
      {processedItems.length === 0 ? (
        <div className="p-12 text-center rounded-none bg-[#080808] border border-[#2a1a1a] text-[#7a7a7a] font-mono text-xs">
          No books currently issued. Explore the Library Archives to issue your first tome.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {processedItems.map((item) => (
            <div
              key={item.title}
              className={`p-5 rounded-none border flex flex-col justify-between space-y-4 shadow-lg transition ${
                item.isOverdue
                  ? 'bg-[#0a0a0a] border-[#8b0000]'
                  : 'bg-[#0a0a0a] border-[#2a1a1a]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-cinzel text-base font-semibold text-[#e5e5e5]">
                    {item.title}
                  </h3>
                  {item.isOverdue && (
                    <span className="px-2 py-0.5 bg-[#8b0000] text-white text-[10px] font-mono font-bold uppercase">
                      OVERDUE
                    </span>
                  )}
                </div>

                <div className="text-xs font-mono space-y-1 text-[#7a7a7a]">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#8b0000]" />
                    <span>Due Date: {item.due.toLocaleDateString()}</span>
                  </div>
                  {item.isOverdue && (
                    <div className="text-[#8b0000] font-semibold">
                      Overdue by {item.overdueDays} day(s) • Penalty: ₹{item.penalty}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2 border-t border-[#2a1a1a]">
                {item.bookObj && (
                  <button
                    onClick={() => onReadPdf(item.bookObj!)}
                    className="w-full py-2 bg-[#8b0000] hover:bg-[#a00000] border border-[#8b0000] text-white font-mono text-xs uppercase tracking-wider transition flex items-center justify-center gap-2"
                  >
                    <FileText className="w-3.5 h-3.5 text-white" />
                    <span>Read PDF in Gothic Reader</span>
                  </button>
                )}

                <button
                  onClick={() => onReturnBook(item.title)}
                  className="w-full py-2 bg-[#080808] hover:bg-[#111] border border-[#2a1a1a] text-[#d1d1d1] font-mono text-xs uppercase tracking-wider transition flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#7a7a7a]" />
                  <span>Return Tome to Vault</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
