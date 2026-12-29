import React, { useState } from 'react';
import { BookNote } from '../types';
import { BOOKS_DATA } from '../data/books';
import { FileText, Download, Trash2, Plus, Save, X, Search, BookOpen } from 'lucide-react';
import { Modal } from './ui/Modal';
import { InlineNotice } from './ui/InlineNotice';
import { CheckDraw } from './ui/CheckDraw';
import { Numeric } from './ui/Numeric';

interface NotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  notes: BookNote[];
  onAddNote: (note: Omit<BookNote, 'id' | 'createdAt'>) => void;
  onDeleteNote: (noteId: string) => void;
}

export const NotesModal: React.FC<NotesModalProps> = ({
  isOpen,
  onClose,
  notes,
  onAddNote,
  onDeleteNote,
}) => {
  const [selectedBookId, setSelectedBookId] = useState<string>(BOOKS_DATA[0]?.id || '');
  const [noteContent, setNoteContent] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; note: BookNote } | null>(null);
  const [saveNotice, setSaveNotice] = useState(false);

  if (!isOpen) return null;

  const filteredNotes = notes.filter(
    (n) =>
      n.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;

    const book = BOOKS_DATA.find((b) => b.id === selectedBookId);
    onAddNote({
      bookId: selectedBookId,
      bookTitle: book ? book.title : 'General Study Note',
      content: noteContent.trim(),
    });

    setNoteContent('');
    setIsAdding(false);
    setSaveNotice(true);
  };

  const handleDeleteNote = (id: string) => {
    const note = notes.find((n) => n.id === id);
    if (!note) return;
    setPendingDelete({ id, note });
  };

  const handleUndoDelete = () => {
    setPendingDelete(null);
  };

  // Finalize pending delete after 5s unless undone
  React.useEffect(() => {
    if (!pendingDelete) return;
    const t = setTimeout(() => {
      onDeleteNote(pendingDelete.id);
      setPendingDelete(null);
    }, 5000);
    return () => clearTimeout(t);
  }, [pendingDelete, onDeleteNote]);

  const handleExportMarkdown = () => {
    if (notes.length === 0) return;

    let mdContent = '# Scriptorium Notebook — The Obsidian Athenaeum\n';
    mdContent += `*Exported on ${new Date().toLocaleDateString()}*\n\n---\n\n`;
    notes.forEach((note, index) => {
      mdContent += `### ${index + 1}. ${note.bookTitle}\n`;
      mdContent += `**Date:** ${new Date(note.createdAt).toLocaleDateString()}\n\n`;
      mdContent += `> ${note.content}\n\n---\n\n`;
    });
    const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Obsidian_Study_Notes_${Date.now()}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Scriptorium Journal &amp; Book Notes"
      subtitle="Save quote reflections, analysis, and marginalia per manuscript"
      maxW="min(92vw, 46rem)"
      showClose
      aria-label="Notes journal"
    >
      {/* Action & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search your analytical notes…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input pl-9 whitespace-nowrap"
          />
        </div>
        <div className="flex gap-2">
          {notes.length > 0 && (
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="btn-secondary whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Export Markdown</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsAdding(!isAdding)}
            className="btn-primary whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">New Note</span>
          </button>
        </div>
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

      {/* Add Note Form */}
      {isAdding && (
        <form onSubmit={handleSaveNote} className="surface shadow-[var(--shadow-raised)] p-4 rounded-[var(--radius-md)] border border-[var(--border-hairline)] mb-6 space-y-3">
          <div>
            <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] mb-1.5 whitespace-nowrap">Select Manuscript</label>
            <select
              value={selectedBookId}
              onChange={(e) => setSelectedBookId(e.target.value)}
              className="input w-full"
            >
              {BOOKS_DATA.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.title} — ({book.author})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] mb-1.5 whitespace-nowrap">Analytical Note / Quote Reflection</label>
            <textarea
              rows={3}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Inscribe your thoughts, quote highlights, or symbolic analysis…"
              className="input"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="btn-secondary whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary whitespace-nowrap"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Inscribe Note</span>
            </button>
          </div>
        </form>
      )}

      {/* Notes List */}
      <div className="max-h-[55vh] overflow-y-auto pr-1 space-y-3">
        {filteredNotes.length === 0 ? (
          <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] p-12 text-center border border-[var(--border-hairline)]">
            <BookOpen className="mb-4 w-10 h-10 text-[var(--text-muted)] mx-auto" aria-hidden="true" />
            <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)]">No notes recorded yet in the Scriptorium.</p>
            <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-muted)] mt-1">Click “New Note” to save quote reflections or analysis.</p>
          </div>
        ) : (
          filteredNotes.map((note) => (
            <div key={note.id} className="surface shadow-[var(--shadow-raised)] p-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] space-y-1 group">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-display text-title-sm text-[var(--accent-primary)] leading-none">{note.bookTitle}</span>
                  <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">{new Date(note.createdAt).toLocaleDateString()}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteNote(note.id)}
                  className="p-1 text-[var(--text-secondary)] hover:text-[var(--status-error)] rounded hover:bg-[var(--bg-recessed)] transition"
                  title="Delete Note"
                  aria-label="Delete Note"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <p className="font-ui text-body text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                {note.content}
              </p>
            </div>
          ))
        )}
      </div>
    </Modal>
  );
};
