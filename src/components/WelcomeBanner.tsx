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
      icon: <BookOpen className="w-6 h-6" />,
      color: 'from-blue-500 to-indigo-600',
      bg: 'bg-blue-500/10 border-blue-500/30',
      title: '1. Browse Books',
      desc: 'Scroll through our library and find books you love. Click any book to learn more!',
    },
    {
      icon: <ShieldCheck className="w-6 h-6" />,
      color: 'from-emerald-500 to-teal-600',
      bg: 'bg-emerald-500/10 border-emerald-500/30',
      title: '2. Sign Up & Issue',
      desc: 'Create a free account to issue books for 14 days and track your reading.',
      action: !isLoggedIn ? { label: 'Sign Up Free', fn: onOpenAuth } : undefined,
    },
    {
      icon: <MessageSquare className="w-6 h-6" />,
      color: 'from-amber-500 to-orange-600',
      bg: 'bg-amber-500/10 border-amber-500/30',
      title: '3. Chat with Friends',
      desc: 'Create a chat room & share the link with friends to talk in real-time!',
      action: { label: 'Open Chat', fn: onOpenFriends },
    },
    {
      icon: <Sparkles className="w-6 h-6" />,
      color: 'from-purple-500 to-pink-600',
      bg: 'bg-purple-500/10 border-purple-500/30',
      title: '4. Earn Rewards',
      desc: 'Complete quizzes, solve ciphers & spin the wheel to earn coins and unlock books!',
    },
  ];

  return (
    <div
      className={`transition-all duration-400 ${isAnimatingOut ? 'opacity-0 translate-y-[-20px]' : 'opacity-100 translate-y-0'}`}
      style={{ transition: 'opacity 0.4s ease, transform 0.4s ease' }}
    >
      <div
        className="relative mx-4 sm:mx-8 mt-6 rounded-2xl border overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(15,15,25,0.97) 0%, rgba(10,10,20,0.99) 100%)',
          borderColor: 'rgba(139, 92, 246, 0.4)',
          boxShadow: '0 0 40px rgba(139, 92, 246, 0.15), 0 8px 32px rgba(0,0,0,0.5)',
        }}
      >
        {/* Top gradient strip */}
        <div className="h-1 w-full bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500" />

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
              <p className="text-sm text-gray-400">
                Your premium digital library — here's how to get started in 4 simple steps:
              </p>
            </div>
            <button
              onClick={handleDismiss}
              className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-colors shrink-0 mt-0.5"
              title="Dismiss welcome guide"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Steps Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {steps.map((step, i) => (
              <div
                key={i}
                className={`relative p-4 rounded-xl border ${step.bg} transition-all hover:scale-[1.02] duration-200`}
              >
                {/* Icon */}
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center text-white mb-3 shadow-lg`}>
                  {step.icon}
                </div>
                {/* Text */}
                <h3 className="text-sm font-bold text-white mb-1">{step.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{step.desc}</p>
                {/* Action button */}
                {step.action && (
                  <button
                    onClick={step.action.fn}
                    className={`mt-3 flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg bg-gradient-to-r ${step.color} text-white hover:brightness-110 transition-all shadow`}
                  >
                    {step.action.label}
                    <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Bottom tips row */}
          <div className="mt-4 pt-4 border-t border-white/5 flex flex-wrap items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
              Free tokens: <code className="bg-black/40 border border-gray-700 px-1.5 py-0.5 rounded text-emerald-300 ml-1">FREE100</code>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400 inline-block"></span>
              50% OFF: <code className="bg-black/40 border border-gray-700 px-1.5 py-0.5 rounded text-amber-300 ml-1">RAVEN1845</code>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-400 inline-block"></span>
              Chat link = shareable URL you can paste to friends
            </span>
            <button
              onClick={handleDismiss}
              className="ml-auto text-xs text-gray-600 hover:text-gray-300 transition-colors underline underline-offset-2"
            >
              Got it, dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
