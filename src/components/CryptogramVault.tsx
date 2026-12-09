import React, { useState } from 'react';
import { CIPHER_CHALLENGES } from '../data/books';
import { CipherChallenge, UserAccount, ChallengeType } from '../types';
import {
  Key, Unlock, CheckCircle2, HelpCircle, Lock, Award, Sparkles,
  Puzzle, RefreshCw, Scissors, ArrowRightLeft,
} from 'lucide-react';

interface CryptogramVaultProps {
  user: UserAccount | null;
  onApplyTokenSuccess: (newDiscountRate: number, tokenName: string) => void;
  onOpenAuth: () => void;
  onAwardCoins?: (amount: number, reason?: string) => void;
}

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
const isAnagram = (attempt: string, target: string) => {
  const sort = (s: string) => normalize(s).split('').sort().join('');
  return sort(attempt) === sort(target);
};

export const CryptogramVault: React.FC<CryptogramVaultProps> = ({
  user,
  onApplyTokenSuccess,
  onOpenAuth,
  onAwardCoins,
}) => {
  const [solutions, setSolutions] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<Record<string, { text: string; success: boolean }>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});

  const handleAttemptSolve = (cipher: CipherChallenge) => {
    if (!user) {
      onOpenAuth();
      return;
    }

    const attempt = (solutions[cipher.id] || '').trim();
    if (!attempt) {
      setStatusMessage({
        ...statusMessage,
        [cipher.id]: { text: '⚠️ Please enter a solution first.', success: false },
      });
      return;
    }

    const type = cipher.type ?? 'cipher';
    let solved = false;

    if (type === 'anagram') {
      solved = isAnagram(attempt, cipher.quote);
    } else {
      solved = attempt.toLowerCase() === cipher.quote.toLowerCase();
    }

    if (solved) {
      setStatusMessage({
        ...statusMessage,
        [cipher.id]: {
          text: `🎉 Solved! Token unlocked: "${cipher.rewardToken}". Earned +🪙 100 Obsidian Coins!`,
          success: true,
        },
      });
      onApplyTokenSuccess(cipher.discountRate, cipher.rewardToken);
      if (onAwardCoins) {
        onAwardCoins(100, `Solved "${cipher.title}"`);
      }
    } else {
      setStatusMessage({
        ...statusMessage,
        [cipher.id]: {
          text: type === 'anagram'
            ? '❌ Not quite — try rearranging the letters differently.'
            : '❌ Solution incorrect. Check the letter frequency shift.',
          success: false,
        },
      });
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-8 space-y-6">
      {/* Banner */}
      <div className="p-6 rounded-none bg-[#0a0a0a] border border-[#2a1a1a] shadow-xl gothic-glow-crimson space-y-2">
        <div className="flex items-center gap-2 text-[#8b0000]">
          <div className="flex items-center gap-1">
            <Key className="w-5 h-5 text-[#8b0000]" />
            <Puzzle className="w-5 h-5 text-[#8b0000]" />
          </div>
          <h2 className="font-cinzel text-xl tracking-[0.15em] font-light uppercase text-[#e5e5e5]">
            Gothic Cryptogram Vault & Literary Puzzles
          </h2>
        </div>
        <p className="font-garamond italic text-sm text-[#7a7a7a]">
          For analytical scholars: Decipher encrypted codes or unscramble anagrams to earn exclusive library discount tokens.
        </p>
      </div>

      {/* Challenges List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {CIPHER_CHALLENGES.map((cipher) => {
          const discountPercent = Math.round((1 - cipher.discountRate) * 100);
          const feedback = statusMessage[cipher.id];
          const type = cipher.type ?? 'cipher';
          const isAnagramType = type === 'anagram';

          return (
            <div
              key={cipher.id}
              className="p-6 rounded-none bg-[#0a0a0a] border border-[#2a1a1a] space-y-4 shadow-lg gothic-card"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-cinzel text-base font-semibold text-[#e5e5e5] flex items-center gap-2">
                      {isAnagramType ? <Puzzle className="w-4 h-4 text-[#8b0000]" /> : <Sparkles className="w-4 h-4 text-[#8b0000]" />}
                      {cipher.title}
                    </h3>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                      isAnagramType
                        ? 'bg-purple-950/30 border border-purple-700/50 text-purple-300'
                        : 'bg-[#8b0000]/10 border border-[#8b0000]/30 text-[#8b0000]'
                    }`}>
                      {isAnagramType ? 'ANAGRAM' : 'CIPHER'}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-[#8b0000] uppercase tracking-wider mt-1">
                    Reward: {discountPercent}% OFF Token ({cipher.rewardToken})
                  </p>
                </div>
                <span className="p-2 border border-[#2a1a1a] bg-[#080808] text-[#7a7a7a]">
                  <Lock className="w-4 h-4" />
                </span>
              </div>

              {/* Encrypted Text Box */}
              <div className="p-4 bg-[#050505] border border-[#2a1a1a] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono text-[#4a4a4a] uppercase tracking-widest">
                    {isAnagramType ? 'Scrambled Letters' : 'Encrypted Manuscript'}
                  </span>
                  <button
                    onClick={() => {
                      setSolutions({ ...solutions, [cipher.id]: '' });
                      setStatusMessage({ ...statusMessage, [cipher.id]: undefined });
                    }}
                    className="text-[10px] font-mono text-[#4a4a4a] hover:text-[#e5e5e5] transition uppercase tracking-wider flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Reset
                  </button>
                </div>
                <p className="font-mono text-sm text-[#e5e5e5] tracking-wider font-semibold select-all break-all">
                  "{cipher.encrypted}"
                </p>
              </div>

              {/* Input for Solution */}
              <div className="space-y-2">
                <input
                  type="text"
                  value={solutions[cipher.id] || ''}
                  onChange={(e) =>
                    setSolutions({ ...solutions, [cipher.id]: e.target.value })
                  }
                  placeholder={isAnagramType ? 'Unscramble the letters…' : 'Inscribe decrypted plaintext quote…'}
                  className="w-full bg-[#050505] border border-[#2a1a1a] rounded-none px-4 py-2 text-xs text-[#e5e5e5] placeholder-[#4a4a4a] font-mono focus:outline-none focus:border-[#8b0000]"
                />

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setShowHints({ ...showHints, [cipher.id]: !showHints[cipher.id] })
                    }
                    className="text-xs font-mono text-[#7a7a7a] hover:text-[#e5e5e5] flex items-center gap-1 transition uppercase tracking-wider"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                    <span>{showHints[cipher.id] ? 'Hide Hint' : 'Reveal Hint'}</span>
                  </button>

                  <button
                    onClick={() => handleAttemptSolve(cipher)}
                    className="px-4 py-1.5 bg-[#8b0000] hover:bg-[#a00000] text-white font-mono text-xs uppercase tracking-wider transition shadow"
                  >
                    {isAnagramType ? 'Unscramble' : 'Verify Cipher'}
                  </button>
                </div>

                {showHints[cipher.id] && (
                  <div className="p-3 bg-[#080808] border border-[#2a1a1a] text-[#d1d1d1] text-xs font-mono italic">
                    💡 Hint: {cipher.hint}
                  </div>
                )}

                {feedback && (
                  <div
                    className={`p-3 text-xs font-mono border ${
                      feedback.success
                        ? 'bg-[#050505] border-[#8b0000] text-[#e5e5e5]'
                        : 'bg-[#050505] border-[#8b0000] text-[#8b0000]'
                    }`}
                  >
                    {feedback.text}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
