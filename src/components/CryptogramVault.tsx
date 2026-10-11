import React, { useState } from 'react';
import { CIPHER_CHALLENGES } from '../data/books';
import { CipherChallenge, UserAccount } from '../types';
import { Key, Unlock, CheckCircle2, HelpCircle, Lock, Award, Sparkles } from 'lucide-react';

interface CryptogramVaultProps {
  user: UserAccount | null;
  onApplyTokenSuccess: (newDiscountRate: number, tokenName: string) => void;
  onOpenAuth: () => void;
  onAwardCoins?: (amount: number, reason?: string) => void;
}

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

    const attempt = (solutions[cipher.id] || '').trim().toLowerCase();
    const target = cipher.quote.trim().toLowerCase();

    if (attempt === target) {
      setStatusMessage({
        ...statusMessage,
        [cipher.id]: {
          text: `🎉 Deciphered! Token unlocked: "${cipher.rewardToken}". Earned +🪙 100 Obsidian Coins!`,
          success: true,
        },
      });

      // Apply the reward token and award coins
      onApplyTokenSuccess(cipher.discountRate, cipher.rewardToken);
      if (onAwardCoins) {
        onAwardCoins(100, `Solved Cryptogram "${cipher.title}"`);
      }
    } else {
      setStatusMessage({
        ...statusMessage,
        [cipher.id]: {
          text: '❌ Cryptogram solution incorrect. Check the letter frequency shift.',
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
          <Key className="w-6 h-6 text-[#8b0000]" />
          <h2 className="font-cinzel text-xl tracking-[0.15em] font-light uppercase text-[#e5e5e5]">
            Gothic Cryptogram Vault & Literary Ciphers
          </h2>
        </div>
        <p className="font-garamond italic text-sm text-[#7a7a7a]">
          For analytical scholars: Decipher the encrypted gothic quotes below to earn exclusive library discount tokens.
        </p>
      </div>

      {/* Challenges List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {CIPHER_CHALLENGES.map((cipher) => {
          const discountPercent = Math.round((1 - cipher.discountRate) * 100);
          const feedback = statusMessage[cipher.id];

          return (
            <div
              key={cipher.id}
              className="p-6 rounded-none bg-[#0a0a0a] border border-[#2a1a1a] space-y-4 shadow-lg gothic-card"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-cinzel text-base font-semibold text-[#e5e5e5] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#8b0000]" />
                    {cipher.title}
                  </h3>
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
                <span className="text-[10px] font-mono text-[#4a4a4a] uppercase tracking-widest block">
                  Encrypted Manuscript
                </span>
                <p className="font-mono text-sm text-[#e5e5e5] tracking-wider font-semibold select-all">
                  "{cipher.encrypted}"
                </p>
              </div>

              {/* Input for Decrypted Quote */}
              <div className="space-y-2">
                <input
                  type="text"
                  value={solutions[cipher.id] || ''}
                  onChange={(e) =>
                    setSolutions({ ...solutions, [cipher.id]: e.target.value })
                  }
                  placeholder="Inscribe decrypted plaintext quote..."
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
                    Verify Cipher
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
