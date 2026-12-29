import React, { useState, useEffect } from 'react';
import { Target, Clock, Play, Pause, RotateCcw, CheckCircle2, X, Plus, Minus, Sparkles, Flame } from 'lucide-react';
import { UserAccount } from '../types';
import { Modal } from './ui/Modal';
import { Numeric } from './ui/Numeric';
import { CheckDraw } from './ui/CheckDraw';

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
  const [timerSeconds, setTimerSeconds] = useState(15 * 60);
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
  }, [isTimerRunning, timerSeconds, targetBooks, targetDailyMins, onUpdateGoals]);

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
  };

  const streak = user?.readingStreak || 3;
  const progressPercent = Math.min(Math.round((issuedCount / targetBooks) * 100), 100);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Nocturnal Reading Goals &amp; Focus Timer"
      subtitle="Track your literary discipline & log focus sessions"
      maxW="min(92vw, 34rem)"
      showClose
      aria-label="Reading goals"
    >
      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-[var(--space-sm)]">
        <div className="surface-recessed shadow-[var(--shadow-pressed)] p-4 rounded-[var(--radius-md)] border border-[var(--border-hairline)] text-center">
          <div className="flex items-center justify-center gap-2 text-[var(--accent-secondary-strong)]">
            <Flame className="w-5 h-5" aria-hidden="true" />
            <span className="font-display text-title font-semibold">{streak} Days</span>
          </div>
          <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] mt-2 uppercase tracking-wider whitespace-nowrap">Reading Streak</p>
        </div>
        <div className="surface-recessed shadow-[var(--shadow-pressed)] p-4 rounded-[var(--radius-md)] border border-[var(--border-hairline)] text-center">
          <div className="flex items-center justify-center gap-2 text-[var(--accent-primary)]">
            <Target className="w-5 h-5" aria-hidden="true" />
            <span className="font-display text-title font-semibold">{issuedCount} / {targetBooks}</span>
          </div>
          <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] mt-2 uppercase tracking-wider whitespace-nowrap">Books Goal ({progressPercent}%)</p>
        </div>
        <div className="surface-recessed shadow-[var(--shadow-pressed)] p-4 rounded-[var(--radius-md)] border border-[var(--border-hairline)] text-center">
          <div className="flex items-center justify-center gap-2 text-[var(--text-secondary)]">
            <Clock className="w-5 h-5" aria-hidden="true" />
            <span className="font-display text-title font-semibold"><Numeric value={totalReadMinutes} decimals={0} /></span>
          </div>
          <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] mt-2 uppercase tracking-wider whitespace-nowrap">Total Read Time</p>
        </div>
      </div>

      {/* Section 1: Set Target Goals */}
      <div className="surface shadow-[var(--shadow-raised)] p-4 rounded-[var(--radius-md)] border border-[var(--border-hairline)] space-y-4">
        <h4 className="font-display text-title-sm text-[var(--text-primary)] leading-none flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
          Set Custom Target Goals
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--space-md)]">
          <div>
            <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] mb-1.5 whitespace-nowrap">Annual Book Target</label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTargetBooks((b) => Math.max(1, b - 1))}
                className="btn-icon p-0 surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="font-mono numeric text-base font-semibold w-12 text-center">{targetBooks}</span>
              <button
                type="button"
                onClick={() => setTargetBooks((b) => b + 1)}
                className="btn-icon p-0 surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] mt-1">Books / Year</p>
          </div>

          <div>
            <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] mb-1.5 whitespace-nowrap">Daily Target Focus</label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTargetDailyMins((m) => Math.max(5, m - 5))}
                className="btn-icon p-0 surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="font-mono numeric text-base font-semibold w-12 text-center">{targetDailyMins}m</span>
              <button
                type="button"
                onClick={() => setTargetDailyMins((m) => m + 5)}
                className="btn-icon p-0 surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] mt-1">Mins / Day</p>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSaveGoals}
            className="btn-primary whitespace-nowrap"
          >
            Save Goals
          </button>
        </div>
      </div>

      {/* Section 2: Live Focus Timer */}
      <div className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-lg)] border border-[var(--border-hairline)] p-5 text-center space-y-4">
        <div className="flex items-center justify-center gap-2 text-[var(--text-secondary)] font-medium text-sm">
          <Clock className="w-4 h-4" aria-hidden="true" />
          Reading Focus Session
        </div>

        {/* Time Display */}
        <div className="font-mono text-5xl font-bold tracking-tight text-[var(--text-primary)]">
          {formatTime(timerSeconds)}
        </div>

        {/* Presets */}
        <div className="flex justify-center gap-2">
          {[10, 15, 25, 45].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handleChangeTimerPreset(m)}
              className={`btn-icon p-0 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-medium transition-colors transition-transform transition-opacity shadow-[var(--shadow-raised)] ${initialTimerMinutes === m
                ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)] border-[var(--border-hairline)] hover:bg-[var(--bg-recessed)]'
              }`}
            >
              <span className="whitespace-nowrap">{m}m</span>
            </button>
          ))}
        </div>

        {/* Controls */}
        <div className="flex justify-center items-center gap-3">
          {!isTimerRunning ? (
            <button
              type="button"
              onClick={handleStartTimer}
              className="btn-primary whitespace-nowrap flex items-center gap-2 px-6"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Start Session</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePauseTimer}
              className="btn-secondary whitespace-nowrap flex items-center gap-2 px-6"
            >
              <Pause className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Pause</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleResetTimer}
            className="btn-icon p-0 surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            title="Reset timer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {sessionCompleted && (
          <div className="rounded-[var(--radius-md)] border border-[var(--status-success)] bg-[var(--status-success-soft)] p-3 shadow-[var(--shadow-pressed)]">
            <div className="flex items-center justify-center gap-2">
              <CheckDraw checked size={16} />
              <span className="font-mono text-[var(--text-meta-size)] text-[var(--status-success)] font-medium">
                Focus session completed! Logged +{initialTimerMinutes} minutes read.
              </span>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

