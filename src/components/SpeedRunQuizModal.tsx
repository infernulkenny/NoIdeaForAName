import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from '../themes/ThemeContext';
import { X, Zap, Timer, Trophy, SkipForward, CheckCircle2, XCircle, Flag } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Numeric } from './ui/Numeric';

interface SpeedRunQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCoins: (amount: number) => void;
}

interface SpeedQuestion {
  question: string;
  options: string[];
  correct: number;
  category: string;
}

const SPEED_QUESTIONS: SpeedQuestion[] = [
  // Class 9 & 10 Textbook Questions
  { question: "What is the SI unit of force?", options: ["Joule", "Newton", "Pascal", "Watt"], correct: 1, category: "Class 9 Physics" },
  { question: "Which organelle is the 'suicide bag' of the cell?", options: ["Mitochondria", "Ribosome", "Lysosome", "Golgi"], correct: 2, category: "Class 9 Bio" },
  { question: "What is the pH of pure neutral water at 25°C?", options: ["0", "5.5", "7.0", "14"], correct: 2, category: "Class 10 Chem" },
  { question: "Which hormone causes plant shoots to bend toward light?", options: ["Auxin", "Gibberellin", "Cytokinin", "Ethylene"], correct: 0, category: "Class 10 Bio" },
  { question: "In what year did the French Revolution begin with Bastille storming?", options: ["1776", "1789", "1804", "1848"], correct: 1, category: "Class 9 History" },
  { question: "What phenomenon bends light when passing into water?", options: ["Reflection", "Refraction", "Diffraction", "Polarization"], correct: 1, category: "Class 10 Physics" },

  // Class 11 & 12 Textbook Questions
  { question: "The 1st Law of Thermodynamics states conservation of what?", options: ["Mass", "Energy", "Momentum", "Charge"], correct: 1, category: "Class 11 Physics" },
  { question: "What is the orbital hybridization of carbon in methane (CH₄)?", options: ["sp", "sp²", "sp³", "sp³d"], correct: 2, category: "Class 11 Chem" },
  { question: "Where do light reactions of photosynthesis take place?", options: ["Stroma", "Thylakoid", "Matrix", "Cytoplasm"], correct: 1, category: "Class 11 Bio" },
  { question: "What is the approximate speed of light in vacuum?", options: ["3x10⁵ m/s", "3x10⁸ m/s", "3x10¹⁰ m/s", "1.5x10⁸ m/s"], correct: 1, category: "Class 12 Physics" },
  { question: "Which enzyme unwinds the DNA helix during replication?", options: ["Polymerase", "Ligase", "Helicase", "Primase"], correct: 2, category: "Class 12 Bio" },
  { question: "Which functional group defines aldehydes?", options: ["-OH", "-CHO", "-COOH", "-CO-"], correct: 1, category: "Class 12 Chem" },

  // General Knowledge (GK) & Trivia
  { question: "What is the deepest oceanic trench on Earth?", options: ["Java", "Mariana", "Puerto Rico", "Sunda"], correct: 1, category: "GK Geo" },
  { question: "Which gas makes up 78% of Earth's atmosphere?", options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Argon"], correct: 2, category: "GK Science" },
  { question: "Who received the US patent for the electric telephone in 1876?", options: ["Edison", "Tesla", "Graham Bell", "Marconi"], correct: 2, category: "GK Invention" },
  { question: "Which planet has the most confirmed moons (over 140)?", options: ["Jupiter", "Saturn", "Neptune", "Uranus"], correct: 1, category: "GK Astronomy" },

  // Gaming & General Trivia
  { question: "What's the fastest-selling game of all time?", options: ["GTA V", "Minecraft", "Elden Ring", "Hogwarts"], correct: 0, category: "Gaming" },
  { question: "Who wrote 'The Art of War'?", options: ["Confucius", "Sun Tzu", "Lao Tzu", "Miyamoto"], correct: 1, category: "Books" },
  { question: "Which element has the chemical symbol 'Au'?", options: ["Silver", "Aluminum", "Gold", "Argon"], correct: 2, category: "Science" },
];

export const SpeedRunQuizModal: React.FC<SpeedRunQuizModalProps> = ({ isOpen, onClose, onAddCoins }) => {
  const { theme } = useTheme();
  const [gameState, setGameState] = useState<'ready' | 'playing' | 'finished'>('ready');
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(8);
  const [totalTime, setTotalTime] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [answered, setAnswered] = useState<number | null>(null);
  const [questions, setQuestions] = useState<SpeedQuestion[]>([]);
  const TOTAL_QUESTIONS = 8;

  const startGame = useCallback(() => {
    const shuffled = [...SPEED_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, TOTAL_QUESTIONS);
    setQuestions(shuffled);
    setCurrentQ(0);
    setScore(0);
    setTimeLeft(8);
    setTotalTime(0);
    setCombo(0);
    setMaxCombo(0);
    setAnswered(null);
    setGameState('playing');
  }, []);

  useEffect(() => {
    if (gameState !== 'playing' || answered !== null) return;
    if (timeLeft <= 0) {
      setCombo(0);
      nextQuestion();
      return;
    }
    const timer = setTimeout(() => {
      setTimeLeft((t) => t - 1);
      setTotalTime((t) => t + 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [gameState, timeLeft, answered]);

  const nextQuestion = () => {
    if (currentQ + 1 >= questions.length) {
      setGameState('finished');
      return;
    }
    setTimeout(() => {
      setCurrentQ((q) => q + 1);
      setTimeLeft(8);
      setAnswered(null);
    }, 600);
  };

  const handleAnswer = (idx: number) => {
    if (answered !== null) return;
    setAnswered(idx);
    const isCorrect = idx === questions[currentQ].correct;
    if (isCorrect) {
      const timeBonus = timeLeft * 10;
      const comboBonus = combo * 5;
      setScore((s) => s + 100 + timeBonus + comboBonus);
      setCombo((c) => {
        const newCombo = c + 1;
        setMaxCombo((m) => Math.max(m, newCombo));
        return newCombo;
      });
    } else {
      setCombo(0);
    }
    setTotalTime((t) => t + (8 - timeLeft));
    nextQuestion();
  };

  if (!isOpen) return null;

  const q = questions[currentQ];
  const coinReward = Math.round(score / 10);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Speed Run Quiz"
      subtitle="Answer fast for bonus points!"
      maxW="min(92vw, 30rem)"
      showClose
      aria-label="Speed run quiz"
    >
      {gameState === 'ready' ? (
        <div className="text-center py-6 space-y-5">
          <Flag className="w-12 h-12 text-[var(--accent-secondary-strong)] mx-auto" aria-hidden="true" />
          <h3 className="font-display text-title text-[var(--text-primary)] leading-none">Ready to Speed Run?</h3>
          <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)]">
            {TOTAL_QUESTIONS} questions • 8 seconds each • Combos = bonus points
          </p>
          <button
            type="button"
            onClick={startGame}
            className="btn-primary whitespace-nowrap"
          >
            <Flag className="w-4 h-4 mr-2" aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">Start Speed Run</span>
          </button>
        </div>
      ) : (
        <>
          {gameState === 'playing' && q && (
            <div className="space-y-5">
              {/* Progress bar */}
              <div className="flex items-center justify-between text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)]">
                <span>Q{currentQ + 1}/{questions.length}</span>
                <div className="flex items-center gap-1.5">
                  <Trophy className="w-3 h-3 text-[var(--accent-secondary-strong)]" aria-hidden="true" />
                  <span className="font-mono numeric">{score}</span> pts
                </div>
                <span className={combo >= 3 ? 'text-[var(--accent-secondary-strong)]' : 'text-[var(--text-secondary)]'} font-bold>
                  x{combo} Combo
                </span>
              </div>

              {/* Timer bar */}
              <div className="h-2 rounded-full overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-recessed)]">
                <div
                  className="h-full transition-colors transition-transform transition-opacity duration-1000 ease-linear"
                  style={{
                    width: `${(timeLeft / 8) * 100}%`,
                    background: timeLeft <= 3 ? 'var(--status-error)' : 'var(--accent-primary)',
                  }}
                />
              </div>

              {/* Timer display */}
              <div className="text-center">
                <span className="font-mono text-3xl font-bold text-[var(--text-primary)]">
                  <Timer className="w-5 h-5 inline-block mr-1.5" aria-hidden="true" />
                  {timeLeft}s
                </span>
              </div>

              {/* Question */}
              <div className="surface-recessed shadow-[var(--shadow-pressed)] p-4 rounded-[var(--radius-md)] border border-[var(--border-hairline)] text-center">
                <span className="font-mono text-[var(--text-meta-size)] text-[var(--accent-primary)] uppercase tracking-widest whitespace-nowrap block">
                  {q.category}
                </span>
                <p className="font-display text-title-sm text-[var(--text-primary)] mt-2 leading-none">{q.question}</p>
              </div>

              {/* Options */}
              <div className="grid grid-cols-2 gap-2">
                {q.options.map((opt, idx) => {
                  const isCorrect = idx === q.correct;
                  const isSelected = answered === idx;
                  let style = 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-[var(--radius-md)] p-3 text-left text-sm font-bold transition-colors transition-transform transition-opacity hover:bg-[var(--bg-recessed)]';
                  if (answered !== null) {
                    if (isCorrect) style = 'border-[var(--status-success)] bg-[var(--status-success-soft)] text-[var(--status-success)] font-bold shadow-[var(--shadow-floating)]';
                    else if (isSelected) style = 'border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)]';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAnswer(idx)}
                      disabled={answered !== null}
                      className={`${style} whitespace-normal`}
                    >
                      {answered !== null && isCorrect && <CheckCircle2 className="w-3 h-3 mr-1.5" aria-hidden="true" />}
                      {answered !== null && isSelected && !isCorrect && <XCircle className="w-3 h-3 mr-1.5 text-[var(--status-error)]" aria-hidden="true" />}
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {gameState === 'finished' && (
            <div className="text-center py-6 space-y-5">
              <Trophy className="w-10 h-10 text-[var(--accent-secondary-strong)] mx-auto" aria-hidden="true" />
              <h3 className="font-display text-title text-[var(--text-primary)] leading-none">Speed Run Complete!</h3>
              <div className="grid grid-cols-3 gap-[var(--space-sm)] py-4">
                <div className="surface-recessed shadow-[var(--shadow-pressed)] p-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] text-center">
                  <p className="font-mono numeric text-2xl font-semibold text-[var(--text-primary)]">{score}</p>
                  <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">Score</p>
                </div>
                <div className="surface-recessed shadow-[var(--shadow-pressed)] p-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] text-center">
                  <p className="font-mono numeric text-2xl font-semibold text-[var(--accent-secondary-strong)]">x{maxCombo}</p>
                  <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">Best Combo</p>
                </div>
                <div className="surface-recessed shadow-[var(--shadow-pressed)] p-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] text-center">
                  <p className="font-mono numeric text-2xl font-semibold text-[var(--text-primary)]">{totalTime}s</p>
                  <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">Total Time</p>
                </div>
              </div>
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--accent-primary)]">
                <Numeric value={coinReward} /> Coins Earned!
              </p>
              <div className="flex gap-3 justify-center pt-2">
                <button
                  type="button"
                  onClick={() => { onAddCoins(coinReward); startGame(); }}
                  className="btn-primary whitespace-nowrap flex items-center gap-2"
                >
                  <SkipForward className="w-3 h-3" aria-hidden="true" />
                  <span className="hidden sm:inline whitespace-nowrap">Play Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => { onAddCoins(coinReward); onClose(); }}
                  className="btn-secondary whitespace-nowrap flex items-center gap-2"
                >
                  <span className="hidden sm:inline whitespace-nowrap">Collect & Exit</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </Modal>
  );
};

