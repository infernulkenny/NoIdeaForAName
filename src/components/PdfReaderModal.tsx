import React, { useState, useEffect } from 'react';
import { Book, BookNote, UserAccount } from '../types';
import { X, FileText, Download, Moon, Sun, Plus, Save, Trash2, BookOpen, ExternalLink } from 'lucide-react';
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

  if (!book) return null;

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
      {/* Tab Selection */}
      <div className="flex bg-[var(--bg-recessed)] p-1 mb-4 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] shadow-[var(--shadow-pressed)]">
        {[
          { id: 'reader', label: 'PDF Viewer', icon: FileText },
          { id: 'notes', label: `Margin Notes (${notes.length})`, icon: Plus },
          { id: 'excerpt', label: 'Excerpt & Overview', icon: BookOpen },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-medium uppercase tracking-wider whitespace-nowrap transition-all ${activeTab === tab.id
              ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-[var(--shadow-raised)] border border-[var(--accent-primary)]'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)] border-transparent'
            }`}
          >
            <tab.icon className="w-4 h-4 mr-1.5" aria-hidden="true" />
            {tab.label}
          </button>
        ))}
      </div>

      {saveNotice && (
        <InlineNotice type="success" message="Note saved." className="mb-4" />
      )}

      {pendingDelete && (
        <InlineNotice
          type="info"
          message="Note removed. "
          actionLabel="Undo"
          onAction={handleUndoDelete}
          className="mb-4"
        />
      )}

      {/* Tab Content Area */}
      <div className="overflow-y-auto max-h-[70vh]">

        {/* TAB 1: PDF Viewer */}
        {activeTab === 'reader' && (
          <div className="w-full h-full flex flex-col items-center justify-center relative p-4">
            <iframe
              src={book.pdfUrl}
              title={book.title}
              className="w-full h-full border border-[var(--border-hairline)] shadow-[var(--shadow-pressed)]"
              loading="lazy"
            />
            <div className="absolute bottom-4 right-6 px-3 py-1.5 rounded-[var(--radius-pill)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] shadow-[var(--shadow-raised)] flex items-center gap-2 whitespace-nowrap">
              <span>PDF Link Active</span>
              <a
                href={book.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] flex items-center gap-1 whitespace-nowrap"
              >
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                Open External
              </a>
            </div>
          </div>
        )}

        {/* TAB 2: Analytical Margin Notes */}
        {activeTab === 'notes' && (
          <div className="w-full p-4 space-y-6">
            <div className="surface-recessed shadow-[var(--shadow-pressed)] p-4 rounded-[var(--radius-md)]">
              <h3 className="font-display text-title-sm text-[var(--text-primary)] mb-2 flex items-center gap-2 leading-none">
                <Plus className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                Inscribe Analytical Note / Chapter Theory
              </h3>
              {user ? (
                <form onSubmit={handleAddNote} className="space-y-3">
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
                    className="btn-primary whitespace-nowrap"
                  >
                    <Save className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline whitespace-nowrap">Save Note</span>
                    {saveNotice && <CheckDraw checked size={14} className="ml-2" />}
                  </button>
                </form>
              ) : (
                <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)] italic">
                  Please log into your Vault to save persistent margin notes.
                </p>
              )}
            </div>

            {/* Saved Notes List */}
            <div className="space-y-3">
              <h4 className="font-display text-title-sm text-[var(--text-primary)] leading-none">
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
                    className="surface shadow-[var(--shadow-raised)] p-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-title-sm text-[var(--accent-primary)] leading-none">{n.chapter}</span>
                        <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">{n.createdAt}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteNote(n.id)}
                        className="p-1 text-[var(--text-secondary)] hover:text-[var(--status-error)] rounded hover:bg-[var(--bg-recessed)] transition"
                        title="Delete Note"
                        aria-label="Delete Note"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="font-ui text-body text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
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
          <div className="w-full p-4 space-y-6">
            <div className="surface-recessed shadow-[var(--shadow-pressed)] p-5 rounded-[var(--radius-md)] border border-[var(--border-hairline)] space-y-3">
              <h3 className="font-display text-title-sm text-[var(--text-primary)] leading-none">Analytical Prompt for Readers</h3>
              <p className="font-ui text-body text-[var(--text-secondary)] leading-relaxed">
                {book.analyticalPrompt}
              </p>
            </div>

            <div className="surface-recessed shadow-[var(--shadow-pressed)] p-5 rounded-[var(--radius-md)] border border-[var(--border-hairline)] space-y-3">
              <h3 className="font-display text-title-sm text-[var(--text-primary)] leading-none">Manuscript Opening Excerpt</h3>
              <blockquote className="font-display text-lead text-[var(--text-primary)] italic leading-relaxed border-l-3 border-l-[var(--accent-secondary-strong)] pl-4 py-2 my-2 bg-[var(--bg-surface)]">
                {book.sampleExcerpt}
              </blockquote>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
