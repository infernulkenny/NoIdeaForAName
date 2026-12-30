import React, { useState, useEffect } from 'react';

/**
 * DailyQuestion
 *
 * A "question of the day" that changes every 24 hours. Questions are drawn from
 * a deterministic pool keyed by date so every user sees the same question on
 * the same day without needing a backend.
 */

interface DailyQuestion {
  id: string;
  question: string;
  category: 'philosophy' | 'literature' | 'life' | 'creativity' | 'mystery';
  difficulty: 'easy' | 'medium' | 'hard';
}

const QUESTIONS: DailyQuestion[] = [
  {
    id: 'q-001',
    question: 'If you could live inside any book for one month, which would you choose and why?',
    category: 'literature',
    difficulty: 'easy',
  },
  {
    id: 'q-002',
    question: 'Is it better to burn out brightly or fade away slowly?',
    category: 'philosophy',
    difficulty: 'medium',
  },
  {
    id: 'q-003',
    question: 'What book changed the way you see the world?',
    category: 'literature',
    difficulty: 'easy',
  },
  {
    id: 'q-004',
    question: 'Can a monster ever truly be redeemed, or is its nature fixed?',
    category: 'philosophy',
    difficulty: 'hard',
  },
  {
    id: 'q-005',
    question: 'If your life were a novel, what genre would it be and what would the title be?',
    category: 'creativity',
    difficulty: 'medium',
  },
  {
    id: 'q-006',
    question: 'Is knowledge a blessing or a curse when it reveals uncomfortable truths?',
    category: 'philosophy',
    difficulty: 'hard',
  },
  {
    id: 'q-007',
    question: 'Which fictional character do you most identify with, and why?',
    category: 'literature',
    difficulty: 'easy',
  },
  {
    id: 'q-008',
    question: 'What would you attempt if you knew you could not fail?',
    category: 'life',
    difficulty: 'medium',
  },
  {
    id: 'q-009',
    question: 'Do ghosts haunt places, or do people carry ghosts with them?',
    category: 'mystery',
    difficulty: 'medium',
  },
  {
    id: 'q-010',
    question: 'Is it worse to fail at something you love or succeed at something you hate?',
    category: 'life',
    difficulty: 'hard',
  },
  {
    id: 'q-011',
    question: 'Which classic villain is actually the hero of their own story?',
    category: 'literature',
    difficulty: 'medium',
  },
  {
    id: 'q-012',
    question: 'If you could ask one author one question, who and what would you ask?',
    category: 'creativity',
    difficulty: 'medium',
  },
  {
    id: 'q-013',
    question: 'Can artificial intelligence ever have a soul, or just simulate one?',
    category: 'philosophy',
    difficulty: 'hard',
  },
  {
    id: 'q-014',
    question: 'What is the most haunted place you can imagine, and who haunts it?',
    category: 'mystery',
    difficulty: 'easy',
  },
  {
    id: 'q-015',
    question: 'If you had to erase one book from history, which would it be and why?',
    category: 'creativity',
    difficulty: 'hard',
  },
  {
    id: 'q-016',
    question: 'What does it mean to truly know someone?',
    category: 'life',
    difficulty: 'hard',
  },
  {
    id: 'q-017',
    question: 'Which literary world is most dangerous to visit, and would you go anyway?',
    category: 'literature',
    difficulty: 'medium',
  },
  {
    id: 'q-018',
    question: 'Is there such a thing as a truly original story, or are they all retellings?',
    category: 'creativity',
    difficulty: 'hard',
  },
  {
    id: 'q-019',
    question: 'What would your personal daemon (spirit animal) look like and represent?',
    category: 'creativity',
    difficulty: 'easy',
  },
  {
    id: 'q-020',
    question: 'If you could witness any historical event firsthand, which would you choose?',
    category: 'life',
    difficulty: 'medium',
  },
];

/** Get a deterministic question based on the current date (UTC). */
function getDailyQuestion(): DailyQuestion {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const epoch = today.getTime();
  const index = Math.floor(epoch / (1000 * 60 * 60 * 24)) % QUESTIONS.length;
  return QUESTIONS[index];
}

export const DailyQuestion: React.FC = () => {
  const [question, setQuestion] = useState<DailyQuestion | null>(null);
  const [dayProgress, setDayProgress] = useState(0);

  useEffect(() => {
    setQuestion(getDailyQuestion());

    // Animate progress through the day (0 → 100% over 24 hours)
    const tick = () => {
      const now = new Date();
      const start = new Date(now);
      start.setUTCHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 1);
      const progress = ((now.getTime() - start.getTime()) / (end.getTime() - start.getTime())) * 100;
      setDayProgress(Math.min(100, Math.max(0, progress)));
    };
    tick();
    const interval = setInterval(tick, 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (!question) return null;

  const categoryColors: Record<string, string> = {
    philosophy: 'text-[#ff00c1]',
    literature: 'text-[#00fff9]',
    life: 'text-[#F5B942]',
    creativity: 'text-[#6852EB]',
    mystery: 'text-[#E08A7C]',
  };

  return (
    <div
      className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#111015]/60 backdrop-blur-md p-6 mb-8 shadow-[var(--shadow-raised)] card-shine reveal-section"
    >
      <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-tr from-[#6852EB]/20 to-[#E08A7C]/20 blur-[80px]" aria-hidden="true" />
      <div className="relative z-10 flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#6852EB] flex items-center justify-center text-xs font-bold text-white">
            ?
          </div>
          <h3 className="font-display text-lg font-bold text-[#F8F9F4]">Daily Question</h3>
        </div>
        <span className={`text-xs font-medium uppercase tracking-wider px-3 py-1 rounded-full border border-white/10 ${categoryColors[question.category]}`}>
          {question.category}
        </span>
      </div>

      <p className="text-xl sm:text-2xl font-display italic text-[#F8F9F4] leading-relaxed mb-4 glitch-text" data-glitch={question.question}>
        “{question.question}”
      </p>

      <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/10">
        <span className="text-xs text-[#9E9CAC]">Difficulty: {question.difficulty}</span>
        <span className="text-xs text-[#9E9CAC]">Changes at midnight UTC</span>
      </div>

      {/* Day progress bar */}
      <div className="mt-4 h-1 w-full rounded-full bg-[#221C17] overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#6852EB] to-[#E08A7C] transition-all duration-1000 ease-linear"
          style={{ width: `${dayProgress}%` }}
        />
      </div>
    </div>
  );
};
