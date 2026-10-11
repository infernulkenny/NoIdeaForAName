import React, { useState } from 'react';
import { Book, UserAccount } from '../types';
import { BOOKS_DATA } from '../data/books';
import { Sparkles, Compass, Shield, BookOpen, RefreshCw, X } from 'lucide-react';

interface OracleQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBook: (book: Book) => void;
  user: UserAccount | null;
}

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
      { label: 'A worn pocket edition of Poe’s unexpurgated poems', archetype: 'raven' },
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

const ARCHETYPE_INFO = {
  raven: {
    title: 'The Raven Scholar',
    subtitle: 'Master of Psychological Depth & Gothic Aesthetics',
    description: 'You seek beauty in dark places, fascinated by mortality, dual human nature, and rich literary prose.',
    recommendedCategories: ['Gothic Horror', 'Dark Academia'],
    color: 'from-purple-900 to-indigo-950 border-purple-500',
  },
  alchemist: {
    title: 'The Cryptic Alchemist',
    subtitle: 'Seeker of Ancient Lore & Mythic Magic',
    description: 'You are drawn to forgotten magic, ancient elemental secrets, and expansive world-building.',
    recommendedCategories: ['Dark Fantasy', 'Adventure'],
    color: 'from-amber-900 to-stone-950 border-amber-500',
  },
  promethean: {
    title: 'The Promethean Innovator',
    subtitle: 'Disruptor of Dystopian Systems',
    description: 'You question authority, analyze state control, and thrive on futuristic speculative fiction.',
    recommendedCategories: ['Sci-Fi Dystopia', 'Analytical Non-Fiction'],
    color: 'from-emerald-900 to-teal-950 border-emerald-500',
  },
  strategist: {
    title: 'The Phantom Strategist',
    subtitle: 'Master of Tactical Heists & High-Stakes Mysteries',
    description: 'You love sharp dialogue, clever twists, morally gray heroes, and impossible heist plots.',
    recommendedCategories: ['Classic Mystery', 'Dark Fantasy'],
    color: 'from-rose-900 to-zinc-950 border-rose-500',
  },
};

export const OracleQuizModal: React.FC<OracleQuizModalProps> = ({
  isOpen,
  onClose,
  onSelectBook,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [resultArchetype, setResultArchetype] = useState<keyof typeof ARCHETYPE_INFO | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);

  if (!isOpen) return null;

  const handleSelectOption = (archetype: string) => {
    const nextAnswers = { ...answers, [currentStep]: archetype };
    setAnswers(nextAnswers);

    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Calculate winner
      const counts: Record<string, number> = { raven: 0, alchemist: 0, promethean: 0, strategist: 0 };
      Object.values(nextAnswers).forEach((arch) => {
        const key = arch as string;
        counts[key] = (counts[key] || 0) + 1;
      });

      let winner: keyof typeof ARCHETYPE_INFO = 'raven';
      let maxCount = -1;
      Object.entries(counts).forEach(([arch, count]) => {
        if (count > maxCount) {
          maxCount = count;
          winner = arch as keyof typeof ARCHETYPE_INFO;
        }
      });

      setResultArchetype(winner);
      fetchAiAnalysis(winner);
    }
  };

  const fetchAiAnalysis = async (archetypeKey: keyof typeof ARCHETYPE_INFO) => {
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
          userQuery: `Provide an inspiring 2-paragraph gothic analysis for a teenage reader sorted into "${arch.title}". Explain why their mind gravitates toward ${arch.recommendedCategories.join(' and ')}.`,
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

  // Filter recommended books
  const recommendedBooks = resultArchetype
    ? BOOKS_DATA.filter((b) => ARCHETYPE_INFO[resultArchetype].recommendedCategories.includes(b.category)).slice(0, 4)
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-purple-800/60 bg-[#12101b] p-6 shadow-2xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between border-b border-purple-900/40 pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-400 animate-pulse" />
            <h3 className="font-serif text-lg font-bold text-purple-100">
              The Oracle's Sorting Ceremony
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-purple-400 hover:bg-purple-900/40 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quiz Steps */}
        {!resultArchetype ? (
          <div>
            {/* Progress bar */}
            <div className="mb-4 flex items-center justify-between text-xs text-purple-400">
              <span>Question {currentStep + 1} of {QUESTIONS.length}</span>
              <span>{Math.round(((currentStep + 1) / QUESTIONS.length) * 100)}% Completed</span>
            </div>
            <div className="mb-6 h-1.5 w-full rounded-full bg-purple-950">
              <div
                className="h-1.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-500 transition-all duration-300"
                style={{ width: `${((currentStep + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>

            {/* Question Text */}
            <h4 className="mb-6 font-serif text-base font-semibold text-purple-100">
              {QUESTIONS[currentStep].text}
            </h4>

            {/* Options */}
            <div className="space-y-3">
              {QUESTIONS[currentStep].options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(opt.archetype)}
                  className="w-full rounded-xl border border-purple-900/40 bg-purple-950/30 p-3.5 text-left text-xs font-medium text-purple-200 transition-all hover:border-purple-500 hover:bg-purple-900/50 hover:text-white active:scale-[0.99]"
                >
                  <span className="mr-2 text-purple-400 font-serif font-bold">{String.fromCharCode(65 + idx)}.</span>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Results Panel */
          <div className="max-h-[75vh] overflow-y-auto pr-1">
            <div className={`mb-6 rounded-xl border bg-gradient-to-br p-5 ${ARCHETYPE_INFO[resultArchetype].color}`}>
              <div className="flex items-center gap-3">
                <Compass className="h-8 w-8 text-purple-300 animate-spin-slow" />
                <div>
                  <h4 className="font-serif text-xl font-bold text-white">
                    {ARCHETYPE_INFO[resultArchetype].title}
                  </h4>
                  <p className="text-xs text-purple-200/80 font-serif italic">
                    {ARCHETYPE_INFO[resultArchetype].subtitle}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-purple-100">
                {ARCHETYPE_INFO[resultArchetype].description}
              </p>
            </div>

            {/* AI Rationale */}
            <div className="mb-6 rounded-xl border border-purple-900/40 bg-purple-950/20 p-4">
              <h5 className="mb-2 font-serif text-xs font-semibold text-purple-300 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                Oracle’s Insights
              </h5>
              {loadingAi ? (
                <div className="flex items-center gap-2 py-4 text-xs text-purple-400">
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>The Oracle is interpreting your answers...</span>
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-purple-200/90 whitespace-pre-line">
                  {aiAnalysis}
                </p>
              )}
            </div>

            {/* Recommended Stack */}
            <h5 className="mb-3 font-serif text-xs font-semibold tracking-wider text-purple-300 uppercase">
              Curated Manuscripts for Your Soul
            </h5>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {recommendedBooks.map((book) => (
                <div
                  key={book.id}
                  onClick={() => {
                    onSelectBook(book);
                    onClose();
                  }}
                  className="cursor-pointer rounded-xl border border-purple-900/40 bg-purple-950/30 p-2.5 transition-all hover:border-purple-500 hover:bg-purple-900/40"
                >
                  <img
                    src={book.image}
                    alt={book.title}
                    className="mb-2 h-24 w-full rounded-lg object-cover"
                  />
                  <h6 className="font-serif text-xs font-bold text-purple-100 line-clamp-1">
                    {book.title}
                  </h6>
                  <p className="text-[10px] text-purple-400">{book.author}</p>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-purple-900/40 pt-4">
              <button
                onClick={resetQuiz}
                className="flex items-center gap-1.5 text-xs text-purple-400 hover:text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retake Ceremony
              </button>
              <button
                onClick={onClose}
                className="rounded-xl bg-purple-600 px-5 py-2 text-xs font-semibold text-white hover:bg-purple-500"
              >
                Explore Library
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
