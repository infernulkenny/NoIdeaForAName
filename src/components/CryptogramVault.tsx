import React, { useState } from 'react';
import { CIPHER_CHALLENGES } from '../data/books';
import { CipherChallenge, UserAccount, ChallengeType } from '../types';
import {
  Key, Unlock, CheckCircle2, HelpCircle, Lock, Award, Sparkles,
  Puzzle, RefreshCw, Scissors, ArrowRightLeft,
} from 'lucide-react';
import { CheckDraw } from './ui/CheckDraw';
import { AvatarGlyph } from './ui/AvatarGlyph';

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

const TYPE_TOKEN: Record<string, { bg: string; border: string; text: string; glyph: React.ElementType }> = {
  cipher: { bg: 'var(--accent-primary-soft)', border: 'var(--border-hairline)', text: 'var(--accent-primary)', glyph: Sparkles },
  anagram: { bg: 'var(--accent-secondary-soft)', border: 'var(--border-hairline)', text: 'var(--accent-secondary-strong)', glyph: Puzzle },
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
        [cipher.id]: { text: 'Please enter a solution first.', success: false },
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
          text: `Solved! Token unlocked: "${cipher.rewardToken}". Earned +100 Obsidian Coins!`,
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
            ? 'Not quite — try rearranging the letters differently.'
            : 'Solution incorrect. Check the letter frequency shift.',
          success: false,
        },
      });
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-8 space-y-6">
      {/* Banner */}
      <div className="surface shadow-[var(--shadow-raised)] p-5 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] space-y-2">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1">
            <Key className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <Puzzle className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
          </div>
          <h2 className="font-display text-title text-[var(--text-primary)] leading-none">
            Gothic Cryptogram Vault &amp; Literary Puzzles
          </h2>
        </div>
        <p className="font-ui text-body text-[var(--text-secondary)] max-w-[var(--measure)]">
          For analytical scholars: decipher encrypted codes or unscramble anagrams to earn exclusive library discount tokens.
        </p>
      </div>

      {/* Challenges List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[var(--space-lg)]">
        {CIPHER_CHALLENGES.map((cipher) => {
          const discountPercent = Math.round((1 - cipher.discountRate) * 100);
          const feedback = statusMessage[cipher.id];
          const type = cipher.type ?? 'cipher';
          const isAnagramType = type === 'anagram';
          const tt = TYPE_TOKEN[type] ?? TYPE_TOKEN.cipher;
          const Glyph = tt.glyph;
          const solved = feedback?.success;

          return (
            <div
              key={cipher.id}
              className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] space-y-4 overflow-hidden"
            >
              <div className="flex items-start justify-between p-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-display text-title-sm text-[var(--text-primary)] leading-none flex items-center gap-2">
                      <Glyph className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                      {cipher.title}
                    </h3>
                    <span className={`px-2 py-0.5 rounded-[var(--radius-pill)] border text-[var(--text-meta-size)] font-medium whitespace-nowrap shadow-[var(--shadow-pressed)]`} style={{ backgroundColor: tt.bg, borderColor: tt.border, color: tt.text }}>
                      {isAnagramType ? 'Anagram' : 'Cipher'}
                    </span>
                  </div>
                  <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] mt-1 uppercase tracking-wider whitespace-nowrap">
                    Reward: {discountPercent}% off token ({cipher.rewardToken})
                  </p>
                </div>
                <span className="p-2 surface text-[var(--text-secondary)] shrink-0">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>

              {/* Encrypted Text Box */}
              <div className="p-4 surface-recessed shadow-[var(--shadow-pressed)] border border-[var(--border-hairline)] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">
                    {isAnagramType ? 'Scrambled Letters' : 'Encrypted Manuscript'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSolutions({ ...solutions, [cipher.id]: '' });
                      setStatusMessage({ ...statusMessage, [cipher.id]: undefined });
                    }}
                    className="text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 transition whitespace-nowrap"
                  >
                    <RefreshCw className="w-3 h-3" aria-hidden="true" />
                    Reset
                  </button>
                </div>
                <p className="font-mono text-sm text-[var(--text-primary)] tracking-wider font-semibold select-all break-all">
                  "{cipher.encrypted}"
                </p>
              </div>

              {/* Input for Solution */}
              <div className="p-4 space-y-2">
                <input
                  type="text"
                  value={solutions[cipher.id] || ''}
                  onChange={(e) =>
                    setSolutions({ ...solutions, [cipher.id]: e.target.value })
                  }
                  placeholder={isAnagramType ? 'Unscramble the letters…' : 'Inscribe decrypted plaintext quote…'}
                  className="input whitespace-nowrap"
                />

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setShowHints({ ...showHints, [cipher.id]: !showHints[cipher.id] })
                    }
                    className="text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)] hover:text-[var(--accent-primary)] flex items-center gap-1 transition whitespace-nowrap"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-[var(--accent-secondary-strong)]" aria-hidden="true" />
                    <span>{showHints[cipher.id] ? 'Hide Hint' : 'Reveal Hint'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAttemptSolve(cipher)}
                    className="btn-primary whitespace-nowrap"
                  >
                    {isAnagramType ? 'Unscramble' : 'Verify Cipher'}
                  </button>
                </div>

                {showHints[cipher.id] && (
                  <div className="p-3 surface-recessed border border-[var(--border-hairline)] shadow-[var(--shadow-pressed)]">
                    <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] italic whitespace-pre-wrap">
                      Hint: {cipher.hint}
                    </p>
                  </div>
                )}

                {feedback && (
                  <div className="p-3 rounded-[var(--radius-sm)] border shadow-[var(--shadow-pressed)]" style={{
                    backgroundColor: feedback.success ? 'var(--status-success-soft)' : 'var(--status-error-soft)',
                    borderColor: feedback.success ? 'var(--status-success)' : 'var(--status-error)',
                    color: feedback.success ? 'var(--status-success)' : 'var(--status-error)',
                  }}>
                    <div className="flex items-center gap-2 mb-1">
                      <CheckDraw checked={feedback.success} size={16} />
                      <span className="font-mono text-[var(--text-meta-size)] font-medium">{feedback.text}</span>
                    </div>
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
