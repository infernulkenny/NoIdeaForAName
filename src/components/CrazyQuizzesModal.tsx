import React, { useState } from 'react';
import { Book, UserAccount, TriviaQuestion } from '../types';
import { Zap, Skull, CheckCircle2, XCircle, RefreshCw, X, Flame } from 'lucide-react';

interface CrazyQuizzesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBook?: (book: Book) => void;
  user: UserAccount | null;
  onUpdateUserStats?: (xpGain: number, quizScore?: number, villainResult?: string) => void;
}

const TRIVIA_QUESTIONS: TriviaQuestion[] = [
  // 🎒 CLASS 9 & 10 TEXTBOOK QUESTIONS
  {
    id: 1,
    category: 'class_9_10',
    categoryLabel: '🎒 Class 9 Physics',
    question: 'What is the SI unit of Force in Physics?',
    options: [
      'Joule (J)',
      'Newton (N = kg·m/s²)',
      'Pascal (Pa)',
      'Watt (W)'
    ],
    correctAnswer: 1,
    explanation: 'One Newton is defined as the force needed to accelerate a 1 kg mass at 1 m/s².'
  },
  {
    id: 2,
    category: 'class_9_10',
    categoryLabel: '🎒 Class 9 Biology',
    question: 'Which cell organelle is known as the "Suicide Bag" of the cell?',
    options: [
      'Mitochondria',
      'Golgi Body',
      'Lysosomes',
      'Ribosomes'
    ],
    correctAnswer: 2,
    explanation: 'Lysosomes contain powerful digestive enzymes that break down waste and self-destruct damaged cells.'
  },
  {
    id: 3,
    category: 'class_9_10',
    categoryLabel: '🎒 Class 9 Chemistry',
    question: 'What is the chemical formula of Rust formed on iron in moist air?',
    options: [
      'Fe₂O₃ · xH₂O',
      'FeS₂',
      'Fe(OH)₂',
      'FeO'
    ],
    correctAnswer: 0,
    explanation: 'Rust is hydrated Iron(III) oxide, written as Fe₂O₃ · xH₂O.'
  },
  {
    id: 4,
    category: 'class_9_10',
    categoryLabel: '🎒 Class 9 History',
    question: 'The storming of which royal fortress on July 14, 1789 marked the start of the French Revolution?',
    options: [
      'Versailles Palace',
      'Bastille',
      'Tuileries',
      'Louvre'
    ],
    correctAnswer: 1,
    explanation: 'The storming of the Bastille in Paris symbolized the overthrow of feudal autocracy.'
  },
  {
    id: 5,
    category: 'class_9_10',
    categoryLabel: '🎒 Class 10 Physics',
    question: 'What optical phenomenon causes light to bend when passing from air into water?',
    options: [
      'Total Internal Reflection',
      'Refraction',
      'Diffraction',
      'Polarization'
    ],
    correctAnswer: 1,
    explanation: 'Refraction is the bending of light waves due to a change in optical speed across media boundaries.'
  },
  {
    id: 6,
    category: 'class_9_10',
    categoryLabel: '🎒 Class 10 Chemistry',
    question: 'What is the pH value of pure neutral water at 25°C?',
    options: [
      'pH 0',
      'pH 5.5',
      'pH 7.0',
      'pH 14.0'
    ],
    correctAnswer: 2,
    explanation: 'Pure water has an equal concentration of H⁺ and OH⁻ ions, yielding a neutral pH of 7.0.'
  },
  {
    id: 7,
    category: 'class_9_10',
    categoryLabel: '🎒 Class 10 Biology',
    question: 'Which plant hormone causes shoots to bend towards light (Phototropism)?',
    options: [
      'Gibberellin',
      'Auxin',
      'Abscisic Acid',
      'Cytokinin'
    ],
    correctAnswer: 1,
    explanation: 'Auxin promotes cell elongation on the shaded side of plant stems, causing them to curve toward light.'
  },
  {
    id: 8,
    category: 'class_9_10',
    categoryLabel: '🎒 Class 10 History',
    question: 'Who launched the Non-Cooperation Movement in India in 1920?',
    options: [
      'Subhas Chandra Bose',
      'Mahatma Gandhi',
      'Jawaharlal Nehru',
      'Bhagat Singh'
    ],
    correctAnswer: 1,
    explanation: 'Mahatma Gandhi led the non-violent Non-Cooperation Movement to resist British colonial rule.'
  },

  // 🎓 CLASS 11 & 12 TEXTBOOK QUESTIONS
  {
    id: 9,
    category: 'class_11_12',
    categoryLabel: '🎓 Class 11 Physics',
    question: 'What fundamental physical law does the First Law of Thermodynamics express?',
    options: [
      'Conservation of Momentum',
      'Conservation of Energy',
      'Conservation of Mass',
      'Law of Increasing Entropy'
    ],
    correctAnswer: 1,
    explanation: 'The 1st Law states that energy cannot be created or destroyed (ΔU = Q - W).'
  },
  {
    id: 10,
    category: 'class_11_12',
    categoryLabel: '🎓 Class 11 Chemistry',
    question: 'What is the orbital hybridization of the central carbon in Methane (CH₄)?',
    options: [
      'sp',
      'sp²',
      'sp³',
      'sp³d'
    ],
    correctAnswer: 2,
    explanation: 'Carbon forms 4 equivalent sigma bonds with H atoms resulting in sp³ tetrahedral geometry.'
  },
  {
    id: 11,
    category: 'class_11_12',
    categoryLabel: '🎓 Class 11 Biology',
    question: 'Where do the Light Reactions of photosynthesis take place in plant cells?',
    options: [
      'Mitochondrial Matrix',
      'Thylakoid Membrane of Chloroplasts',
      'Stroma of Chloroplasts',
      'Cytoplasm'
    ],
    correctAnswer: 1,
    explanation: 'Thylakoid membranes hold chlorophyll photosystems that absorb photons to synthesize ATP & NADPH.'
  },
  {
    id: 12,
    category: 'class_11_12',
    categoryLabel: '🎓 Class 11 History',
    question: 'Which ancient Mesopotamian civilization created cuneiform writing on clay tablets?',
    options: [
      'Sumerians',
      'Persians',
      'Hittites',
      'Phoenicians'
    ],
    correctAnswer: 0,
    explanation: 'Sumerians developed wedge-shaped cuneiform around 3400 BCE in lower Mesopotamia.'
  },
  {
    id: 13,
    category: 'class_11_12',
    categoryLabel: '🎓 Class 12 Physics',
    question: 'What is the speed of electromagnetic radiation (light) in a vacuum?',
    options: [
      '3 × 10⁵ m/s',
      '3 × 10⁸ m/s',
      '3 × 10¹⁰ m/s',
      '1.5 × 10⁸ m/s'
    ],
    correctAnswer: 1,
    explanation: 'Light in vacuum travels at approximately 299,792,458 m/s (~3 × 10⁸ m/s).'
  },
  {
    id: 14,
    category: 'class_11_12',
    categoryLabel: '🎓 Class 12 Chemistry',
    question: 'Which functional group defines organic Aldehydes?',
    options: [
      '-OH (Hydroxyl)',
      '-CHO (Carbonyl + H)',
      '-COOH (Carboxyl)',
      '-CO- (Ketone)'
    ],
    correctAnswer: 1,
    explanation: 'Aldehydes contain a terminal -CHO carbonyl group.'
  },
  {
    id: 15,
    category: 'class_11_12',
    categoryLabel: '🎓 Class 12 Biology',
    question: 'Which enzyme unwinds the double-stranded DNA helix during replication?',
    options: [
      'DNA Polymerase',
      'DNA Ligase',
      'DNA Helicase',
      'RNA Primase'
    ],
    correctAnswer: 2,
    explanation: 'DNA Helicase breaks hydrogen bonds between nitrogenous base pairs to open the replication fork.'
  },
  {
    id: 16,
    category: 'class_11_12',
    categoryLabel: '🎓 Class 12 Economics',
    question: 'What market structure exists when a single seller dominates supply with no close substitutes?',
    options: [
      'Oligopoly',
      'Monopoly',
      'Perfect Competition',
      'Monopsony'
    ],
    correctAnswer: 1,
    explanation: 'A Monopoly is characterized by a single firm possessing exclusive control over a product or market.'
  },

  // 🌍 GENERAL KNOWLEDGE (GK) & WORLD TRIVIA
  {
    id: 17,
    category: 'gk_general',
    categoryLabel: '🌍 World Geography',
    question: 'What is the deepest oceanic trench on planet Earth?',
    options: [
      'Java Trench',
      'Mariana Trench (Challenger Deep)',
      'Puerto Rico Trench',
      'Sunda Trench'
    ],
    correctAnswer: 1,
    explanation: 'Challenger Deep in the Mariana Trench plunges ~10,994 meters (~36,000 ft) into the Pacific Ocean.'
  },
  {
    id: 18,
    category: 'gk_general',
    categoryLabel: '🌍 General Science',
    question: 'Which gas constitutes approximately 78% of Earth\'s atmosphere by volume?',
    options: [
      'Oxygen (O₂)',
      'Carbon Dioxide (CO₂)',
      'Nitrogen (N₂)',
      'Argon (Ar)'
    ],
    correctAnswer: 2,
    explanation: 'Earth\'s atmosphere consists of 78.08% Nitrogen, 20.95% Oxygen, and 0.93% Argon.'
  },
  {
    id: 19,
    category: 'gk_general',
    categoryLabel: '🌍 Famous Inventions',
    question: 'Who was granted the first US patent for the electric telephone in 1876?',
    options: [
      'Thomas Edison',
      'Nikola Tesla',
      'Alexander Graham Bell',
      'Guglielmo Marconi'
    ],
    correctAnswer: 2,
    explanation: 'Alexander Graham Bell received US Patent No. 174,465 for the telephone in March 1876.'
  },
  {
    id: 20,
    category: 'gk_general',
    categoryLabel: '🌍 Astronomy',
    question: 'Which planet in our Solar System has the most confirmed natural satellites (moons)?',
    options: [
      'Jupiter',
      'Saturn',
      'Neptune',
      'Uranus'
    ],
    correctAnswer: 1,
    explanation: 'Saturn holds the record with 146 officially recognized moons.'
  },

  // 🦇 GOTHIC & LITERARY CLASSICS
  {
    id: 21,
    category: 'literary',
    categoryLabel: '🦇 Gothic Literature',
    question: 'In Mary Shelley’s Frankenstein, what was Victor Frankenstein’s creature made of?',
    options: [
      'Pure mystical alchemical clay',
      'Dissected animal parts & stolen anatomical materials',
      'Demon invocations in a graveyard',
      'Lightning bolt fragments'
    ],
    correctAnswer: 1,
    explanation: 'Victor collected bones from charnel-houses and animal parts for his creation.'
  },
  {
    id: 22,
    category: 'literary',
    categoryLabel: '🦇 Gothic Horror',
    question: 'What weapon destroys Dracula in Bram Stoker’s original 1897 novel?',
    options: [
      'A wooden stake through the heart by Van Helsing',
      'Harker’s Kukri knife to the neck & Quincey Morris’s Bowie knife to the heart',
      'Direct sunlight at high noon',
      'Holy water thrown into his coffin'
    ],
    correctAnswer: 1,
    explanation: 'Harker slashes Dracula’s throat while Quincey Morris plunges a Bowie knife into his heart.'
  },
  {
    id: 23,
    category: 'literary',
    categoryLabel: '🦇 Classical Poetry',
    question: 'In Edgar Allan Poe’s "The Raven", what single word does the bird repeat?',
    options: [
      'Forevermore',
      'Nevermore',
      'Darkness',
      'Remember'
    ],
    correctAnswer: 1,
    explanation: 'Quoth the Raven: "Nevermore."'
  },
  {
    id: 24,
    category: 'literary',
    categoryLabel: '🦇 Classic Fiction',
    question: 'In Ray Bradbury’s Fahrenheit 451, what does the number 451 represent?',
    options: [
      'The antagonist’s room number',
      'The temperature at which book paper catches fire and burns',
      'The legal code banning books',
      'The speed of the hound'
    ],
    correctAnswer: 1,
    explanation: '451°F is the temperature at which book paper auto-ignites.'
  }
];

const VILLAIN_QUESTIONS = [
  {
    id: 1,
    text: 'When crossed or betrayed by someone, how do you handle your vengeance?',
    options: [
      { label: 'Patiently orchestrate a 14-year masterpiece of inescapable ruin.', villain: 'count' },
      { label: 'Unleash primordial fury and strike fear into their very soul.', villain: 'monster' },
      { label: 'Smile elegantly while masking your sins behind flawless charm.', villain: 'dorian' },
      { label: 'Manipulate shadow networks and outsmart them from behind a chessboard.', villain: 'moriarty' }
    ]
  },
  {
    id: 2,
    text: 'What is your core philosophical driving motivation?',
    options: [
      { label: 'Eternal life, dominance, and bloodline aristocracies.', villain: 'dracula' },
      { label: 'Absolute justice, order, and unbending duty.', villain: 'javert' },
      { label: 'Pure aesthetic pleasure and freedom from moral decay.', villain: 'dorian' },
      { label: 'Proving intellectual superiority over all lesser minds.', villain: 'moriarty' }
    ]
  },
  {
    id: 3,
    text: 'What is your greatest vulnerability or hidden tragedy?',
    options: [
      { label: 'Deep isolation and wanting to be understood by your creator.', villain: 'monster' },
      { label: 'An unseen canvas recording every stain of your dark soul.', villain: 'dorian' },
      { label: 'Rigid black-and-white morality that collapses under mercy.', villain: 'javert' },
      { label: 'Consuming obsession with an intellectual rival.', villain: 'moriarty' }
    ]
  }
];

const VILLAIN_RESULTS = {
  count: {
    name: 'The Count of Monte Cristo',
    title: 'The Mastermind of Cold Vengeance',
    quote: '“All human wisdom is contained in these two words: Wait and Hope.”',
    desc: 'You possess unmatched patience, strategic depth, and unwavering focus. When you target a goal, nothing in heaven or earth can divert your path.',
    icon: '⚔️',
    color: 'from-amber-900 to-stone-950 border-amber-500'
  },
  monster: {
    name: 'Frankenstein’s Creature',
    title: 'The Misunderstood Titan of Sorrow & Wrath',
    quote: '“If I cannot inspire love, I will cause fear!”',
    desc: 'You are deeply sensitive, intensely passionate, and possess immense latent strength. You hate hypocrisy and fight fiercely when wronged.',
    icon: '⚡',
    color: 'from-emerald-900 to-slate-950 border-emerald-500'
  },
  dorian: {
    name: 'Dorian Gray',
    title: 'The Aristocrat of Eternal Hedonism',
    quote: '“To define is to limit.”',
    desc: 'Charismatic, elegant, and fascinated by beauty, art, and life’s fine pleasures. You hide your deeper complexities under a pristine surface.',
    icon: '🥀',
    color: 'from-purple-900 to-indigo-950 border-purple-500'
  },
  moriarty: {
    name: 'Professor James Moriarty',
    title: 'The Napoleon of Crime',
    quote: '“All that I have to say has already crossed your mind.”',
    desc: 'A genius tactician who sees life as a grand puzzle. You operate best from behind the scenes, anticipating every move before others even begin.',
    icon: '♟️',
    color: 'from-rose-900 to-zinc-950 border-rose-500'
  },
  dracula: {
    name: 'Count Dracula',
    title: 'The Ancient Sovereign of Shadows',
    quote: '“Listen to them, the children of the night. What music they make!”',
    desc: 'Commanding, magnetic, and timeless. You command attention whenever you enter a room and possess an unyielding aura of authority.',
    icon: '🦇',
    color: 'from-[#500] to-black border-red-600'
  },
  javert: {
    name: 'Inspector Javert',
    title: 'The Unbending Guardian of Law',
    quote: '“There is output in order, precision in truth.”',
    desc: 'Uncompromisingly disciplined, dedicated, and hyper-principled. You believe in order and excel at holding standards high.',
    icon: '⚖️',
    color: 'from-blue-900 to-slate-950 border-blue-500'
  }
};

export const CrazyQuizzesModal: React.FC<CrazyQuizzesModalProps> = ({
  isOpen,
  onClose,
  onUpdateUserStats
}) => {
  const [activeTab, setActiveTab] = useState<'trivia' | 'villain'>('trivia');

  // Trivia State
  const [triviaStep, setTriviaStep] = useState(0);
  const [triviaScore, setTriviaScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [triviaStreak, setTriviaStreak] = useState(0);
  const [triviaFinished, setTriviaFinished] = useState(false);

  // Villain Quiz State
  const [villainStep, setVillainStep] = useState(0);
  const [villainAnswers, setVillainAnswers] = useState<string[]>([]);
  const [villainResult, setVillainResult] = useState<keyof typeof VILLAIN_RESULTS | null>(null);

  if (!isOpen) return null;

  // Trivia Handlers
  const handleAnswerTrivia = (index: number) => {
    if (isSubmitted) return;
    setSelectedOption(index);
  };

  const handleConfirmTrivia = () => {
    if (selectedOption === null) return;
    setIsSubmitted(true);
    const currentQ = TRIVIA_QUESTIONS[triviaStep];
    if (selectedOption === currentQ.correctAnswer) {
      setTriviaScore((prev) => prev + 10 + triviaStreak * 2);
      setTriviaStreak((prev) => prev + 1);
    } else {
      setTriviaStreak(0);
    }
  };

  const handleNextTrivia = () => {
    if (triviaStep + 1 < TRIVIA_QUESTIONS.length) {
      setTriviaStep((prev) => prev + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
    } else {
      setTriviaFinished(true);
      if (onUpdateUserStats) {
        onUpdateUserStats(triviaScore * 5, triviaScore);
      }
    }
  };

  const handleResetTrivia = () => {
    setTriviaStep(0);
    setTriviaScore(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setTriviaStreak(0);
    setTriviaFinished(false);
  };

  // Villain Handlers
  const handleSelectVillainOption = (villainKey: string) => {
    const updated = [...villainAnswers, villainKey];
    setVillainAnswers(updated);
    if (villainStep + 1 < VILLAIN_QUESTIONS.length) {
      setVillainStep((prev) => prev + 1);
    } else {
      // Calculate outcome
      const counts: Record<string, number> = {};
      updated.forEach((v) => {
        counts[v] = (counts[v] || 0) + 1;
      });
      let bestKey = 'dracula';
      let maxC = 0;
      Object.entries(counts).forEach(([k, val]) => {
        if (val > maxC) {
          maxC = val;
          bestKey = k;
        }
      });
      const res = bestKey as keyof typeof VILLAIN_RESULTS;
      setVillainResult(res);
      if (onUpdateUserStats) {
        onUpdateUserStats(150, undefined, VILLAIN_RESULTS[res].name);
      }
    }
  };

  const handleResetVillain = () => {
    setVillainStep(0);
    setVillainAnswers([]);
    setVillainResult(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-purple-800/60 bg-[#0d0a15] text-purple-100 shadow-2xl">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-purple-900/40 bg-purple-950/40 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-900/50 border border-purple-500/40 text-amber-400">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-white tracking-wide flex items-center gap-2">
                Gothic Quizzes & Lore Arena
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] text-amber-300 border border-amber-500/30">
                  CRAZY MODE
                </span>
              </h3>
              <p className="text-xs text-purple-300/70">Test your literary intellect & unlock dark titles</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-purple-400 hover:bg-purple-900/50 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-purple-900/40 bg-purple-950/20 px-6 py-2 gap-2">
          <button
            onClick={() => setActiveTab('trivia')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              activeTab === 'trivia'
                ? 'bg-purple-900/60 text-amber-300 border border-purple-500/50 shadow-md'
                : 'text-purple-300/70 hover:bg-purple-900/20 hover:text-white'
            }`}
          >
            <Zap className="h-4 w-4 text-amber-400" />
            ⚡ Gothic Trivia Duel
          </button>

          <button
            onClick={() => setActiveTab('villain')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              activeTab === 'villain'
                ? 'bg-purple-900/60 text-amber-300 border border-purple-500/50 shadow-md'
                : 'text-purple-300/70 hover:bg-purple-900/20 hover:text-white'
            }`}
          >
            <Skull className="h-4 w-4 text-rose-400" />
            💀 Which Gothic Villain Are You?
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {/* TRIVIA TAB */}
          {activeTab === 'trivia' && (
            <div>
              {!triviaFinished ? (
                <div className="space-y-6">
                  {/* Progress Header */}
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-purple-300/80">
                      Question {triviaStep + 1} of {TRIVIA_QUESTIONS.length}
                    </span>
                    <div className="flex items-center gap-4">
                      {triviaStreak > 1 && (
                        <span className="flex items-center gap-1 text-amber-400 animate-bounce">
                          <Flame className="h-4 w-4 fill-amber-400" /> {triviaStreak}x Streak!
                        </span>
                      )}
                      <span className="rounded-lg bg-amber-500/10 px-2.5 py-1 text-amber-300 border border-amber-500/30">
                        Score: {triviaScore} PTS
                      </span>
                    </div>
                  </div>

                  {/* Question Box */}
                  <div className="rounded-2xl border border-purple-800/50 bg-gradient-to-br from-purple-950/40 to-indigo-950/20 p-5 shadow-inner">
                    <h4 className="font-serif text-base font-semibold text-purple-100 leading-relaxed">
                      {TRIVIA_QUESTIONS[triviaStep].question}
                    </h4>
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-1 gap-3">
                    {TRIVIA_QUESTIONS[triviaStep].options.map((opt, idx) => {
                      let btnStyle = 'border-purple-900/40 bg-purple-950/20 text-purple-200 hover:border-purple-500/50 hover:bg-purple-900/30';
                      if (selectedOption === idx) {
                        btnStyle = 'border-amber-500/80 bg-amber-500/20 text-amber-200 font-semibold shadow-lg shadow-amber-950/50';
                      }
                      if (isSubmitted) {
                        if (idx === TRIVIA_QUESTIONS[triviaStep].correctAnswer) {
                          btnStyle = 'border-emerald-500 bg-emerald-950/50 text-emerald-200 font-bold';
                        } else if (selectedOption === idx) {
                          btnStyle = 'border-rose-500 bg-rose-950/50 text-rose-200';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          onClick={() => handleAnswerTrivia(idx)}
                          disabled={isSubmitted}
                          className={`flex items-center justify-between rounded-xl border p-4 text-left text-xs transition-all ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {isSubmitted && idx === TRIVIA_QUESTIONS[triviaStep].correctAnswer && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                          )}
                          {isSubmitted && selectedOption === idx && idx !== TRIVIA_QUESTIONS[triviaStep].correctAnswer && (
                            <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation after submit */}
                  {isSubmitted && (
                    <div className="rounded-xl border border-purple-800/40 bg-purple-950/30 p-4 text-xs text-purple-200/90 leading-relaxed animate-in fade-in">
                      <span className="font-bold text-amber-300">Gothic Lore Note: </span>
                      {TRIVIA_QUESTIONS[triviaStep].explanation}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex justify-end gap-3 pt-2">
                    {!isSubmitted ? (
                      <button
                        onClick={handleConfirmTrivia}
                        disabled={selectedOption === null}
                        className="rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 px-6 py-2.5 text-xs font-bold text-stone-950 hover:from-amber-500 hover:to-yellow-500 disabled:opacity-50 shadow-lg shadow-amber-950/50"
                      >
                        Confirm Answer
                      </button>
                    ) : (
                      <button
                        onClick={handleNextTrivia}
                        className="rounded-xl bg-purple-700 px-6 py-2.5 text-xs font-bold text-white hover:bg-purple-600 shadow-lg shadow-purple-950/50"
                      >
                        {triviaStep + 1 < TRIVIA_QUESTIONS.length ? 'Next Question →' : 'View Duel Results 🏆'}
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                /* Trivia Finished View */
                <div className="text-center py-6 space-y-6 animate-in zoom-in-95">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-yellow-600 text-4xl shadow-xl shadow-amber-900/50">
                    🏆
                  </div>
                  <div>
                    <h4 className="font-serif text-2xl font-bold text-white">Gothic Duel Complete!</h4>
                    <p className="mt-1 text-sm text-purple-300/80">
                      You scored <span className="font-bold text-amber-400">{triviaScore} PTS</span> out of {TRIVIA_QUESTIONS.length * 10}!
                    </p>
                  </div>

                  <div className="rounded-2xl border border-purple-800/40 bg-purple-950/30 p-4 max-w-md mx-auto text-xs text-purple-200">
                    {triviaScore >= 80
                      ? '🏅 Title Awarded: Master Scholar of the Dark Library! You possess incredible mastery of classic literature.'
                      : triviaScore >= 50
                      ? '📜 Title Awarded: Vault Apprentice! Solid knowledge, but secrets remain in the dark.'
                      : '🕯️ Title Awarded: Neophyte Reader! Return to the manuscripts and sharpen your intellect.'}
                  </div>

                  <div className="flex justify-center gap-3">
                    <button
                      onClick={handleResetTrivia}
                      className="flex items-center gap-2 rounded-xl border border-purple-600/50 bg-purple-900/40 px-5 py-2.5 text-xs font-bold text-purple-200 hover:bg-purple-800/50"
                    >
                      <RefreshCw className="h-4 w-4" /> Re-challenge Trivia
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VILLAIN QUIZ TAB */}
          {activeTab === 'villain' && (
            <div>
              {!villainResult ? (
                <div className="space-y-6">
                  <div className="text-xs font-mono text-purple-300/80">
                    Question {villainStep + 1} of {VILLAIN_QUESTIONS.length}
                  </div>

                  <div className="rounded-2xl border border-rose-900/40 bg-gradient-to-br from-rose-950/30 to-purple-950/20 p-5 shadow-inner">
                    <h4 className="font-serif text-base font-semibold text-rose-100">
                      {VILLAIN_QUESTIONS[villainStep].text}
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {VILLAIN_QUESTIONS[villainStep].options.map((opt, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSelectVillainOption(opt.villain)}
                        className="flex items-center justify-between rounded-xl border border-purple-900/40 bg-purple-950/20 p-4 text-left text-xs text-purple-200 hover:border-rose-500/60 hover:bg-rose-950/30 hover:text-white transition-all"
                      >
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* Villain Result Card */
                <div className="space-y-6 text-center animate-in zoom-in-95">
                  {(() => {
                    const info = VILLAIN_RESULTS[villainResult];
                    return (
                      <div className={`rounded-2xl border bg-gradient-to-b ${info.color} p-6 shadow-2xl space-y-4`}>
                        <div className="text-5xl">{info.icon}</div>
                        <div>
                          <span className="text-[10px] uppercase font-mono tracking-widest text-amber-400">
                            Your Dark Character Soulmate
                          </span>
                          <h4 className="font-serif text-2xl font-bold text-white mt-1">
                            {info.name}
                          </h4>
                          <p className="text-xs text-purple-300 font-serif italic mt-0.5">{info.title}</p>
                        </div>

                        <div className="rounded-xl bg-black/40 border border-purple-500/20 p-4 text-xs italic text-amber-200/90 font-serif">
                          {info.quote}
                        </div>

                        <p className="text-xs text-purple-200/90 leading-relaxed text-left">
                          {info.desc}
                        </p>

                        <div className="pt-4 border-t border-purple-900/40 flex justify-center gap-3">
                          <button
                            onClick={handleResetVillain}
                            className="flex items-center gap-2 rounded-xl border border-purple-600/50 bg-purple-950/60 px-5 py-2.5 text-xs font-bold text-purple-200 hover:bg-purple-900/50"
                          >
                            <RefreshCw className="h-4 w-4" /> Retake Villain Test
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
