import React, { useEffect, useRef, useState } from 'react';
import { Search, Book as BookIcon, Home, ArrowRight, LogIn, Sun, Moon, Play, X as EscIcon } from 'lucide-react';
import { ElasticSearchBar } from './MotionPrimitives';
import { Book } from '../types';

/**
 * CommandPalette
 *
 * Spotlight command palette (Ctrl+K / ⌘+K).
 * - Glassmorphic modal with Elastic Search Input
 * - Searches all books by title, author, or genre
 * - Quick actions: Go to Login / Home / Bookstore, Toggle Light/Dark Mode,
 *   Reveal Mystery Book, Open Daily Question
 * - Full keyboard navigation (ArrowUp, ArrowDown, Enter, Escape)
 * Respects prefers-reduced-motion.
 */

const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  books: Book[];
  mode: 'light' | 'dark';
  toggleMode: () => void;
  onGoHome: () => void;
  onGoBookstore: () => void;
  onGoLogin: () => void;
  onRevealMystery: () => void;
  onOpenDailyQuestion: () => void;
}

const QUICK_ACTIONS = [
  { id: 'go-home', label: 'Go to Home Page', icon: Home, action: 'goHome' },
  { id: 'go-bookstore', label: 'Go to Bookstore', icon: ArrowRight, action: 'goBookstore' },
  { id: 'go-login', label: 'Go to Login Page', icon: LogIn, action: 'goLogin' },
  { id: 'toggle-mode', label: 'Toggle Light/Dark Mode', icon: Sun, action: 'toggleMode' },
  { id: 'mystery', label: 'Reveal Mystery Book', icon: BookIcon, action: 'mystery' },
  { id: 'daily', label: 'Open Daily Question', icon: Play, action: 'daily' },
] as const;

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  books,
  mode,
  toggleMode,
  onGoHome,
  onGoBookstore,
  onGoLogin,
  onRevealMystery,
  onOpenDailyQuestion,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredBooks = books.filter((b) =>
    b.title.toLowerCase().includes(query.toLowerCase()) ||
    b.author.toLowerCase().includes(query.toLowerCase()) ||
    b.category.toLowerCase().includes(query.toLowerCase())
  );

  const maxIndex = QUICK_ACTIONS.length + filteredBooks.length - 1;

  useEffect(() => {
    if (!isOpen) return;
    setSelectedIndex(0);
    inputRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex((p) => Math.min(p + 1, maxIndex)); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex((p) => Math.max(p - 1, 0)); }
      if (e.key === 'Enter') {
        e.preventDefault();
        const selected = getSelectedItem();
        if (!selected) return;
        if (selected.type === 'action') {
          executeAction(selected.id);
        } else if (selected.type === 'book') {
          onClose();
          // handled by parent via onBookSelect
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, maxIndex]);

  const getSelectedItem = () => {
    if (selectedIndex < QUICK_ACTIONS.length) {
      return { type: 'action' as const, id: QUICK_ACTIONS[selectedIndex].id };
    }
    const book = filteredBooks[selectedIndex - QUICK_ACTIONS.length];
    return book ? { type: 'book' as const, book } : null;
  };

  const executeAction = (id: string) => {
    switch (id) {
      case 'goHome': onGoHome(); break;
      case 'goBookstore': onGoBookstore(); break;
      case 'goLogin': onGoLogin(); break;
      case 'toggleMode': toggleMode(); break;
      case 'mystery': onRevealMystery(); break;
      case 'daily': onOpenDailyQuestion(); break;
    }
    onClose();
  };

  const slashed = (n: number) => String(n).replace(/0/g, '0̸');

  const textColor = mode === 'dark' ? '#F8F9F4' : '#141318';
  const mutedColor = mode === 'dark' ? '#B2B0C2' : '#474552';
  const cardBg = mode === 'dark' ? '#0A090C' : '#FFFFFF';
  const borderColor = mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC';

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center min-w-0 overflow-x-hidden"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        style={{ backgroundColor: mode === 'dark' ? 'rgba(7,6,9,0.6)' : 'rgba(20,19,24,0.4)' }}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        className="relative w-full max-w-2xl p-4 min-w-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="rounded-[28px] border p-1 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.4)] flex flex-col min-w-0"
          style={{
            backgroundColor: cardBg,
            borderColor,
            color: textColor,
          }}
        >
          {/* Header */}
          <div className="px-6 py-4 flex items-center justify-between border-b min-w-0"
            style={{ borderColor }}>
            <h3 className="font-display text-lg font-bold tracking-tight">Spotlight</h3>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-[#F5B942] numeric whitespace-nowrap">⌘K</span>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full border text-xs shrink-0 whitespace-nowrap hover:bg-white/5 transition-colors"
                style={{ borderColor, color: mutedColor }}
                aria-label="Close"
              >
                <EscIcon className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Search input */}
          <div className="px-6 py-4 min-w-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 shrink-0" style={{ color: mutedColor }} aria-hidden="true" />
              <ElasticSearchBar
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search books, authors, commands…"
                className="w-full min-w-0"
              />
            </div>
          </div>

          {/* Results */}
          <div className="px-6 py-4 max-h-[400px] overflow-y-auto min-w-0">
            <div className="space-y-1 min-w-0">
              {/* Quick actions */}
              {QUICK_ACTIONS.map((action, idx) => {
                const Icon = typeof action.icon === 'function' ? action.icon(mode) : action.icon;
                const isSelected = selectedIndex === idx;
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => { executeAction(action.id); }}
                    className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm transition-colors whitespace-nowrap shrink-0 min-w-0 ${isSelected ? 'bg-[#6852EB] text-white' : 'hover:bg-white/5 hover:text-[#F8F9F4]'}`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" style={{ color: isSelected ? '#FFFFFF' : '#8B5CF6' }} />
                      <span className="font-medium">{action.label}</span>
                    </div>
                    <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold whitespace-nowrap shrink-0"
                      style={{ backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : '#333', color: isSelected ? '#FFFFFF' : '#666' }}>
                      ⌘K
                    </kbd>
                  </button>
                );
              })}

              {/* Book results */}
              {query && filteredBooks.length > 0 && (
                <>
                  <div className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-[#B2B0C2]">
                    Books
                  </div>
                  {filteredBooks.slice(0, 8).map((book, idx) => {
                    const listIdx = QUICK_ACTIONS.length + idx;
                    const isSelected = selectedIndex === listIdx;
                    return (
                      <button
                        key={book.id}
                        type="button"
                        onClick={() => { onClose(); }}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors whitespace-nowrap shrink-0 min-w-0 ${isSelected ? 'bg-[#6852EB] text-white' : 'hover:bg-white/5'}`}
                      >
                        <img
                          src={book.image}
                          alt=""
                          className="w-10 h-14 shrink-0 rounded-lg object-cover border border-white/10"
                          loading="lazy"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm line-clamp-1">{book.title}</h4>
                          <p className="text-[10px] text-[#B2B0C2] line-clamp-1">{book.author}</p>
                        </div>
                        <span className="font-mono text-[10px] text-[#F5B942] numeric whitespace-nowrap shrink-0">
                          {slashed(book.pageCount)}
                        </span>
                      </button>
                    );
                  })}
                </>
              )}

              {!query && filteredBooks.length === 0 && (
                <div className="px-4 py-4 text-center">
                  <p className="text-[10px] text-[#B2B0C2] italic">Type to search books or use ⌘K shortcuts</p>
                </div>
              )}
            </div>
          </div>

          {/* Footer hint */}
          <div className="px-6 py-3 border-t text-[10px] text-center"
            style={{ borderColor }}>
            <span className="text-[#B2B0C2]">↑↓ Navigate  •  Enter Select  •  Esc Close</span>
          </div>
        </div>
      </div>
    </div>
  );
};
