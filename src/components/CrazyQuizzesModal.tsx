import React, { useState } from 'react';
import { Book, UserAccount, TriviaQuestion } from '../types';
import { Zap, Skull, CheckCircle2, XCircle, RefreshCw, X, Flame, Trophy, Swords, Star, Shield } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Numeric } from './ui/Numeric';
import { CheckDraw } from './ui/CheckDraw';

interface CrazyQuizzesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBook?: (book: Book) => void;
  user: UserAccount | null;
  onUpdateUserStats?: (xpGain: number, quizScore?: number, villainResult?: string) => void;
}

const TRIVIA_QUESTIONS: TriviaQuestion[] = [
  // CLASS 9 & 10 TEXTBOOK QUESTIONS
  {
    id: 1,
    category: 'class_9_10',
    categoryLabel: 'Class 9 Physics',
    question: 'What is the SI unit of Force in Physics?',
    options: ['Joule (J)', 'Newton (N = kg·m/s²)', 'Pascal (Pa)', 'Watt (W)'],
    correctAnswer: 1,
    explanation: 'One Newton is defined as the force needed to accelerate a 1 kg mass at 1 m/s².'
  },
  {
    id: 2,
    category: 'class_9_10',
    categoryLabel: 'Class 9 Biology',
    question: 'Which cell organelle is known as the "Suicide Bag" of the cell?',
    options: ['Mitochondria', 'Golgi Body', 'Lysosomes', 'Ribosomes'],
    correctAnswer: 2,
    explanation: 'Lysosomes contain powerful digestive enzymes that break down waste and self-destruct damaged cells.'
  },
  {
    id: 3,
    category: 'class_9_10',
    categoryLabel: 'Class 9 Chemistry',
    question: 'What is the chemical formula of Rust formed on iron in moist air?',
    options: ['Fe₂O₃ · xH₂O', 'FeS₂', 'Fe(OH)₂', 'FeO'],
    correctAnswer: 0,
    explanation: 'Rust is hydrated Iron(III) oxide, written as Fe₂O₃ · xH₂O.'
  },
  {
    id: 4,
    category: 'class_9_10',
    categoryLabel: 'Class 9 History',
    question: 'The storming of which royal fortress on July 14, 1789 marked the start of the French Revolution?',
    options: ['Versailles Palace', 'Bastille', 'Tuileries', 'Louvre'],
    correctAnswer: 1,
    explanation: 'The storming of the Bastille in Paris symbolized the overthrow of feudal autocracy.'
  },
  {
    id: 5,
    category: 'class_9_10',
    categoryLabel: 'Class 10 Physics',
    question: 'What optical phenomenon causes light to bend when passing from air into water?',
    options: ['Total Internal Reflection', 'Refraction', 'Diffraction', 'Polarization'],
    correctAnswer: 1,
    explanation: 'Refraction is the bending of light waves due to a change in optical speed across media boundaries.'
  },
  {
    id: 6,
    category: 'class_9_10',
    categoryLabel: 'Class 10 Chemistry',
    question: 'What is the pH value of pure neutral water at 25°C?',
    options: ['pH 0', 'pH 5.5', 'pH 7.0', 'pH 14.0'],
    correctAnswer: 2,
    explanation: 'Pure water has an equal concentration of H⁺ and OH⁻ ions, yielding a neutral pH of 7.0.'
  },
  {
    id: 7,
    category: 'class_9_10',
    categoryLabel: 'Class 10 Biology',
    question: 'Which plant hormone causes shoots to bend towards light (Phototropism)?',
    options: ['Gibberellin', 'Auxin', 'Abscisic Acid', 'Cytokinin'],
    correctAnswer: 1,
    explanation: 'Auxin promotes cell elongation on the shaded side of plant stems, causing them to curve toward light.'
  },
  {
    id: 8,
    category: 'class_9_10',
    categoryLabel: 'Class 10 History',
    question: 'Who launched the Non-Cooperation Movement in India in 1920?',
    options: ['Subhas Chandra Bose', 'Mahatma Gandhi', 'Jawaharlal Nehru', 'Bhagat Singh'],
    correctAnswer: 1,
    explanation: 'Mahatma Gandhi led the non-violent Non-Cooperation Movement to resist British colonial rule.'
  },

  // CLASS 11 & 12 TEXTBOOK QUESTIONS
  {
    id: 9,
    category: 'class_11_12',
    categoryLabel: 'Class 11 Physics',
    question: 'What fundamental physical law does the First Law of Thermodynamics express?',
    options: ['Conservation of Momentum', 'Conservation of Energy', 'Conservation of Mass', 'Law of Increasing Entropy'],
    correctAnswer: 1,
    explanation: 'The 1st Law states that energy cannot be created or destroyed (ΔU = Q - W).'
  },
  {
    id: 10,
    category: 'class_11_12',
    categoryLabel: 'Class 11 Chemistry',
    question: 'What is the orbital hybridization of the central carbon in Methane (CH₄)?',
    options: ['sp', 'sp²', 'sp³', 'sp³d'],
    correctAnswer: 2,
    explanation: 'Carbon forms 4 equivalent sigma bonds with H atoms resulting in sp³ tetrahedral geometry.'
  },
  {
    id: 11,
    category: 'class_11_12',
    categoryLabel: 'Class 11 Biology',
    question: 'Where do the Light Reactions of photosynthesis take place in plant cells?',
    options: ['Mitochondrial Matrix', 'Thylakoid Membrane of Chloroplasts', 'Stroma of Chloroplasts', 'Cytoplasm'],
    correctAnswer: 1,
    explanation: 'Thylakoid membranes hold chlorophyll photosystems that absorb photons to synthesize ATP & NADPH.'
  },
  {
    id: 12,
    category: 'class_11_12',
    categoryLabel: 'Class 11 History',
    question: 'Which ancient Mesopotamian civilization created cuneiform writing on clay tablets?',
    options: ['Sumerians', 'Persians', 'Hittites', 'Phoenicians'],
    correctAnswer: 0,
    explanation: 'Sumerians developed wedge-shaped cuneiform around 3400 BCE in lower Mesopotamia.'
  },
  {
    id: 13,
    category: 'class_11_12',
    categoryLabel: 'Class 12 Physics',
    question: 'What is the speed of electromagnetic radiation (light) in a vacuum?',
    options: ['3 × 10⁵ m/s', '3 × 10⁸ m/s', '3 × 10¹⁰ m/s', '1.5 × 10⁸ m/s'],
    correctAnswer: 1,
    explanation: 'Light in vacuum travels at approximately 299,792,458 m/s (~3 × 10⁸ m/s).'
  },
  {
    id: 14,
    category: 'class_11_12',
    categoryLabel: 'Class 12 Chemistry',
    question: 'Which functional group defines organic Aldehydes?',
    options: ['-OH (Hydroxyl)', '-CHO (Carbonyl + H)', '-COOH (Carboxyl)', '-CO- (Ketone)'],
    correctAnswer: 1,
    explanation: 'Aldehydes contain a terminal -CHO carbonyl group.'
  },
  {
    id: 15,
    category: 'class_11_12',
    categoryLabel: 'Class 12 Biology',
    question: 'Which enzyme unwinds the double-stranded DNA helix during replication?',
    options: ['DNA Polymerase', 'DNA Ligase', 'DNA Helicase', 'RNA Primase'],
    correctAnswer: 2,
    explanation: 'DNA Helicase breaks hydrogen bonds between nitrogenous base pairs to open the replication fork.'
  },
  {
    id: 16,
    category: 'class_11_12',
    categoryLabel: 'Class 12 Economics',
    question: 'What market structure exists when a single seller dominates supply with no close substitutes?',
    options: ['Oligopoly', 'Monopoly', 'Perfect Competition', 'Monopsony'],
    correctAnswer: 1,
    explanation: 'A Monopoly is characterized by a single firm possessing exclusive control over a product or market.'
  },

  // GENERAL KNOWLEDGE & WORLD TRIVIA
  {
    id: 17,
    category: 'gk_general',
    categoryLabel: 'World Geography',
    question: 'What is the deepest oceanic trench on planet Earth?',
    options: ['Java Trench', 'Mariana Trench (Challenger Deep)', 'Puerto Rico Trench', 'Sunda Trench'],
    correctAnswer: 1,
    explanation: 'Challenger Deep in the Mariana Trench plunges ~10,994 meters (~36,000 ft) into the Pacific Ocean.'
  },
  {
    id: 18,
    category: 'gk_general',
    categoryLabel: 'General Science',
    question: 'Which gas constitutes approximately 78% of Earth\'s atmosphere by volume?',
    options: ['Oxygen (O₂)', 'Carbon Dioxide (CO₂)', 'Nitrogen (N₂)', 'Argon (Ar)'],
    correctAnswer: 2,
    explanation: 'Earth\'s atmosphere consists of 78.08% Nitrogen, 20.95% Oxygen, and 0.93% Argon.'
  },
  {
    id: 19,
    category: 'gk_general',
    categoryLabel: 'Famous Inventions',
    question: 'Who was granted the first US patent for the electric telephone in 1876?',
    options: ['Thomas Edison', 'Nikola Tesla', 'Alexander Graham Bell', 'Guglielmo Marconi'],
    correctAnswer: 2,
    explanation: 'Alexander Graham Bell received US Patent No. 174,465 for the telephone in March 1876.'
  },
  {
    id: 20,
    category: 'gk_general',
    categoryLabel: 'Astronomy',
    question: 'Which planet in our Solar System has the most confirmed natural satellites (moons)?',
    options: ['Jupiter', 'Saturn', 'Neptune', 'Uranus'],
    correctAnswer: 1,
    explanation: 'Saturn holds the record with 146 officially recognized moons.'
  },

  // GOTHIC & LITERARY CLASSICS
  {
    id: 21,
    category: 'literary',
    categoryLabel: 'Gothic Literature',
    question: 'In Mary Shelley’s Frankenstein, what was Victor Frankenstein’s creature made of?',
    options: ['Pure mystical alchemical clay', 'Dissected animal parts & stolen anatomical materials', 'Demon invocations in a graveyard', 'Lightning bolt fragments'],
    correctAnswer: 1,
    explanation: 'Victor collected bones from charnel-houses and animal parts for his creation.'
  },
  {
    id: 22,
    category: 'literary',
    categoryLabel: 'Gothic Horror',
    question: 'What weapon destroys Dracula in Bram Stoker’s original 1897 novel?',
    options: ['A wooden stake through the heart by Van Helsing', 'Harker’s Kukri knife to the neck & Quincey Morris’s Bowie knife to the heart', 'Direct sunlight at high noon', 'Holy water thrown into his coffin'],
    correctAnswer: 1,
    explanation: 'Harker slashes Dracula’s throat while Quincey Morris plunges a Bowie knife into his heart.'
  },
  {
    id: 23,
    category: 'literary',
    categoryLabel: 'Classical Poetry',
    question: 'In Edgar Allan Poe’s "The Raven", what single word does the bird repeat?',
    options: ['Forevermore', 'Nevermore', 'Darkness', 'Remember'],
    correctAnswer: 1,
    explanation: 'Quoth the Raven: "Nevermore."'
  },
  {
    id: 24,
    category: 'literary',
    categoryLabel: 'Classic Fiction',
    question: 'In Ray Bradbury’s Fahrenheit 451, what does the number 451 represent?',
    options: ['The antagonist’s room number', 'The temperature at which book paper catches fire and burns', 'The legal code banning books', 'The speed of the hound'],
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

const VILLAIN_RESULT_GLYPH: Record<string, React.ElementType> = {
  count: Swords,
  monster: Zap,
  dorian: Star,
  moriarty: Shield,
  dracula: Skull,
  javert: Shield,
};

const VILLAIN_RESULTS: Record<string, { name: string; title: string; quote: string; desc: string; color: string }> = {
  count: {
    name: 'The Count of Monte Cristo',
    title: 'The Mastermind of Cold Vengeance',
    quote: '“All human wisdom is contained in these two words: Wait and Hope.”',
    desc: 'You possess unmatched patience, strategic depth, and unwavering focus. When you target a goal, nothing in heaven or earth can divert your path.',
    color: 'border-[var(--accent-secondary-strong)] text-[var(--accent-secondary-strong)] bg-[var(--accent-secondary-soft)]',
  },
  monster: {
    name: 'Frankenstein’s Creature',
    title: 'The Misunderstood Titan of Sorrow & Wrath',
    quote: '“If I cannot inspire love, I will cause fear!”',
    desc: 'You are deeply sensitive, intensely passionate, and possess immense latent strength. You hate hypocrisy and fight fiercely when wronged.',
    color: 'border-[var(--accent-primary)] text-[var(--accent-primary)] bg-[var(--accent-primary-soft)]',
  },
  dorian: {
    name: 'Dorian Gray',
    title: 'The Aristocrat of Eternal Hedonism',
    quote: '“To define is to limit.”',
    desc: 'Charismatic, elegant, and fascinated by beauty, art, and life’s fine pleasures. You hide your deeper complexities under a pristine surface.',
    color: 'border-[var(--accent-secondary-strong)] text-[var(--accent-secondary-strong)] bg-[var(--accent-secondary-soft)]',
  },
  moriarty: {
    name: 'Professor James Moriarty',
    title: 'The Napoleon of Crime',
    quote: '“All that I have to say has already crossed your mind.”',
    desc: 'A genius tactician who sees life as a grand puzzle. You operate best from behind the scenes, anticipating every move before others even begin.',
    color: 'border-[var(--status-error)] text-[var(--status-error)] bg-[var(--status-error-soft)]',
  },
  dracula: {
    name: 'Count Dracula',
    title: 'The Ancient Sovereign of Shadows',
    quote: '“Listen to them, the children of the night. What music they make!”',
    desc: 'Commanding, magnetic, and timeless. You command attention whenever you enter a room and possess an unyielding aura of authority.',
    color: 'border-[var(--status-error)] text-[var(--status-error)] bg-[var(--status-error-soft)]',
  },
  javert: {
    name: 'Inspector Javert',
    title: 'The Unbending Guardian of Law',
    quote: '“There is output in order, precision in truth.”',
    desc: 'Uncompromisingly disciplined, dedicated, and hyper-principled. You believe in order and excel at holding standards high.',
    color: 'border-[var(--accent-primary)] text-[var(--accent-primary)] bg-[var(--accent-primary-soft)]',
  },
};

export const CrazyQuizzesModal: React.FC<CrazyQuizzesModalProps> = ({
  isOpen,
  onClose,
  onSelectBook,
  onUpdateUserStats
}) => {
  const [activeTab, setActiveTab] = useState<'trivia' | 'villain'>('trivia');

  const [triviaStep, setTriviaStep] = useState(0);
  const [triviaScore, setTriviaScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [triviaStreak, setTriviaStreak] = useState(0);
  const [triviaFinished, setTriviaFinished] = useState(false);

  const [villainStep, setVillainStep] = useState(0);
  const [villainAnswers, setVillainAnswers] = useState<string[]>([]);
  const [villainResult, setVillainResult] = useState<string | null>(null);

  if (!isOpen) return null;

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

  const handleSelectVillainOption = (villainKey: string) => {
    const updated = [...villainAnswers, villainKey];
    setVillainAnswers(updated);
    if (villainStep + 1 < VILLAIN_QUESTIONS.length) {
      setVillainStep((prev) => prev + 1);
    } else {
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
      setVillainResult(bestKey);
      if (onUpdateUserStats) {
        onUpdateUserStats(150, undefined, VILLAIN_RESULTS[bestKey].name);
      }
    }
  };

  const handleResetVillain = () => {
    setVillainStep(0);
    setVillainAnswers([]);
    setVillainResult(null);
  };

  const VillainInfo = VILLAIN_RESULTS[villainResult ?? ''];
  const VillainGlyph = VillainInfo ? (VILLAIN_RESULT_GLYPH[villainResult as keyof typeof VILLAIN_RESULT_GLYPH] || Star) : Star;

  // Tab Navigation
  const tabNav = (
    <div className="flex border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-4 py-2 gap-2 shadow-[var(--shadow-pressed)]">
      <button
        type="button"
        onClick={() => setActiveTab('trivia')}
        className={`flex items-center gap-2 rounded-[var(--radius-md)] px-4 py-2 text-[var(--text-meta-size)] font-medium uppercase tracking-wider whitespace-nowrap transition-colors transition-transform transition-opacity shadow-[var(--shadow-raised)] ${activeTab === 'trivia'
          ? 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)]'
          : 'text-[var(--text-secondary)] border-transparent hover:bg-[var(--bg-recessed)]'
          }`}
      >
        <Zap className="w-3 h-3 text-[var(--accent-secondary-strong)]" aria-hidden="true" />
        <span>Gothic Trivia Duel</span>
      </button>
      <button
        type="button"
        onClick={() => setActiveTab('villain')}
        className={`flex items-center gap-2 rounded-[var(--radius-md)] px-4 py-2 text-[var(--text-meta-size)] font-medium uppercase tracking-wider whitespace-nowrap transition-colors transition-transform transition-opacity shadow-[var(--shadow-raised)] ${activeTab === 'villain'
          ? 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)]'
          : 'text-[var(--text-secondary)] border-transparent hover:bg-[var(--bg-recessed)]'
          }`}
      >
        <Skull className="w-3 h-3 text-[var(--status-error)]" aria-hidden="true" />
        <span>Which Gothic Villain Are You?</span>
      </button>
    </div>
  );

  // Trivia content
  const triviaContent = (
    <div>
      {!triviaFinished ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)]">
            <span>Question {triviaStep + 1} of {TRIVIA_QUESTIONS.length}</span>
            <div className="flex items-center gap-4">
              {triviaStreak > 1 && (
                <span className="flex items-center gap-1.5 text-[var(--accent-secondary-strong)] font-medium whitespace-nowrap">
                  <Flame className="w-3 h-3" aria-hidden="true" />
                  {triviaStreak}x Streak
                </span>
              )}
              <span className="rounded-[var(--radius-pill)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[var(--text-meta-size)] font-medium whitespace-nowrap shadow-[var(--shadow-pressed)]">
                Score: <Numeric value={triviaScore} /> PTS
              </span>
            </div>
          </div>
          <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-5">
            <h4 className="font-display text-title-sm text-[var(--text-primary)] leading-relaxed">
              {TRIVIA_QUESTIONS[triviaStep].question}
            </h4>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {TRIVIA_QUESTIONS[triviaStep].options.map((opt, idx) => {
              const currentQ = TRIVIA_QUESTIONS[triviaStep];
              let base = 'flex items-center justify-between rounded-[var(--radius-md)] border p-4 text-left text-[var(--text-meta-size)] transition-colors transition-transform transition-opacity shadow-[var(--shadow-raised)]';
              let style = 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)]';
              if (selectedOption === idx) {
                style = 'border-[var(--accent-secondary-strong)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary-strong)] font-semibold shadow-[var(--shadow-floating)]';
              }
              if (isSubmitted) {
                if (idx === currentQ.correctAnswer) {
                  style = 'border-[var(--status-success)] bg-[var(--status-success-soft)] text-[var(--status-success)] font-bold shadow-[var(--shadow-floating)]';
                } else if (selectedOption === idx) {
                  style = 'border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)]';
                }
              }
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAnswerTrivia(idx)}
                  disabled={isSubmitted}
                  className={`${base} ${style} whitespace-normal`}
                >
                  <span>{opt}</span>
                  {isSubmitted && idx === currentQ.correctAnswer && (
                    <CheckDraw checked size={14} className="shrink-0" />
                  )}
                  {isSubmitted && selectedOption === idx && idx !== currentQ.correctAnswer && (
                    <XCircle className="w-4 h-4 text-[var(--status-error)] shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
          {isSubmitted && (
            <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-4 text-[var(--text-meta-size)] text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
              <span className="font-bold text-[var(--accent-secondary-strong)] mr-1">Gothic Lore Note: </span>
              {TRIVIA_QUESTIONS[triviaStep].explanation}
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            {!isSubmitted ? (
              <button
                type="button"
                onClick={handleConfirmTrivia}
                disabled={selectedOption === null}
                className="btn-primary whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Confirm Answer
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextTrivia}
                className="btn-secondary whitespace-nowrap"
              >
                {triviaStep + 1 < TRIVIA_QUESTIONS.length ? 'Next Question' : 'View Duel Results'}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-6 space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-raised)]">
            <Trophy className="w-8 h-8 text-[var(--accent-secondary-strong)]" aria-hidden="true" />
          </div>
          <div>
            <h4 className="font-display text-title text-[var(--text-primary)] leading-none">Gothic Duel Complete!</h4>
            <p className="mt-1 font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)]">
              You scored <span className="font-mono numeric font-semibold text-[var(--accent-primary)]"><Numeric value={triviaScore} /></span> PTS out of {TRIVIA_QUESTIONS.length * 10}!
            </p>
          </div>
          <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-4 max-w-md mx-auto text-[var(--text-meta-size)] text-[var(--text-secondary)]">
            {triviaScore >= 80
              ? 'Title Awarded: Master Scholar of the Dark Library! You possess incredible mastery of classic literature.'
              : triviaScore >= 50
                ? 'Title Awarded: Vault Apprentice! Solid knowledge, but secrets remain in the dark.'
                : 'Title Awarded: Neophyte Reader! Return to the manuscripts and sharpen your intellect.'}
          </div>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={handleResetTrivia}
              className="btn-secondary whitespace-nowrap flex items-center gap-2"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Re-challenge Trivia</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // Villain content
  const villainContent = (
    <div>
      {!villainResult ? (
        <div className="space-y-5">
          <div className="text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)]">
            Question {villainStep + 1} of {VILLAIN_QUESTIONS.length}
          </div>
          <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-5">
            <h4 className="font-display text-title-sm text-[var(--text-primary)] leading-none">
              {VILLAIN_QUESTIONS[villainStep].text}
            </h4>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {VILLAIN_QUESTIONS[villainStep].options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectVillainOption(opt.villain)}
                className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-left text-[var(--text-meta-size)] text-[var(--text-secondary)] transition-colors transition-transform transition-opacity shadow-[var(--shadow-raised)] hover:bg-[var(--bg-recessed)] hover:border-[var(--border-hairline)]"
              >
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-5 text-center">
          {VillainInfo && (
            <div className={`rounded-[var(--radius-md)] border p-6 shadow-[var(--shadow-floating)] space-y-4 ${VillainInfo.color}`}>
              <VillainGlyph className="w-10 h-10 mx-auto text-[var(--accent-secondary-strong)]" aria-hidden="true" />
              <div>
                <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap block">
                  Your Dark Character Soulmate
                </span>
                <h4 className="font-display text-title text-[var(--text-primary)] leading-none mt-1">{VillainInfo.name}</h4>
                <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)] italic mt-0.5">{VillainInfo.title}</p>
              </div>
              <div className="surface bg-[var(--bg-surface)] rounded-[var(--radius-sm)] border border-[var(--border-hairline)] p-4 text-xs italic text-[var(--text-secondary)]">
                {VillainInfo.quote}
              </div>
              <p className="font-ui text-body text-[var(--text-secondary)] leading-relaxed text-left">{VillainInfo.desc}</p>
              <div className="pt-4 border-t border-[var(--border-hairline)] flex justify-center gap-3">
                <button
                  type="button"
                  onClick={handleResetVillain}
                  className="btn-secondary whitespace-nowrap flex items-center gap-2"
                >
                  <RefreshCw className="w-3 h-3" aria-hidden="true" />
                  <span className="hidden sm:inline whitespace-nowrap">Retake Villain Test</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Gothic Quizzes & Lore Arena"
      subtitle="Test your literary intellect & unlock dark titles"
      maxW="min(92vw, 40rem)"
      showClose
      aria-label="Quiz arena"
    >
      {tabNav}
      <div className="p-4 max-h-[64vh] overflow-y-auto">
        {activeTab === 'trivia' ? triviaContent : villainContent}
      </div>
    </Modal>
  );
};

