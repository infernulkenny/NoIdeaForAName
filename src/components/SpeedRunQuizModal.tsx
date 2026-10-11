import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from '../themes/ThemeContext';
import { X, Zap, Timer, Trophy, SkipForward, CheckCircle2, XCircle } from 'lucide-react';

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

  // Timer countdown
  useEffect(() => {
    if (gameState !== 'playing' || answered !== null) return;
    if (timeLeft <= 0) {
      // Time's up — wrong answer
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
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.85)' }}>
      <div className="w-full max-w-lg overflow-hidden" style={{
        background: theme.colors.bgCard,
        border: `2px solid ${theme.colors.primary}`,
        borderRadius: '12px',
        boxShadow: `0 0 60px ${theme.colors.accentGlow}`,
      }}>
        {/* Header */}
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${theme.colors.border}`, background: `${theme.colors.primary}15` }}>
          <div className="flex items-center gap-3">
            <Zap className="w-6 h-6" style={{ color: theme.colors.primary }} />
            <div>
              <h2 className="text-lg font-bold font-cinzel" style={{ color: theme.colors.textPrimary }}>⚡ Speed Run Quiz</h2>
              <p className="text-xs" style={{ color: theme.colors.textMuted }}>Answer fast for bonus points!</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 transition-colors rounded" style={{ color: theme.colors.textMuted }}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          {gameState === 'ready' && (
            <div className="text-center py-8 space-y-4">
              <div className="text-5xl mb-4">⚡🎮</div>
              <h3 className="text-xl font-bold font-cinzel" style={{ color: theme.colors.textPrimary }}>Ready to Speed Run?</h3>
              <p className="text-sm" style={{ color: theme.colors.textMuted }}>
                {TOTAL_QUESTIONS} questions • 8 seconds each • Combos = bonus points
              </p>
              <button
                onClick={startGame}
                className="px-8 py-3 font-bold uppercase tracking-wider text-sm transition-all hover:scale-105"
                style={{ background: theme.colors.primary, color: theme.colors.selectionText, borderRadius: '8px' }}
              >
                🏁 Start Speed Run
              </button>
            </div>
          )}

          {gameState === 'playing' && q && (
            <div className="space-y-4">
              {/* Progress bar */}
              <div className="flex items-center justify-between text-xs font-mono" style={{ color: theme.colors.textMuted }}>
                <span>Q{currentQ + 1}/{questions.length}</span>
                <span className="flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5" style={{ color: theme.colors.accent }} />
                  {score} pts
                </span>
                <span className="font-bold" style={{ color: combo >= 3 ? theme.colors.accent : theme.colors.textMuted }}>
                  🔥 x{combo}
                </span>
              </div>

              {/* Timer bar */}
              <div className="h-2 rounded-full overflow-hidden" style={{ background: `${theme.colors.border}` }}>
                <div
                  className="h-full transition-all duration-1000 ease-linear"
                  style={{
                    width: `${(timeLeft / 8) * 100}%`,
                    background: timeLeft <= 3 ? '#ef4444' : theme.colors.primary,
                    boxShadow: timeLeft <= 3 ? '0 0 10px #ef4444' : 'none',
                  }}
                />
              </div>

              {/* Timer display */}
              <div className="text-center">
                <span className="text-3xl font-bold font-mono" style={{ color: timeLeft <= 3 ? '#ef4444' : theme.colors.textPrimary }}>
                  <Timer className="w-5 h-5 inline-block mr-1" />
                  {timeLeft}s
                </span>
              </div>

              {/* Question */}
              <div className="p-4 rounded-lg text-center" style={{ background: `${theme.colors.primary}10`, border: `1px solid ${theme.colors.border}` }}>
                <span className="text-[10px] uppercase tracking-widest font-mono" style={{ color: theme.colors.accent }}>{q.category}</span>
                <p className="text-base font-bold mt-2" style={{ color: theme.colors.textPrimary }}>{q.question}</p>
              </div>

              {/* Options */}
              <div className="grid grid-cols-2 gap-2">
                {q.options.map((opt, idx) => {
                  const isCorrect = idx === q.correct;
                  const isSelected = answered === idx;
                  let btnStyle: React.CSSProperties = {
                    background: theme.colors.bgBase,
                    border: `1px solid ${theme.colors.border}`,
                    color: theme.colors.textPrimary,
                    borderRadius: '8px',
                  };
                  if (answered !== null) {
                    if (isCorrect) btnStyle = { ...btnStyle, background: '#16a34a20', border: '1px solid #16a34a', color: '#22c55e' };
                    else if (isSelected) btnStyle = { ...btnStyle, background: '#ef444420', border: '1px solid #ef4444', color: '#ef4444' };
                  }
                  return (
                    <button
                      key={idx}
                      onClick={() => handleAnswer(idx)}
                      disabled={answered !== null}
                      className="p-3 text-sm font-bold text-left transition-all hover:scale-[1.02]"
                      style={btnStyle}
                    >
                      {answered !== null && isCorrect && <CheckCircle2 className="w-4 h-4 inline mr-1.5" />}
                      {answered !== null && isSelected && !isCorrect && <XCircle className="w-4 h-4 inline mr-1.5" />}
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {gameState === 'finished' && (
            <div className="text-center py-6 space-y-4">
              <div className="text-5xl mb-2">🏆</div>
              <h3 className="text-2xl font-bold font-cinzel" style={{ color: theme.colors.textPrimary }}>Speed Run Complete!</h3>
              <div className="grid grid-cols-3 gap-3 py-4">
                <div className="p-3 rounded-lg" style={{ background: `${theme.colors.primary}15`, border: `1px solid ${theme.colors.border}` }}>
                  <p className="text-2xl font-bold font-mono" style={{ color: theme.colors.primary }}>{score}</p>
                  <p className="text-[10px] uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>Score</p>
                </div>
                <div className="p-3 rounded-lg" style={{ background: `${theme.colors.accent}15`, border: `1px solid ${theme.colors.border}` }}>
                  <p className="text-2xl font-bold font-mono" style={{ color: theme.colors.accent }}>x{maxCombo}</p>
                  <p className="text-[10px] uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>Best Combo</p>
                </div>
                <div className="p-3 rounded-lg" style={{ background: `${theme.colors.primary}15`, border: `1px solid ${theme.colors.border}` }}>
                  <p className="text-2xl font-bold font-mono" style={{ color: theme.colors.textPrimary }}>{totalTime}s</p>
                  <p className="text-[10px] uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>Total Time</p>
                </div>
              </div>
              <p className="text-sm font-mono" style={{ color: theme.colors.accent }}>
                🪙 +{coinReward} Coins Earned!
              </p>
              <div className="flex gap-3 justify-center pt-2">
                <button
                  onClick={() => { onAddCoins(coinReward); startGame(); }}
                  className="px-6 py-2 font-bold uppercase text-sm tracking-wider hover:scale-105 transition-all"
                  style={{ background: theme.colors.primary, color: theme.colors.selectionText, borderRadius: '8px' }}
                >
                  🔄 Play Again
                </button>
                <button
                  onClick={() => { onAddCoins(coinReward); onClose(); }}
                  className="px-6 py-2 font-bold uppercase text-sm tracking-wider hover:scale-105 transition-all"
                  style={{ background: theme.colors.bgBase, color: theme.colors.textPrimary, border: `1px solid ${theme.colors.border}`, borderRadius: '8px' }}
                >
                  Collect & Exit
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
