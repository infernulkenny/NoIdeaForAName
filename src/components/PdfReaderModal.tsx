import React, { useState, useEffect } from 'react';
import { Book, BookNote, UserAccount } from '../types';
import { X, FileText, Download, Moon, Sun, Plus, Save, Trash2, Sparkles, BookOpen, ExternalLink } from 'lucide-react';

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
  onOpenOracle
}) => {
  const [activeTab, setActiveTab] = useState<'reader' | 'notes' | 'excerpt'>('reader');
  const [isDarkModeFilter, setIsDarkModeFilter] = useState(true);
  
  // Notes State
  const [notes, setNotes] = useState<BookNote[]>([]);
  const [newChapter, setNewChapter] = useState('Chapter 1');
  const [newContent, setNewContent] = useState('');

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

  if (!book) return null;

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim() || !user) return;

    const note: BookNote = {
      id: Date.now().toString(),
      bookId: book.id,
      chapter: newChapter.trim() || 'General Thoughts',
      content: newContent.trim(),
      createdAt: new Date().toLocaleDateString(),
    };

    const updated = [note, ...notes];
    setNotes(updated);
    setNewContent('');

    if (user) {
      const storageKey = `notes_${user.username}_${book.id}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    }
  };

  const handleDeleteNote = (id: string) => {
    const updated = notes.filter(n => n.id !== id);
    setNotes(updated);
    if (user) {
      const storageKey = `notes_${user.username}_${book.id}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = book.pdfUrl;
    link.target = '_blank';
    link.download = `${book.title.replace(/[^a-zA-Z0-0]/g, '_')}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/95 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-5xl h-[92vh] bg-[#080808] border border-[#2a1a1a] rounded-none flex flex-col overflow-hidden text-[#d1d1d1] shadow-2xl gothic-glow-crimson">
        
        {/* Top Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between p-4 bg-[#0a0a0a] border-b border-[#2a1a1a] gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 border border-[#8b0000] bg-black text-[#8b0000]">
              <FileText className="w-5 h-5 text-[#8b0000]" />
            </div>
            <div>
              <h2 className="font-cinzel text-base sm:text-lg uppercase tracking-[0.15em] font-light text-[#e5e5e5] line-clamp-1">
                {book.title}
              </h2>
              <p className="font-garamond italic text-xs text-[#7a7a7a]">
                Gothic Manuscript Codex • {book.author}
              </p>
            </div>
          </div>

          {/* Reader Action Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsDarkModeFilter(!isDarkModeFilter)}
              className="p-2 bg-[#080808] border border-[#2a1a1a] text-[#7a7a7a] hover:text-[#e5e5e5] transition"
              title="Toggle Night Tint Mode"
            >
              {isDarkModeFilter ? <Moon className="w-4 h-4 text-[#d1d1d1]" /> : <Sun className="w-4 h-4 text-amber-500" />}
            </button>

            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#080808] hover:bg-[#111] border border-[#2a1a1a] text-[#d1d1d1] text-xs font-mono uppercase tracking-wider transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download PDF</span>
            </button>

            <button
              onClick={() => onOpenOracle(book)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#8b0000] hover:bg-[#a00000] border border-[#8b0000] text-white text-xs font-mono uppercase tracking-wider transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-white" />
              <span className="hidden sm:inline">Ask AI Oracle</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 bg-[#080808] border border-[#2a1a1a] text-[#7a7a7a] hover:text-[#8b0000] transition ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-[#0a0a0a] border-b border-[#2a1a1a] px-4 pt-2 gap-2 font-mono text-[11px] uppercase tracking-widest">
          <button
            onClick={() => setActiveTab('reader')}
            className={`px-4 py-2 font-mono text-xs uppercase tracking-wider border-b-2 transition ${
              activeTab === 'reader'
                ? 'border-[#8b0000] text-[#8b0000] bg-[#050505]'
                : 'border-transparent text-[#7a7a7a] hover:text-white'
            }`}
          >
            📄 PDF Viewer
          </button>
          <button
            onClick={() => setActiveTab('notes')}
            className={`px-4 py-2 font-mono text-xs uppercase tracking-wider border-b-2 transition ${
              activeTab === 'notes'
                ? 'border-[#8b0000] text-[#8b0000] bg-[#050505]'
                : 'border-transparent text-[#7a7a7a] hover:text-white'
            }`}
          >
            ✏️ Margin Notes ({notes.length})
          </button>
          <button
            onClick={() => setActiveTab('excerpt')}
            className={`px-4 py-2 font-mono text-xs uppercase tracking-wider border-b-2 transition ${
              activeTab === 'excerpt'
                ? 'border-[#8b0000] text-[#8b0000] bg-[#050505]'
                : 'border-transparent text-[#7a7a7a] hover:text-white'
            }`}
          >
            📖 Excerpt & Overview
          </button>
        </div>

        {/* Tab Content Area */}
        <div className="flex-1 bg-[#050505] overflow-hidden relative">
          
          {/* TAB 1: PDF Viewer */}
          {activeTab === 'reader' && (
            <div className="w-full h-full flex flex-col items-center justify-center relative p-2">
              <iframe
                src={book.pdfUrl}
                title={book.title}
                className={`w-full h-full rounded-none border border-[#2a1a1a] shadow-inner ${
                  isDarkModeFilter ? 'invert opacity-90 contrast-125' : ''
                }`}
              />
              <div className="absolute bottom-4 right-6 bg-black/90 px-3 py-1.5 border border-[#2a1a1a] text-[11px] font-mono text-[#7a7a7a] flex items-center gap-2">
                <span>PDF Link Active</span>
                <a
                  href={book.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#8b0000] hover:underline flex items-center gap-0.5"
                >
                  <ExternalLink className="w-3 h-3" /> External
                </a>
              </div>
            </div>
          )}

          {/* TAB 2: Analytical Margin Notes */}
          {activeTab === 'notes' && (
            <div className="w-full h-full p-4 sm:p-6 overflow-y-auto space-y-6">
              <div className="bg-[#080808] border border-[#2a1a1a] p-4">
                <h3 className="font-cinzel text-xs uppercase tracking-wider font-semibold text-[#e5e5e5] mb-2 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#8b0000]" /> Inscribe Analytical Note / Chapter Theory
                </h3>
                {user ? (
                  <form onSubmit={handleAddNote} className="space-y-3">
                    <input
                      type="text"
                      value={newChapter}
                      onChange={(e) => setNewChapter(e.target.value)}
                      placeholder="Chapter / Section Title (e.g. Chapter 3: The Crypt)"
                      className="w-full bg-[#050505] border border-[#2a1a1a] px-3 py-2 text-xs text-[#e5e5e5] placeholder-[#4a4a4a] font-mono focus:outline-none focus:border-[#8b0000]"
                    />
                    <textarea
                      rows={3}
                      value={newContent}
                      onChange={(e) => setNewContent(e.target.value)}
                      placeholder="Jot down your critical analysis, symbolic motifs, or theories..."
                      className="w-full bg-[#050505] border border-[#2a1a1a] p-3 text-xs text-[#e5e5e5] placeholder-[#4a4a4a] font-mono focus:outline-none focus:border-[#8b0000] resize-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#8b0000] hover:bg-[#a00000] border border-[#8b0000] text-white font-mono text-xs uppercase tracking-wider transition flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" /> Save Note
                    </button>
                  </form>
                ) : (
                  <p className="text-xs font-mono text-[#8b0000]">
                    Please log into your Vault to save persistent margin notes.
                  </p>
                )}
              </div>

              {/* Saved Notes List */}
              <div className="space-y-3">
                <h4 className="font-cinzel text-xs uppercase tracking-wider font-semibold text-[#7a7a7a]">
                  Recorded Notes & Hypotheses ({notes.length})
                </h4>
                {notes.length === 0 ? (
                  <p className="text-xs font-mono text-[#4a4a4a] italic">
                    No margin notes inscribed yet for this tome.
                  </p>
                ) : (
                  notes.map((n) => (
                    <div
                      key={n.id}
                      className="p-4 bg-[#080808] border border-[#2a1a1a] space-y-1 relative group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-cinzel text-xs font-semibold text-[#8b0000]">
                          {n.chapter}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-[#4a4a4a]">
                            {n.createdAt}
                          </span>
                          {user && (
                            <button
                              onClick={() => handleDeleteNote(n.id)}
                              className="text-[#7a7a7a] hover:text-[#8b0000] transition"
                              title="Delete Note"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-[#d1d1d1] font-garamond leading-relaxed">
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
            <div className="w-full h-full p-6 overflow-y-auto space-y-6">
              <div className="p-5 bg-[#080808] border border-[#2a1a1a] space-y-3">
                <h3 className="font-cinzel text-sm uppercase tracking-wider font-semibold text-[#e5e5e5]">
                  Analytical Prompt for Readers
                </h3>
                <p className="font-garamond italic text-sm text-[#d1d1d1] leading-relaxed bg-[#050505] p-4 border border-[#2a1a1a]">
                  "{book.analyticalPrompt}"
                </p>
              </div>

              <div className="p-5 bg-[#080808] border border-[#2a1a1a] space-y-3">
                <h3 className="font-cinzel text-sm uppercase tracking-wider font-semibold text-[#e5e5e5]">
                  Manuscript Opening Excerpt
                </h3>
                <p className="font-garamond text-base text-[#d1d1d1] leading-relaxed tracking-wide bg-[#050505] p-5 border border-[#2a1a1a] font-serif whitespace-pre-line">
                  {book.sampleExcerpt}
                </p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
