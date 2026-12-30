import React, { useCallback, useState } from 'react';
import { BookOpen, Play, ChevronRight } from 'lucide-react';
import { Book } from '../types';
import { LiquidHeartButton } from './MotionPrimitives';
import { Card3DTilt } from './CrazyTransitions';
import { Modal } from './ui/Modal';

const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const SPINE_COLORS = [
  '#6852EB', '#E04F8A', '#14B8A6', '#F59E0B', '#8B5CF6', '#3B82F6',
  '#F43F5E', '#FBBF24', '#10B981', '#6366F1', '#EC4899', '#06B6D4',
];

interface BookshelfSpineViewProps {
  books: Book[];
  mode: 'light' | 'dark';
  onReadPdf: (b: Book) => void;
  onToggleFavorite: (bookId: string) => void;
  className?: string;
}

interface SpinePreviewProps {
  book: Book;
  mode: 'light' | 'dark';
  isOpen: boolean;
  onClose: () => void;
  onReadPdf: (b: Book) => void;
  onToggleFavorite: (bookId: string) => void;
}

const SpinePreview: React.FC<SpinePreviewProps> = ({
  book,
  mode,
  isOpen,
  onClose,
  onReadPdf,
  onToggleFavorite,
}) => {
  if (!isOpen) return null;

  const textColor = mode === 'dark' ? '#F8F9F4' : '#141318';
  const cardBg = mode === 'dark' ? '#111015' : '#FFFFFF';
  const borderColor = mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={book.title}
      subtitle={`by ${book.author} • ${book.pageCount} Pages`}
      maxW="min(92vw, 48rem)"
      showClose
    >
      <div className="flex flex-col lg:flex-row gap-8 min-w-0">
        <div className="lg:w-1/3 flex flex-col items-center">
          <div className="relative aspect-[2/3] w-full max-w-xs rounded-xl overflow-hidden border border-white/10 mb-4">
            <img src={book.image} alt={book.title} className="w-full h-full object-cover" loading="lazy" />
            <div className="card-scrim" />
          </div>
          <div className="flex items-center gap-2 mb-4">
            <LiquidHeartButton isFilled={false} size={24} onToggle={() => onToggleFavorite(book.id)} className="shrink-0" />
            <span className="font-mono text-sm font-bold text-[#F5B942] numeric whitespace-nowrap">{book.rating.toFixed(1)}</span>
          </div>
          <button type="button" onClick={() => onReadPdf(book)} className="w-full py-3.5 rounded-xl bg-[#6852EB] text-xs font-bold text-white uppercase tracking-wider hover:bg-[#5B46D4] transition-colors whitespace-nowrap shadow-[var(--shadow-violet)]">
            Read Full Book <Play className="w-3 h-3 ml-1" aria-hidden="true" />
          </button>
        </div>
        <div className="lg:w-2/3 flex-1 min-w-0">
          <h3 className="font-display text-2xl font-bold text-[#F8F9F4] leading-tight mb-2 line-clamp-2">{book.title}</h3>
          <p className="text-[#B2B0C2] text-sm italic mb-4">by {book.author}</p>
          <p className="text-[#9E9CAC] text-sm leading-relaxed mb-6">{book.description}</p>
          <div className="flex flex-wrap gap-3 mb-6">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full border text-xs font-medium whitespace-nowrap shrink-0"
              style={{ borderColor, color: textColor, backgroundColor: mode === 'dark' ? '#1A1821' : '#F5F4F0' }}
            >
              {book.category}
            </span>
            <span className="font-mono text-xs font-bold text-[#9E9CAC] numeric whitespace-nowrap">{book.pageCount} Pages</span>
            <span className="font-mono text-xs font-bold text-[#9E9CAC] whitespace-nowrap">ISBN {book.isbn}</span>
          </div>
          <div className="bg-[#111015] rounded-xl p-5 border border-white/10">
            <h4 className="font-display text-sm font-bold text-[#F5B942] mb-3 uppercase tracking-wider">First Page</h4>
            <p className="text-[#9E9CAC] text-sm leading-relaxed italic">{book.sampleExcerpt}</p>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export const BookshelfSpineView: React.FC<BookshelfSpineViewProps> = ({
  books,
  mode,
  onReadPdf,
  onToggleFavorite,
  className = '',
}) => {
  const [previewBook, setPreviewBook] = useState<Book | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'shelf'>('shelf');

  const textColor = mode === 'dark' ? '#F8F9F4' : '#141318';
  const mutedColor = mode === 'dark' ? '#B2B0C2' : '#474552';
  const spineBorder = mode === 'dark' ? 'rgba(255,255,255,0.08)' : '#DCD8CC';

  const getSpineWidth = (pageCount: number) => {
    const minW = 28;
    const maxW = 96;
    const normalized = Math.min(Math.max(pageCount / 1200, 0.2), 1);
    return Math.round(minW + normalized * (maxW - minW));
  };

  const handleSpineClick = (book: Book) => {
    setPreviewBook(book);
  };

  const spineColor = (index: number) => SPINE_COLORS[index % SPINE_COLORS.length];

  return (
    <section className={`relative min-w-0 overflow-x-hidden ${className}`}>
      <div className="flex items-center gap-4 mb-6 min-w-0">
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: mutedColor }}>Browse View</span>
        <div className="flex items-center gap-2 border rounded-xl p-1"
          style={{
            borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC',
            backgroundColor: mode === 'dark' ? '#111015' : '#FFFFFF',
          }}
        >
          <button type="button" onClick={() => setViewMode('grid')}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${viewMode === 'grid' ? 'bg-[#6852EB] text-white' : 'text-[#9E9CAC] hover:text-[#F8F9F4]'}`}>
            Cover Grid
          </button>
          <button type="button" onClick={() => setViewMode('shelf')}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${viewMode === 'shelf' ? 'bg-[#6852EB] text-white' : 'text-[#9E9CAC] hover:text-[#F8F9F4]'}`}>
            3D Spine Shelf
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 min-w-0">
          {books.map((book, idx) => (
            <div key={book.id} className="min-w-0 group" onClick={() => handleSpineClick(book)}>
              <Card3DTilt intensity={6} className="relative overflow-hidden aspect-[2/3] rounded-xl border bg-white/5"
                style={{ borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC' }}
              >
                <img src={book.image} alt={book.title} className="w-full h-full object-cover" loading="lazy" />
                <div className="card-scrim" />
                <div className="absolute bottom-4 left-4 right-4 z-10">
                  <h4 className="font-bold text-[#F8F9F4] line-clamp-2">{book.title}</h4>
                  <p className="text-[10px] text-[#B2B0C2] mt-1">{book.author}</p>
                </div>
              </Card3DTilt>
            </div>
          ))}
        </div>
      ) : (
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2 min-w-0">
            {books.map((book, idx) => {
              const width = getSpineWidth(book.pageCount);
              const color = spineColor(idx);

              return (
                <div key={book.id} className="relative group cursor-pointer shrink-0" onClick={() => handleSpineClick(book)}
                  style={{
                    width: `${width}px`,
                    transform: REDUCED ? 'none' : 'translateY(0) rotateZ(0deg) scale(1)',
                    transition: REDUCED ? 'none' : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <div className="relative h-[260px] md:h-[320px] rounded-t-lg overflow-hidden border border-white/10 group"
                    style={{
                      background: `linear-gradient(180deg, ${color}dd 0%, ${color}bb 40%, ${color}88 100%)`,
                      borderColor: spineBorder,
                    }}
                  >
                    <div className="absolute top-0 left-0 right-0 h-2 border-b border-white/20" aria-hidden="true" />
                    <div className="absolute inset-0 flex items-center justify-center p-2" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>
                      <span className="text-[10px] font-bold tracking-wider text-white">
                        {book.title.length > 18 ? book.title.slice(0, 18) + '…' : book.title}
                      </span>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-2 border-t border-white/20" aria-hidden="true" />
                    <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8px] font-bold text-white/90 backdrop-blur-sm"
                      style={{ backgroundColor: 'rgba(20,19,24,0.6)', border: `1px solid ${color}` }}>
                      <span className="w-1 h-1 rounded-full" style={{ backgroundColor: '#FBBF24' }} aria-hidden="true" />
                      <span className="whitespace-nowrap">{book.author.split(' ').pop()}</span>
                    </div>
                    <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-60 transition-opacity duration-300" />
                    <div className="absolute inset-0 z-10 flex items-end justify-center p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <span className="px-2 py-1 rounded bg-[#E11D48] text-[9px] font-bold text-white whitespace-nowrap shadow-lg">Pull</span>
                    </div>
                  </div>
                  <div className="mt-2 text-center">
                    <h4 className="text-xs font-bold text-[#F8F9F4] line-clamp-1">{book.title}</h4>
                    <p className="text-[10px] text-[#9E9CAC] line-clamp-1">{book.author}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <SpinePreview
        book={previewBook!}
        mode={mode}
        isOpen={previewBook !== null}
        onClose={() => setPreviewBook(null)}
        onReadPdf={onReadPdf}
        onToggleFavorite={onToggleFavorite}
      />
    </section>
  );
};
