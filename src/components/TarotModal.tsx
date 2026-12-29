import React, { useState } from 'react';
import { Sparkles, RefreshCw, X, Eye, BookOpen } from 'lucide-react';
import { UserAccount } from '../types';
import { Modal } from './ui/Modal';

interface TarotCard {
  id: string;
  name: string;
  roman: string;
  meaning: string;
  recommendation: string;
  glyph: React.ElementType;
  color: string;
}

const TAROT_CARDS: TarotCard[] = [
  {
    id: 'raven',
    name: 'The Raven',
    roman: 'I',
    meaning: 'Deep psychological introspection, mortality, and hidden truths lingering in the dark.',
    recommendation: 'Tales of Mystery and Imagination by Edgar Allan Poe',
    glyph: BookOpen,
    color: 'border-[var(--accent-secondary-strong)] text-[var(--accent-secondary-strong)] bg-[var(--accent-secondary-soft)]',
  },
  {
    id: 'alchemist',
    name: 'The Alchemist',
    roman: 'II',
    meaning: 'Transformation, forbidden ambition, and tapping into hidden cosmic knowledge.',
    recommendation: 'Frankenstein by Mary Shelley',
    glyph: BookOpen,
    color: 'border-[var(--accent-secondary-strong)] text-[var(--accent-secondary-strong)] bg-[var(--accent-secondary-soft)]',
  },
  {
    id: 'tower',
    name: 'The Obsidian Tower',
    roman: 'XVI',
    meaning: 'Sudden revelation, shattering of false illusions, and intellectual rebirth.',
    recommendation: 'The Secret History by Donna Tartt',
    glyph: BookOpen,
    color: 'border-[var(--accent-primary)] text-[var(--accent-primary)] bg-[var(--accent-primary-soft)]',
  },
  {
    id: 'sovereign',
    name: 'The Dark Sovereign',
    roman: 'IV',
    meaning: 'Absolute authority, strategic dominance, and patient mastery over fate.',
    recommendation: 'The Count of Monte Cristo by Alexandre Dumas',
    glyph: BookOpen,
    color: 'border-[var(--status-error)] text-[var(--status-error)] bg-[var(--status-error-soft)]',
  },
  {
    id: 'specter',
    name: 'The Nocturnal Specter',
    roman: 'XIII',
    meaning: 'Embracing the unknown, nocturnal focus, and unlocking secrets of the shadow realm.',
    recommendation: 'Dracula by Bram Stoker',
    glyph: BookOpen,
    color: 'border-[var(--accent-primary)] text-[var(--accent-primary)] bg-[var(--accent-primary-soft)]',
  },
  {
    id: 'eldritch',
    name: 'The Cosmic Void',
    roman: '0',
    meaning: 'Existential wonder, ancient elder mysteries, and stepping beyond mortal boundaries.',
    recommendation: 'The Call of Cthulhu by H.P. Lovecraft',
    glyph: BookOpen,
    color: 'border-[var(--text-secondary)] text-[var(--text-secondary)] bg-[var(--bg-recessed)]',
  },
];

interface TarotModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TarotModal: React.FC<TarotModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [drawnCards, setDrawnCards] = useState<TarotCard[]>([]);
  const [isDrawn, setIsDrawn] = useState(false);

  if (!isOpen) return null;

  const handleDrawTarot = () => {
    const shuffled = [...TAROT_CARDS].sort(() => Math.random() - 0.5);
    setDrawnCards(shuffled.slice(0, 3));
    setIsDrawn(true);
  };

  const handleReset = () => {
    setDrawnCards([]);
    setIsDrawn(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Midnight Gothic Tarot"
      subtitle="Draw 3 dark tarot cards for your daily literary fortune"
      maxW="min(92vw, 40rem)"
      showClose
      aria-label="Tarot reading"
    >
      {!isDrawn ? (
        <div className="text-center py-6 space-y-5">
          <div className="flex justify-center gap-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-20 h-32 rounded-[var(--radius-md)] border-2 border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-center shadow-[var(--shadow-raised)] animate-pulse"
              >
                <Eye className="w-8 h-8 text-[var(--text-muted)]" aria-hidden="true" />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleDrawTarot}
            className="btn-primary whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 mr-2" aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">Draw 3 Dark Tarot Cards</span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* 3 Drawn Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--space-sm)]">
            {drawnCards.map((card, idx) => {
              const Glyph = card.glyph;
              return (
                <div
                  key={card.id}
                  className={`rounded-[var(--radius-md)] border p-4 flex flex-col items-center text-center shadow-[var(--shadow-raised)] hover:shadow-[var(--shadow-floating)] transition-colors transition-transform transition-opacity ${card.color}`}
                >
                  <span className="font-mono text-[var(--text-meta-size)] font-bold block">{card.roman}</span>
                  <Glyph className="w-10 h-10 text-[var(--accent-primary)] mb-1" aria-hidden="true" />
                  <h4 className="font-display text-title-sm text-[var(--text-primary)] leading-none">{card.name}</h4>
                  <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)] mt-2 leading-relaxed whitespace-pre-wrap">
                    {card.meaning}
                  </p>
                  <div className="mt-3 pt-2 border-t border-[var(--border-hairline)] flex items-center justify-center gap-1.5">
                    <BookOpen className="w-3 h-3 text-[var(--text-muted)]" aria-hidden="true" />
                    <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] whitespace-nowrap">{card.recommendation}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleReset}
              className="btn-secondary whitespace-nowrap flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Draw Again</span>
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};

