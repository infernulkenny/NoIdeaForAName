import React, { useState, useEffect } from 'react';
import { Target, Clock, Flame, Play, Pause, RotateCcw, Award, CheckCircle2, Sparkles, X, Plus, Minus } from 'lucide-react';
import { UserAccount } from '../types';

interface ReadingGoalsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
  issuedCount: number;
  onUpdateGoals: (targetBooksYear: number, targetDailyMinutes: number, addedReadMinutes: number) => void;
}

export const ReadingGoalsModal: React.FC<ReadingGoalsModalProps> = ({
  isOpen,
  onClose,
  user,
  issuedCount,
  onUpdateGoals,
}) => {
  const [targetBooks, setTargetBooks] = useState(user?.targetBooksYear || 12);
  const [targetDailyMins, setTargetDailyMins] = useState(user?.targetDailyMinutes || 30);
  const [totalReadMinutes, setTotalReadMinutes] = useState(user?.readMinutesTotal || 120);

  // Timer State
  const [timerSeconds, setTimerSeconds] = useState(15 * 60); // 15 mins default
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [initialTimerMinutes, setInitialTimerMinutes] = useState(15);
  const [sessionCompleted, setSessionCompleted] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      setSessionCompleted(true);
      const addedMins = initialTimerMinutes;
      setTotalReadMinutes((prev) => prev + addedMins);
      onUpdateGoals(targetBooks, targetDailyMins, addedMins);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  if (!isOpen) return null;

  const handleStartTimer = () => setIsTimerRunning(true);
  const handlePauseTimer = () => setIsTimerRunning(false);
  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setTimerSeconds(initialTimerMinutes * 60);
    setSessionCompleted(false);
  };

  const handleChangeTimerPreset = (mins: number) => {
    setInitialTimerMinutes(mins);
    setTimerSeconds(mins * 60);
    setIsTimerRunning(false);
    setSessionCompleted(false);
  };

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSaveGoals = () => {
    onUpdateGoals(targetBooks, targetDailyMins, 0);
    alert('✅ Reading goals updated successfully!');
  };

  const streak = user?.readingStreak || 3;
  const progressPercent = Math.min(Math.round((issuedCount / targetBooks) * 100), 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-purple-800/60 bg-[#0e0c18] p-6 text-purple-100 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-purple-900/40 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-900/40 border border-purple-500/40 text-amber-400">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-white tracking-wide">
                Nocturnal Reading Goals & Focus Timer
              </h3>
              <p className="text-xs text-purple-300/70">Track your literary discipline & log focus sessions</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-purple-400 hover:bg-purple-900/50 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Top Summary Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-purple-900/40 bg-purple-950/20 p-3.5 text-center">
            <div className="flex items-center justify-center gap-1 text-amber-400 font-serif text-xl font-bold">
              <Flame className="h-5 w-5 fill-amber-400" />
              {streak} Days
            </div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-purple-400">Reading Streak</span>
          </div>

          <div className="rounded-xl border border-purple-900/40 bg-purple-950/20 p-3.5 text-center">
            <div className="flex items-center justify-center gap-1 text-emerald-400 font-serif text-xl font-bold">
              <Target className="h-5 w-5" />
              {issuedCount} / {targetBooks}
            </div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-purple-400">Books Goal ({progressPercent}%)</span>
          </div>

          <div className="rounded-xl border border-purple-900/40 bg-purple-950/20 p-3.5 text-center">
            <div className="flex items-center justify-center gap-1 text-indigo-400 font-serif text-xl font-bold">
              <Clock className="h-5 w-5" />
              {totalReadMinutes} Mins
            </div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-purple-400">Total Read Time</span>
          </div>
        </div>

        {/* Section 1: Set Target Goals */}
        <div className="rounded-xl border border-purple-900/40 bg-purple-950/10 p-4 space-y-4">
          <h4 className="font-serif text-sm font-semibold text-purple-200 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-400" />
            Set Custom Target Goals
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-purple-300 block mb-1">Annual Book Target (Books/Year)</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTargetBooks((b) => Math.max(1, b - 1))}
                  className="rounded-lg bg-purple-900/50 p-2 text-purple-200 hover:bg-purple-800"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="font-mono text-base font-bold text-amber-300 w-12 text-center">{targetBooks}</span>
                <button
                  onClick={() => setTargetBooks((b) => b + 1)}
                  className="rounded-lg bg-purple-900/50 p-2 text-purple-200 hover:bg-purple-800"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs text-purple-300 block mb-1">Daily Target Focus (Mins/Day)</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTargetDailyMins((m) => Math.max(5, m - 5))}
                  className="rounded-lg bg-purple-900/50 p-2 text-purple-200 hover:bg-purple-800"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="font-mono text-base font-bold text-amber-300 w-12 text-center">{targetDailyMins}m</span>
                <button
                  onClick={() => setTargetDailyMins((m) => m + 5)}
                  className="rounded-lg bg-purple-900/50 p-2 text-purple-200 hover:bg-purple-800"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleSaveGoals}
              className="rounded-lg bg-purple-900/60 border border-purple-500/40 px-4 py-1.5 text-xs font-semibold text-purple-200 hover:bg-purple-800"
            >
              Save Goals
            </button>
          </div>
        </div>

        {/* Section 2: Live Focus Timer */}
        <div className="rounded-2xl border border-amber-900/30 bg-gradient-to-br from-amber-950/20 via-purple-950/40 to-black p-5 text-center space-y-4">
          <div className="flex items-center justify-center gap-2 text-amber-300 font-serif text-sm font-semibold">
            <Clock className="h-4 w-4" />
            Nocturnal Reading Focus Session
          </div>

          {/* Time Display */}
          <div className="font-mono text-5xl font-bold tracking-wider text-amber-400 drop-shadow-md">
            {formatTime(timerSeconds)}
          </div>

          {/* Presets */}
          <div className="flex justify-center gap-2">
            {[10, 15, 25, 45].map((m) => (
              <button
                key={m}
                onClick={() => handleChangeTimerPreset(m)}
                className={`rounded-lg px-3 py-1 text-xs font-mono transition-all ${
                  initialTimerMinutes === m
                    ? 'bg-amber-500/30 text-amber-200 border border-amber-500/60'
                    : 'bg-purple-950/40 text-purple-400 hover:bg-purple-900/40'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>

          {/* Controls */}
          <div className="flex justify-center items-center gap-4">
            {!isTimerRunning ? (
              <button
                onClick={handleStartTimer}
                className="flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-2.5 text-xs font-bold text-black hover:bg-amber-400 shadow-lg shadow-amber-950/60"
              >
                <Play className="h-4 w-4 fill-black" /> Start Session
              </button>
            ) : (
              <button
                onClick={handlePauseTimer}
                className="flex items-center gap-2 rounded-xl bg-amber-600/80 px-6 py-2.5 text-xs font-bold text-white hover:bg-amber-600 shadow-lg"
              >
                <Pause className="h-4 w-4 fill-white" /> Pause
              </button>
            )}

            <button
              onClick={handleResetTimer}
              className="rounded-xl border border-purple-800/50 bg-purple-950/40 p-2.5 text-purple-300 hover:bg-purple-900/50 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          {sessionCompleted && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3 text-xs text-emerald-300 font-semibold flex items-center justify-center gap-2 animate-in fade-in">
              <CheckCircle2 className="h-4 w-4" />
              Focus session completed! Logged +{initialTimerMinutes} minutes read & earned +75 XP!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
