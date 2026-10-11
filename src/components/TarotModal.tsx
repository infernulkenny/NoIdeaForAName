import React, { useState } from 'react';
import { Sparkles, RefreshCw, X, Eye, BookOpen } from 'lucide-react';
import { UserAccount } from '../types';

interface TarotModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
}

interface TarotCard {
  id: string;
  name: string;
  roman: string;
  meaning: string;
  recommendation: string;
  icon: string;
  color: string;
}

const TAROT_CARDS: TarotCard[] = [
  {
    id: 'raven',
    name: 'The Raven',
    roman: 'I',
    meaning: 'Deep psychological introspection, mortality, and hidden truths lingering in the dark.',
    recommendation: 'Tales of Mystery and Imagination by Edgar Allan Poe',
    icon: '🦅',
    color: 'from-purple-950 to-black border-purple-600'
  },
  {
    id: 'alchemist',
    name: 'The Alchemist',
    roman: 'II',
    meaning: 'Transformation, forbidden ambition, and tapping into hidden cosmic knowledge.',
    recommendation: 'Frankenstein by Mary Shelley',
    icon: '🧪',
    color: 'from-amber-950 to-stone-950 border-amber-500'
  },
  {
    id: 'tower',
    name: 'The Obsidian Tower',
    roman: 'XVI',
    meaning: 'Sudden revelation, shattering of false illusions, and intellectual rebirth.',
    recommendation: 'The Secret History by Donna Tartt',
    icon: '🏰',
    color: 'from-blue-950 to-slate-950 border-blue-500'
  },
  {
    id: 'sovereign',
    name: 'The Dark Sovereign',
    roman: 'IV',
    meaning: 'Absolute authority, strategic dominance, and patient mastery over fate.',
    recommendation: 'The Count of Monte Cristo by Alexandre Dumas',
    icon: '👑',
    color: 'from-red-950 to-black border-red-600'
  },
  {
    id: 'specter',
    name: 'The Nocturnal Specter',
    roman: 'XIII',
    meaning: 'Embracing the unknown, nocturnal focus, and unlocking secrets of the shadow realm.',
    recommendation: 'Dracula by Bram Stoker',
    icon: '👻',
    color: 'from-indigo-950 to-slate-950 border-indigo-500'
  },
  {
    id: 'eldritch',
    name: 'The Cosmic Void',
    roman: '0',
    meaning: 'Existential wonder, ancient elder mysteries, and stepping beyond mortal boundaries.',
    recommendation: 'The Call of Cthulhu by H.P. Lovecraft',
    icon: '🐙',
    color: 'from-emerald-950 to-black border-emerald-500'
  }
];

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border-2 border-indigo-800 bg-[#0a0712] p-6 text-purple-100 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-indigo-900/40 pb-3">
          <div className="flex items-center gap-2">
            <Eye className="h-6 w-6 text-indigo-400" />
            <div>
              <h3 className="font-serif text-lg font-bold text-white tracking-wide">
                Midnight Gothic Tarot & Fortune Oracle 🔮
              </h3>
              <p className="text-xs text-indigo-300/70">Draw 3 dark tarot cards for your daily literary fortune</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-indigo-400 hover:bg-indigo-900/40 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Card Draw Section */}
        {!isDrawn ? (
          <div className="text-center py-10 space-y-6">
            <div className="flex justify-center gap-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="w-24 h-36 rounded-xl border-2 border-indigo-500/60 bg-gradient-to-br from-indigo-950 via-purple-950 to-black flex items-center justify-center text-2xl shadow-xl animate-pulse"
                >
                  🔮
                </div>
              ))}
            </div>

            <button
              onClick={handleDrawTarot}
              className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-3 text-xs font-bold text-white uppercase tracking-widest hover:from-indigo-500 hover:to-purple-500 shadow-xl"
            >
              ✨ Draw 3 Dark Tarot Cards
            </button>
          </div>
        ) : (
          <div className="space-y-6 animate-in zoom-in-95">
            {/* 3 Drawn Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {drawnCards.map((card, idx) => (
                <div
                  key={card.id}
                  className={`rounded-2xl border-2 bg-gradient-to-b ${card.color} p-4 text-center space-y-2 shadow-xl hover:scale-105 transition duration-300`}
                >
                  <span className="font-mono text-xs text-indigo-300 block font-bold">{card.roman}</span>
                  <div className="text-4xl py-1">{card.icon}</div>
                  <h4 className="font-serif text-base font-bold text-white">{card.name}</h4>
                  <p className="text-[11px] text-purple-200/90 leading-relaxed font-serif">{card.meaning}</p>
                  
                  <div className="pt-2 border-t border-purple-900/40 text-[10px] text-amber-300 font-semibold flex items-center justify-center gap-1">
                    <BookOpen className="h-3 w-3" />
                    <span>{card.recommendation}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-center">
              <button
                onClick={handleReset}
                className="flex items-center gap-2 rounded-xl border border-indigo-600/50 bg-indigo-950/60 px-6 py-2.5 text-xs font-bold text-indigo-200 hover:bg-indigo-900/60"
              >
                <RefreshCw className="h-4 w-4" /> Draw Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
