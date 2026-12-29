import React, { useState, useEffect } from 'react';
import { BookOpen, MessageSquare, ShieldCheck, Coins, X, ChevronRight, Sparkles } from 'lucide-react';

interface WelcomeBannerProps {
  onOpenFriends: () => void;
  onOpenAuth: () => void;
  isLoggedIn: boolean;
}

export const WelcomeBanner: React.FC<WelcomeBannerProps> = ({
  onOpenFriends,
  onOpenAuth,
  isLoggedIn,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem('welcome_banner_dismissed');
    if (!dismissed) {
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      setIsVisible(false);
      localStorage.setItem('welcome_banner_dismissed', 'true');
    }, 400);
  };

  if (!isVisible) return null;

  const steps = [
    {
      icon: <BookOpen className="w-6 h-6 text-[var(--accent-primary)]" aria-hidden="true" />,
      color: 'text-[var(--accent-primary)]',
      bg: 'bg-[var(--accent-primary-soft)] border border-[var(--accent-primary)]',
      title: '1. Browse Books',
      desc: 'Scroll through our library and find books you love. Click any book to learn more!',
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-[var(--status-success)]" aria-hidden="true" />,
      color: 'text-[var(--status-success)]',
      bg: 'bg-[var(--status-success-soft)] border border-[var(--status-success)]',
      title: '2. Sign Up & Issue',
      desc: 'Create a free account to issue books for 14 days and track your reading.',
      action: !isLoggedIn ? { label: 'Sign Up Free', fn: onOpenAuth } : undefined,
    },
    {
      icon: <MessageSquare className="w-6 h-6 text-[var(--accent-secondary)]" aria-hidden="true" />,
      color: 'text-[var(--accent-secondary-strong)]',
      bg: 'bg-[var(--accent-secondary-soft)] border border-[var(--accent-secondary-strong)]',
      title: '3. Chat with Friends',
      desc: 'Create a chat room & share the link with friends to talk in real-time!',
      action: { label: 'Open Chat', fn: onOpenFriends },
    },
    {
      icon: <Sparkles className="w-6 h-6 text-[var(--brass)]" aria-hidden="true" />,
      color: 'text-[var(--brass)]',
      bg: 'bg-[var(--accent-secondary-soft)] border border-[var(--accent-secondary-strong)]',
      title: '4. Earn Rewards',
      desc: 'Complete quizzes, solve ciphers & spin the wheel to earn coins and unlock books!',
    },
  ];

  return (
    <div
      className={`transition-opacity duration-300 ${isAnimatingOut ? 'opacity-0 translate-y-[-20px]' : 'opacity-100 translate-y-0'}`}
      style={{ transition: 'opacity 0.3s ease, transform 0.3s ease' }}
    >
      <div
        className="relative mx-4 sm:mx-8 mt-6 border overflow-hidden surface-floating shadow-[var(--shadow-floating)]"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        {/* Top accent strip */}
        <div className="h-[3px] w-full bg-[var(--accent-primary)]" />

        <div className="p-5 sm:p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <BookOpen className="w-6 h-6 text-[var(--text-primary)] shrink-0" aria-hidden="true" />
                <h2 className="font-display text-[var(--text-title-sm-size)] font-semibold text-[var(--text-primary)] leading-none">
                  Welcome to The Obsidian Athenaeum!
                </h2>
              </div>
              <p className="font-ui text-[var(--text-meta-size)] text-[var(--text-secondary)]">
                Your premium digital library — here's how to get started in 4 simple steps:
              </p>
            </div>
            <button
              onClick={handleDismiss}
              className="p-1.5 rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-recessed)] transition-colors shrink-0 mt-0.5"
              title="Dismiss welcome guide"
            >
              <X className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          {/* Steps Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[var(--space-xs)]">
            {steps.map((step, i) => (
              <div
                key={i}
                className={`relative p-[var(--space-xs)] rounded-[var(--radius-sm)] border transition-transform duration-200 hover:scale-[1.02] ${step.bg}`}
              >
                {/* Icon */}
                <div className={`w-10 h-10 rounded-[var(--radius-sm)] flex items-center justify-center text-[var(--text-primary)] mb-[var(--space-xs)] ${step.color}`}>
                  {step.icon}
                </div>
                {/* Text */}
                <h3 className="font-display text-[var(--text-meta-size)] font-semibold text-[var(--text-primary)] mb-1 leading-none">
                  {step.title}
                </h3>
                <p className="text-[var(--text-meta-size)] text-[var(--text-secondary)] leading-relaxed">
                  {step.desc}
                </p>
                {/* Action button */}
                {step.action && (
                  <button
                    onClick={step.action.fn}
                    className={`mt-[var(--space-xs)] flex items-center gap-1 text-[var(--text-meta-size)] font-medium rounded-[var(--radius-sm)] px-[var(--space-xs)] py-[0.1rem] transition-colors shadow ${step.bg.replace('border', '').replace('/10', '')} text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]`}
                  >
                    {step.action.label}
                    <ChevronRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Bottom tips row */}
          <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-4 text-[var(--text-meta-size)] text-[var(--text-muted)]">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] inline-block shrink-0" />
              Free tokens: <code className="bg-[var(--bg-recessed)] border border-[var(--border-hairline)] px-1.5 py-0.5 rounded text-[var(--accent-primary)] ml-1 font-mono">FREE100</code>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-secondary)] inline-block shrink-0" />
              50% OFF: <code className="bg-[var(--bg-recessed)] border border-[var(--border-hairline)] px-1.5 py-0.5 rounded text-[var(--accent-secondary-strong)] ml-1 font-mono">RAVEN1845</code>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--brass)] inline-block shrink-0" />
              Chat link = shareable URL you can paste to friends
            </span>
            <button
              onClick={handleDismiss}
              className="ml-auto text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors underline underline-offset-2"
            >
              Got it, dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
