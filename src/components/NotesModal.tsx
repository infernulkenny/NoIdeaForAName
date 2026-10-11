import React, { useState } from 'react';
import { BookNote } from '../types';
import { BOOKS_DATA } from '../data/books';
import { FileText, Download, Trash2, Plus, X, Search, BookOpen } from 'lucide-react';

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

  if (!isOpen) return null;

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
  };

  const handleExportMarkdown = () => {
    if (notes.length === 0) return;

    let mdContent = `# 📜 Scriptorium Notebook — The Obsidian Athenaeum\n`;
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

  const filteredNotes = notes.filter(
    (n) =>
      n.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-purple-800/60 bg-[#12101b] p-6 shadow-2xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between border-b border-purple-900/40 pb-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-purple-400" />
            <h3 className="font-serif text-lg font-bold text-purple-100">
              Scriptorium Journal & Book Notes
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {notes.length > 0 && (
              <button
                onClick={handleExportMarkdown}
                className="flex items-center gap-1.5 rounded-lg border border-purple-700/50 bg-purple-900/40 px-3 py-1.5 text-xs font-medium text-purple-200 hover:bg-purple-800/60"
              >
                <Download className="h-3.5 w-3.5" />
                Export Markdown (.md)
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-purple-400 hover:bg-purple-900/40 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Action & Search Bar */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-purple-400" />
            <input
              type="text"
              placeholder="Search your analytical notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-purple-900/40 bg-purple-950/40 pl-9 pr-4 py-2 text-xs text-purple-100 placeholder-purple-400/60 focus:border-purple-500 focus:outline-none"
            />
          </div>
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-500 active:scale-95 transition-all"
          >
            <Plus className="h-4 w-4" />
            New Note
          </button>
        </div>

        {/* Add Note Form */}
        {isAdding && (
          <form onSubmit={handleSaveNote} className="mb-6 rounded-xl border border-purple-700/50 bg-purple-950/30 p-4 animate-in fade-in">
            <div className="mb-3">
              <label className="mb-1 block text-xs font-medium text-purple-300">
                Select Manuscript:
              </label>
              <select
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
                className="w-full rounded-lg border border-purple-900/60 bg-[#12101b] p-2 text-xs text-purple-100 focus:border-purple-500 focus:outline-none"
              >
                {BOOKS_DATA.map((book) => (
                  <option key={book.id} value={book.id}>
                    {book.title} — ({book.author})
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-3">
              <label className="mb-1 block text-xs font-medium text-purple-300">
                Analytical Note / Quote Reflection:
              </label>
              <textarea
                rows={3}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Inscribe your thoughts, quote highlights, or symbolic analysis..."
                className="w-full rounded-lg border border-purple-900/60 bg-[#12101b] p-3 text-xs text-purple-100 placeholder-purple-400/50 focus:border-purple-500 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="rounded-lg px-3 py-1.5 text-xs text-purple-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-purple-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-purple-500"
              >
                Inscribe Note
              </button>
            </div>
          </form>
        )}

        {/* Notes List */}
        <div className="max-h-[55vh] overflow-y-auto pr-1 space-y-3">
          {filteredNotes.length === 0 ? (
            <div className="py-12 text-center text-purple-400">
              <BookOpen className="mx-auto mb-2 h-8 w-8 opacity-40" />
              <p className="text-xs">No notes recorded yet in the Scriptorium.</p>
              <p className="text-[10px] text-purple-400/60">Click "New Note" to save quote reflections or analysis.</p>
            </div>
          ) : (
            filteredNotes.map((note) => (
              <div
                key={note.id}
                className="group relative rounded-xl border border-purple-900/40 bg-purple-950/20 p-4 transition-all hover:border-purple-500/60 hover:bg-purple-950/40"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-serif text-xs font-bold text-purple-200">
                    {note.bookTitle}
                  </span>
                  <span className="text-[10px] text-purple-400">
                    {new Date(note.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-purple-100/90 whitespace-pre-wrap">
                  {note.content}
                </p>
                <button
                  onClick={() => onDeleteNote(note.id)}
                  className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 text-purple-400 hover:text-rose-400 transition-all"
                  title="Delete Note"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
