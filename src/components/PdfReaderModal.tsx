import React, { useState, useEffect } from 'react';
import { Book, BookNote, UserAccount } from '../types';
import { X, FileText, Download, Moon, Sun, Plus, Save, Trash2, BookOpen, ExternalLink, Bookmark, Share2 } from 'lucide-react';
import { Modal } from './ui/Modal';
import { InlineNotice } from './ui/InlineNotice';
import { CheckDraw } from './ui/CheckDraw';
import { Numeric } from './ui/Numeric';

interface PdfReaderModalProps {
  book: Book | null;
  user: UserAccount | null;
  onClose: () => void;
  onOpenOracle: (book: Book) => void;
}

export const PdfReaderModal: React.FC<PdfReaderModalProps> = ({
  book,
  user,
  onClose,
  onOpenOracle,
}) => {
  const [activeTab, setActiveTab] = useState<'reader' | 'notes' | 'excerpt'>('reader');
  const [isDarkModeFilter, setIsDarkModeFilter] = useState(true);
  const [fontSizePx, setFontSizePx] = useState(16);
  const [showAa, setShowAa] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  // Notes State
  const [notes, setNotes] = useState<BookNote[]>([]);
  const [newChapter, setNewChapter] = useState('Chapter 1');
  const [newContent, setNewContent] = useState('');
  const [pendingDelete, setPendingDelete] = useState<{ id: string; note: BookNote } | null>(null);
  const [saveNotice, setSaveNotice] = useState(false);

  // Load Notes from localStorage when book changes
  useEffect(() => {
    if (book && user) {
      const storageKey = `notes_${user.username}_${book.id}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          setNotes(JSON.parse(saved));
        } catch {
          setNotes([]);
        }
      } else {
        setNotes([
          {
            id: 'default-note-1',
            bookId: book.id,
            chapter: 'Analytical Prelude',
            content: book.analyticalPrompt,
            createdAt: new Date().toLocaleDateString(),
          }
        ]);
      }
    }
  }, [book, user]);

  // Auto-dismiss save notice
  useEffect(() => {
    if (!saveNotice) return;
    const t = setTimeout(() => setSaveNotice(false), 2000);
    return () => clearTimeout(t);
  }, [saveNotice]);

  // Auto-finalize pending delete after 5s unless undone
  useEffect(() => {
    if (!pendingDelete) return;
    const t = setTimeout(() => {
      const { id, note } = pendingDelete;
      setNotes((prev) => prev.filter((n) => n.id !== id));
      if (user) {
        const storageKey = `notes_${user.username}_${book!.id}`;
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          try {
            const arr = JSON.parse(saved);
            localStorage.setItem(storageKey, JSON.stringify(arr.filter((n: BookNote) => n.id !== id)));
          } catch { /* noop */ }
        }
      }
      setPendingDelete(null);
    }, 5000);
    return () => clearTimeout(t);
  }, [pendingDelete, user, book]);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim() || !user) return;

    const note: BookNote = {
      id: Date.now().toString(),
      bookId: book!.id,
      chapter: newChapter.trim() || 'General Thoughts',
      content: newContent.trim(),
      createdAt: new Date().toLocaleDateString(),
    };

    const updated = [note, ...notes];
    setNotes(updated);
    setNewContent('');
    setSaveNotice(true);

    if (user) {
      const storageKey = `notes_${user.username}_${book!.id}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    }
  };

  const handleDeleteNote = (id: string) => {
    const note = notes.find((n) => n.id === id);
    if (!note) return;
    setPendingDelete({ id, note });
  };

  const handleUndoDelete = () => {
    setPendingDelete(null);
  };

  const handleDownload = () => {
    if (!book) return;
    const link = document.createElement('a');
    link.href = book.pdfUrl;
    link.target = '_blank';
    link.download = `${book.title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const page = 1;
  const totalPages = 1;

  if (!book) return null;

  const readerStyles = {
    fontSize: `${fontSizePx}px`,
    lineHeight: isDarkModeFilter ? '1.7' : '1.7',
    color: isDarkModeFilter ? 'var(--text-primary)' : 'var(--text-primary)',
    background: isDarkModeFilter ? 'var(--bg-canvas)' : 'var(--bg-canvas)',
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={book.title}
      subtitle={`Gothic Manuscript Codex • ${book.author}`}
      maxW="min(92vw, 76rem)"
      showClose
      aria-label={`Reader: ${book.title}`}
    >
      {/* Reader top bar — back, title, Aa */}
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0"
          title="Close reader"
          aria-label="Close reader"
        >
          <X className="w-5 h-5 shrink-0" aria-hidden="true" />
        </button>
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-display text-[var(--text-title-sm-size)] font-semibold text-[var(--text-primary)] leading-none truncate max-w-full">
            {book.title}
          </span>
          <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] shrink-0 whitespace-nowrap">
            {book.author}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowAa((prev) => !prev)}
            className="p-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0"
            title="Text appearance"
            aria-label="Text appearance"
            aria-expanded={showAa}
          >
            <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIsDarkModeFilter((prev) => !prev)}
            className="p-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0"
            title={isDarkModeFilter ? 'Light paper' : 'Dark paper'}
            aria-label={isDarkModeFilter ? 'Light paper' : 'Dark paper'}
          >
            {isDarkModeFilter ? (
              <Sun className="w-5 h-5 shrink-0" aria-hidden="true" />
            ) : (
              <Moon className="w-5 h-5 shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* 3px progress track with Page X / Y */}
      <div className="h-[3px] bg-[var(--bg-recessed)] border-b border-[var(--border-hairline)]">
        <div className="h-full w-[25%] bg-[var(--accent-primary)]" />
        <div className="absolute inset-x-0 top-0 flex justify-between px-5 py-[var(--space-3xs)] pointer-events-none">
          <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">Page {page}</span>
          <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">/{totalPages}</span>
        </div>
      </div>

      {/* Tab selection — hairline row */}
      <div className="flex bg-[var(--bg-recessed)] p-[var(--space-3xs)] rounded-[var(--radius-sm)] border border-[var(--border-hairline)] shadow-[var(--shadow-pressed)] mb-[var(--space-xs)]">
        {[
          { id: 'reader', label: 'PDF Viewer', icon: FileText },
          { id: 'notes', label: `Margin Notes (${notes.length})`, icon: Plus },
          { id: 'excerpt', label: 'Excerpt & Overview', icon: BookOpen },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-[var(--space-2xs)] rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-medium whitespace-nowrap transition-colors ${activeTab === tab.id
              ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-[var(--shadow-raised)] border border-[var(--accent-primary)]'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)] border-transparent'
            }`}
          >
            <tab.icon className="w-4 h-4 mr-1.5 shrink-0" aria-hidden="true" />
            {tab.label}
          </button>
        ))}
      </div>

      {saveNotice && (
        <InlineNotice type="success" message="Note saved." className="mb-[var(--space-xs)]" />
      )}

      {pendingDelete && (
        <InlineNotice
          type="info"
          message="Note removed. "
          actionLabel="Undo"
          onAction={handleUndoDelete}
          className="mb-[var(--space-xs)]"
        />
      )}

      {/* Reader column — 62-72ch, serif, nothing behind text */}
      <div className="overflow-y-auto max-h-[calc(100vh-240px)] px-5 pb-20">
        <div className="max-w-[var(--measure)] mx-auto">
          {/* TAB 1: PDF Viewer */}
          {activeTab === 'reader' && (
            <div className="w-full flex flex-col items-center justify-center relative p-[var(--space-xs)]">
              <iframe
                src={book.pdfUrl}
                title={book.title}
                className="w-full h-full border border-[var(--border-hairline)] shadow-[var(--shadow-pressed)]"
                loading="lazy"
                style={{ minHeight: '560px', aspectRatio: '2/3' }}
              />
              <div className="absolute bottom-[var(--space-xs)] right-[var(--space-xs)] px-[var(--space-xs)] py-[0.125rem] rounded-[var(--radius-pill)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] shadow-[var(--shadow-raised)] flex items-center gap-[var(--space-3xs)] whitespace-nowrap">
                <span>PDF Link Active</span>
                <a
                  href={book.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] flex items-center gap-[var(--space-3xs)] whitespace-nowrap"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Open External
                </a>
              </div>
            </div>
          )}

          {/* TAB 2: Analytical Margin Notes */}
          {activeTab === 'notes' && (
            <div className="w-full p-[var(--space-xs)] space-y-[var(--space-md)]">
              <div className="surface-recessed shadow-[var(--shadow-pressed)] p-[var(--space-md)] rounded-[var(--radius-md)]">
                <h3 className="font-display text-[var(--text-title-sm-size)] text-[var(--text-primary)] mb-[var(--space-xs)] flex items-center gap-[var(--space-xs)] leading-none">
                  <Plus className="w-5 h-5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                  Inscribe Analytical Note / Chapter Theory
                </h3>
                {user ? (
                  <form onSubmit={handleAddNote} className="space-y-[var(--space-xs)]">
                    <input
                      type="text"
                      autoCapitalize="none"
                      value={newChapter}
                      onChange={(e) => setNewChapter(e.target.value)}
                      placeholder="Chapter / Section Title (e.g. Chapter 3: The Crypt)"
                      className="input"
                    />
                    <textarea
                      rows={3}
                      value={newContent}
                      onChange={(e) => setNewContent(e.target.value)}
                      placeholder="Jot down your critical analysis, symbolic motifs, or theories…"
                      className="input"
                    />
                    <button
                      type="submit"
                      className="btn btn-primary whitespace-nowrap"
                    >
                      <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="hidden sm:inline whitespace-nowrap">Save Note</span>
                      {saveNotice && <CheckDraw checked size={14} className="ml-[var(--space-3xs)]" />}
                    </button>
                  </form>
                ) : (
                  <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)] italic">
                    Please log into your Vault to save persistent margin notes.
                  </p>
                )}
              </div>

              {/* Saved Notes List */}
              <div className="space-y-[var(--space-xs)]">
                <h4 className="font-display text-[var(--text-title-sm-size)] text-[var(--text-primary)] leading-none">
                  Recorded Notes &amp; Hypotheses <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">({notes.length})</span>
                </h4>
                {notes.length === 0 ? (
                  <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] italic">
                    No margin notes inscribed yet for this tome.
                  </p>
                ) : (
                  notes.map((n) => (
                    <div
                      key={n.id}
                      className="surface shadow-[var(--shadow-raised)] p-[var(--space-xs)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] space-y-[var(--space-3xs)]"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-[var(--space-xs)]">
                          <span className="font-display text-[var(--text-title-sm-size)] text-[var(--accent-primary)] leading-none">{n.chapter}</span>
                          <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">{n.createdAt}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteNote(n.id)}
                          className="p-1 text-[var(--text-secondary)] hover:text-[var(--status-error)] rounded-[var(--radius-sm)] hover:bg-[var(--bg-recessed)] transition-colors"
                          title="Delete Note"
                          aria-label="Delete Note"
                        >
                          <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="font-ui text-[var(--text-body-size)] text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                        {n.content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Excerpt & Overview */}
          {activeTab === 'excerpt' && (
            <div className="w-full p-[var(--space-xs)] space-y-[var(--space-md)]">
              <div className="surface-recessed shadow-[var(--shadow-pressed)] p-[var(--space-md)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] space-y-[var(--space-xs)]">
                <h3 className="font-display text-[var(--text-title-sm-size)] text-[var(--text-primary)] leading-none">Analytical Prompt for Readers</h3>
                <p className="font-ui text-[var(--text-body-size)] text-[var(--text-secondary)] leading-relaxed">
                  {book.analyticalPrompt}
                </p>
              </div>

              <div className="surface-recessed shadow-[var(--shadow-pressed)] p-[var(--space-md)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] space-y-[var(--space-xs)]">
                <h3 className="font-display text-[var(--text-title-sm-size)] text-[var(--text-primary)] leading-none">Manuscript Opening Excerpt</h3>
                <blockquote className="font-display text-lead text-[var(--text-primary)] italic leading-relaxed border-l-[3px] border-l-[var(--accent-secondary-strong)] pl-[var(--space-sm)] py-[var(--space-xs)] my-[var(--space-xs)] bg-[var(--bg-surface)]">
                  {book.sampleExcerpt}
                </blockquote>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating bottom bar — Bookmark, Highlights & Notes, Share */}
      <div className="fixed bottom-0 left-0 right-0 px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-[var(--space-xs)]">
        <div className="flex items-center justify-between gap-3 max-w-[var(--measure)] mx-auto">
          <button
            type="button"
            onClick={() => setBookmarked((prev) => !prev)}
            className="flex-1 flex items-center justify-center gap-[var(--space-3xs)] px-4 py-[var(--space-2xs)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shadow-[var(--shadow-raised)] whitespace-nowrap"
            title="Bookmark"
            aria-label="Bookmark"
          >
            <Bookmark className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-[var(--text-meta-size)] shrink-0 whitespace-nowrap">Bookmark</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('notes')}
            className="flex-1 flex items-center justify-center gap-[var(--space-3xs)] px-4 py-[var(--space-2xs)] rounded-[var(--radius-md)] border border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--on-accent)] shadow-[var(--shadow-raised)] whitespace-nowrap"
            title="Highlights & Notes"
            aria-label="Highlights & Notes"
          >
            <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-[var(--text-meta-size)] shrink-0 whitespace-nowrap">Highlights &amp; Notes</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!book) return;
              if (typeof navigator !== 'undefined' && navigator.share) {
                navigator.share({
                  title: book.title,
                  text: `I'm reading "${book.title}" by ${book.author} in The Obsidian Athenaeum.`,
                  url: window.location.origin,
                });
              } else {
                // Fallback: copy page URL to clipboard
                navigator.clipboard?.writeText(window.location.origin);
              }
            }}
            className="flex-1 flex items-center justify-center gap-[var(--space-3xs)] px-4 py-[var(--space-2xs)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shadow-[var(--shadow-raised)] whitespace-nowrap"
            title="Share"
            aria-label="Share"
          >
            <Share2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-[var(--text-meta-size)] shrink-0 whitespace-nowrap">Share</span>
          </button>
        </div>
      </div>

      {/* Aa popover — font-size stepper + appearance controls */}
      {showAa && (
        <div className="fixed top-[64px] right-5 z-[80] w-64 surface-floating p-[var(--space-md)] border border-[var(--border-hairline)] shadow-[var(--shadow-floating)]">
          <h4 className="font-display text-[var(--text-title-sm-size)] text-[var(--text-primary)] mb-[var(--space-xs)]">Text appearance</h4>
          <div className="space-y-[var(--space-xs)]">
            <div className="flex items-center justify-between">
              <span className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)]">Font size</span>
              <Numeric value={fontSizePx} className="font-mono text-[var(--text-meta-size)]" />
            </div>
            <div className="flex gap-[var(--space-3xs)]">
              <button
                type="button"
                onClick={() => setFontSizePx((prev) => Math.max(12, prev - 1))}
                className="flex-1 btn btn-secondary whitespace-nowrap py-[var(--space-2xs)]"
                aria-label="Decrease font size"
              >
                <span className="text-[var(--text-meta-size)]">A</span>
              </button>
              <button
                type="button"
                onClick={() => setFontSizePx((prev) => prev + 1)}
                className="flex-1 btn btn-secondary whitespace-nowrap py-[var(--space-2xs)]"
                aria-label="Increase font size"
              >
                <span className="text-title font-display">A</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setIsDarkModeFilter((prev) => !prev)}
              className="w-full btn btn-secondary whitespace-nowrap py-[var(--space-2xs)]"
            >
              {isDarkModeFilter ? 'Switch to light paper' : 'Switch to dark paper'}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowAa(false)}
            className="absolute top-2 right-2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Close appearance"
          >
            <X className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      )}
    </Modal>
  );
};
