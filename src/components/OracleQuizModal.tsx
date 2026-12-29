import React, { useState } from 'react';
import { Book, UserAccount } from '../types';
import { BOOKS_DATA } from '../data/books';
import { Sparkles, Compass, Shield, BookOpen, RefreshCw, X } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Numeric } from './ui/Numeric';

interface Question {
  id: number;
  text: string;
  options: {
    label: string;
    archetype: 'raven' | 'alchemist' | 'promethean' | 'strategist';
  }[];
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    text: 'When reading late at night, where is your ideal sanctuary?',
    options: [
      { label: 'A rain-slicked window nook surrounded by leatherbound folios', archetype: 'raven' },
      { label: 'A candlelit secret vault hidden behind a moving bookcase', archetype: 'alchemist' },
      { label: 'A high-tech control tower overlooking a neon dystopian city', archetype: 'promethean' },
      { label: 'A quiet criminal hideout planning an impossible midnight heist', archetype: 'strategist' },
    ],
  },
  {
    id: 2,
    text: 'Which philosophical dilemma fascinates your intellect the most?',
    options: [
      { label: 'The vanity of human ambition vs aesthetic immortality', archetype: 'raven' },
      { label: 'Ancient forbidden magic vs ethical responsibility', archetype: 'alchemist' },
      { label: 'Totalitarian state surveillance vs individual freedom', archetype: 'promethean' },
      { label: 'Moral ambiguity in survival vs loyalty among outcasts', archetype: 'strategist' },
    ],
  },
  {
    id: 3,
    text: 'What companion artifact would you carry into the dark?',
    options: [
      { label: 'A worn pocket edition of Poe\u2019s unexpurgated poems', archetype: 'raven' },
      { label: 'An ancient brass astrolabe inscribed with alchemical runes', archetype: 'alchemist' },
      { label: 'An encrypted datapad revealing government secrets', archetype: 'promethean' },
      { label: 'A silver pocket watch concealing a hidden master key', archetype: 'strategist' },
    ],
  },
  {
    id: 4,
    text: 'When facing an insurmountable mystery, what is your approach?',
    options: [
      { label: 'Deconstruct language, symbols, and psychological motives', archetype: 'raven' },
      { label: 'Consult obscure manuscripts and forgotten elemental lore', archetype: 'alchemist' },
      { label: 'Examine systemic flaws and invent a disruptive solution', archetype: 'promethean' },
      { label: 'Calculate all risk variables and outsmart the opposition', archetype: 'strategist' },
    ],
  },
  {
    id: 5,
    text: 'Which gothic quote speaks most deeply to your soul?',
    options: [
      { label: '"Look into the abyss, and see what reflects back."', archetype: 'raven' },
      { label: '"Knowledge is dangerous when uncontrolled."', archetype: 'alchemist' },
      { label: '"It was a bright cold day in April, and the clocks were striking thirteen."', archetype: 'promethean' },
      { label: '"No mourners. No funerals."', archetype: 'strategist' },
    ],
  },
];

const ARCHETYPE_INFO: Record<string, { title: string; subtitle: string; description: string; recommendedCategories: string[]; color: string }> = {
  raven: {
    title: 'The Raven Scholar',
    subtitle: 'Master of Psychological Depth & Gothic Aesthetics',
    description: 'You seek beauty in dark places, fascinated by mortality, dual human nature, and rich literary prose.',
    recommendedCategories: ['Gothic Horror', 'Dark Academia'],
    color: 'border-[var(--accent-secondary-strong)] text-[var(--accent-secondary-strong)] bg-[var(--accent-secondary-soft)]',
  },
  alchemist: {
    title: 'The Cryptic Alchemist',
    subtitle: 'Seeker of Ancient Lore & Mythic Magic',
    description: 'You are drawn to forgotten magic, ancient elemental secrets, and expansive world-building.',
    recommendedCategories: ['Dark Fantasy', 'Adventure'],
    color: 'border-[var(--accent-secondary-strong)] text-[var(--accent-secondary-strong)] bg-[var(--accent-secondary-soft)]',
  },
  promethean: {
    title: 'The Promethean Innovator',
    subtitle: 'Disruptor of Dystopian Systems',
    description: 'You question authority, analyze state control, and thrive on futuristic speculative fiction.',
    recommendedCategories: ['Sci-Fi Dystopia', 'Analytical Non-Fiction'],
    color: 'border-[var(--accent-primary)] text-[var(--accent-primary)] bg-[var(--accent-primary-soft)]',
  },
  strategist: {
    title: 'The Phantom Strategist',
    subtitle: 'Master of Tactical Heists & High-Stakes Mysteries',
    description: 'You love sharp dialogue, clever twists, morally gray heroes, and impossible heist plots.',
    recommendedCategories: ['Classic Mystery', 'Dark Fantasy'],
    color: 'border-[var(--status-error)] text-[var(--status-error)] bg-[var(--status-error-soft)]',
  },
};

interface OracleQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBook: (book: Book) => void;
  user: UserAccount | null;
}

export const OracleQuizModal: React.FC<OracleQuizModalProps> = ({
  isOpen,
  onClose,
  onSelectBook,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [resultArchetype, setResultArchetype] = useState<string | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);

  if (!isOpen) return null;

  const handleSelectOption = (archetype: string) => {
    const nextAnswers = { ...answers, [currentStep]: archetype };
    setAnswers(nextAnswers);

    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      const counts: Record<string, number> = { raven: 0, alchemist: 0, promethean: 0, strategist: 0 };
      Object.values(nextAnswers).forEach((arch) => {
        const key = arch as string;
        counts[key] = (counts[key] || 0) + 1;
      });

      let winner: string = 'raven';
      let maxCount = -1;
      Object.entries(counts).forEach(([arch, count]) => {
        if (count > maxCount) {
          maxCount = count;
          winner = arch;
        }
      });

      setResultArchetype(winner);
      fetchAiAnalysis(winner);
    }
  };

  const fetchAiAnalysis = async (archetypeKey: string) => {
    setLoadingAi(true);
    const arch = ARCHETYPE_INFO[archetypeKey];
    try {
      const res = await fetch('/api/oracle/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookTitle: `Archetype: ${arch.title}`,
          author: 'The Obsidian Oracle',
          queryType: 'analytical_breakdown',
          userQuery: `Provide an inspiring 2-paragraph gothic analysis for a reader sorted into "${arch.title}". Explain why their mind gravitates toward ${arch.recommendedCategories.join(' and ')}.`,
        }),
      });
      const data = await res.json();
      if (data.analysis) {
        setAiAnalysis(data.analysis);
      }
    } catch (e) {
      setAiAnalysis('The Obsidian Oracle perceives your affinity for shadows and intellectual pursuit.');
    } finally {
      setLoadingAi(false);
    }
  };

  const resetQuiz = () => {
    setCurrentStep(0);
    setAnswers({});
    setResultArchetype(null);
    setAiAnalysis('');
  };

  const recommendedBooks = resultArchetype
    ? BOOKS_DATA.filter((b) => ARCHETYPE_INFO[resultArchetype].recommendedCategories.includes(b.category)).slice(0, 4)
    : [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="The Oracle's Sorting Ceremony"
      subtitle="Discover your reading archetype and curated manuscripts"
      maxW="min(92vw, 34rem)"
      showClose
      aria-label="Oracle quiz"
    >
      {!resultArchetype ? (
        <div>
          <div className="mb-4 flex items-center justify-between text-[var(--text-meta-size)] text-[var(--text-secondary)]">
            <span>Question {currentStep + 1} of {QUESTIONS.length}</span>
            <span><Numeric value={Math.round(((currentStep + 1) / QUESTIONS.length) * 100)} />% Completed</span>
          </div>
          <div className="mb-6 h-1.5 w-full rounded-[var(--radius-pill)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent-primary)] rounded-[var(--radius-pill)] transition-colors transition-transform transition-opacity duration-300"
              style={{ width: `${((currentStep + 1) / QUESTIONS.length) * 100}%` }}
            />
          </div>

          <h4 className="mb-6 font-display text-title-sm text-[var(--text-primary)] leading-none">
            {QUESTIONS[currentStep].text}
          </h4>

          <div className="space-y-2">
            {QUESTIONS[currentStep].options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectOption(opt.archetype)}
                className="w-full rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-left text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] transition-colors transition-transform transition-opacity shadow-[var(--shadow-raised)] hover:bg-[var(--bg-elevated)] hover:border-[var(--border-hairline)] active:scale-[0.99]"
              >
                <span className="mr-2 font-display text-[var(--accent-secondary-strong)] font-semibold">{String.fromCharCode(65 + idx)}.</span>
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="max-h-[70vh] overflow-y-auto pr-1">
          <div className={`mb-6 rounded-[var(--radius-md)] border p-5 ${ARCHETYPE_INFO[resultArchetype].color}`}>
            <div className="flex items-center gap-3">
              <Compass className="w-6 h-6 text-[var(--accent-primary)]" aria-hidden="true" />
              <div>
                <h4 className="font-display text-title-sm text-[var(--text-primary)] leading-none">{ARCHETYPE_INFO[resultArchetype].title}</h4>
                <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)] italic leading-none">{ARCHETYPE_INFO[resultArchetype].subtitle}</p>
              </div>
            </div>
            <p className="mt-3 font-ui text-body text-[var(--text-secondary)] leading-relaxed">{ARCHETYPE_INFO[resultArchetype].description}</p>
          </div>

          <div className="mb-6 surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-4">
            <h5 className="mb-2 font-display text-title-sm text-[var(--text-primary)] leading-none flex items-center gap-2">
              <Sparkles className="w-3 h-3 text-[var(--accent-secondary-strong)]" aria-hidden="true" />
              Oracle's Insights
            </h5>
            {loadingAi ? (
              <div className="flex items-center gap-2 py-4 font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">
                <RefreshCw className="w-3 h-3 animate-spin" aria-hidden="true" />
                <span>The Oracle is interpreting your answers…</span>
              </div>
            ) : (
              <p className="font-ui text-body text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">{aiAnalysis}</p>
            )}
          </div>

          <h5 className="mb-3 font-display text-title-sm text-[var(--text-primary)] leading-none uppercase tracking-wider">
            Curated Manuscripts for Your Soul
          </h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--space-sm)] mb-6">
            {recommendedBooks.map((book) => (
              <div
                key={book.id}
                onClick={() => {
                  onSelectBook(book);
                  onClose();
                }}
                className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 transition-colors transition-transform transition-opacity hover:shadow-[var(--shadow-floating)] cursor-pointer"
              >
                <img
                  src={book.image}
                  alt={book.title}
                  className="mb-2 h-24 w-full rounded-[var(--radius-sm)] object-cover"
                  loading="lazy"
                />
                <h6 className="font-display text-title-sm text-[var(--text-primary)] leading-none line-clamp-1">{book.title}</h6>
                <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">{book.author}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              onClick={resetQuiz}
              className="flex items-center gap-1.5 font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              <span>Retake Ceremony</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-primary whitespace-nowrap"
            >
              <span className="hidden sm:inline whitespace-nowrap">Explore Library</span>
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};

