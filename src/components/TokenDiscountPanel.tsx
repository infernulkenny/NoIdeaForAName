import React, { useState } from 'react';
import { Book, UserAccount } from '../types';
import { BOOKS_DATA } from '../data/books';
import { Dices, Key, Check, AlertCircle } from 'lucide-react';

const DISCOUNT_TOKENS: Record<string, number> = {
  '13082012': 0.5,
  'Lovely69': 0.3,
  'FREE100': 0.0,
  'RAVEN1845': 0.0,
  'GOTHIC2024': 0.25,
  'DARKNESS_OVERLORD': 0.0,
  'DRACO_666': 0.0,
  'COIN_SHOP_50OFF': 0.5,
};

interface TokenDiscountPanelProps {
  user: UserAccount | null;
  onApplyTokenSuccess: (newDiscountRate: number, tokenName: string) => void;
  onApplyRngDiscountSuccess?: (book: Book, newRate: number, tokenName: string) => void;
  onOpenAuth: () => void;
  onDeductCoins?: (amount: number) => boolean;
  allBooks?: Book[];
}

export const TokenDiscountPanel: React.FC<TokenDiscountPanelProps> = ({
  user,
  onApplyTokenSuccess,
  onApplyRngDiscountSuccess,
  onOpenAuth,
  onDeductCoins,
  allBooks = BOOKS_DATA,
}) => {
  const [tokenInput, setTokenInput] = useState('');
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const handleRollRngDiscount = () => {
    setMessage(null);
    if (!user) {
      onOpenAuth();
      return;
    }
    const COST = 50;
    if (onDeductCoins) {
      const success = onDeductCoins(COST);
      if (!success) {
        setMessage({ text: `Insufficient Obsidian Coins! Need 🪙 ${COST} coins to roll RNG Book Discount.`, type: 'error' });
        return;
      }
    }

    const books = allBooks.length > 0 ? allBooks : BOOKS_DATA;
    const randomBook = books[Math.floor(Math.random() * books.length)];
    // Random discount between 70% and 100% off (discount rate 0.00 to 0.30)
    const discountRates = [0.00, 0.05, 0.10, 0.15, 0.20, 0.25];
    const chosenRate = discountRates[Math.floor(Math.random() * discountRates.length)];
    const discountPercent = Math.round((1 - chosenRate) * 100);

    if (onApplyRngDiscountSuccess) {
      onApplyRngDiscountSuccess(randomBook, chosenRate, `RNG_ROLL_${randomBook.id.toUpperCase()}`);
    }

    setMessage({
      text: `🎲 RNG DICE ROLLED! Target Tome: "${randomBook.title}" by ${randomBook.author}. Granted ${discountPercent}% OFF!`,
      type: 'success',
    });
  };

  const handleBuyTokenWithCoins = () => {
    setMessage(null);
    if (!user) {
      onOpenAuth();
      return;
    }
    const COST = 150;
    if (onDeductCoins) {
      const success = onDeductCoins(COST);
      if (!success) {
        setMessage({ text: `Insufficient Obsidian Coins! Need 🪙 ${COST} coins to buy 50% discount token.`, type: 'error' });
        return;
      }
    }
    onApplyTokenSuccess(0.5, 'COIN_SHOP_50OFF');
    setMessage({
      text: '🎉 Successfully purchased 50% Vault Discount Token for 🪙 150 Coins!',
      type: 'success',
    });
  };

  const handleSubmitToken = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!user) {
      setMessage({ text: 'Authentication required to apply discount tokens.', type: 'error' });
      onOpenAuth();
      return;
    }

    const cleaned = tokenInput.trim();
    if (!cleaned) {
      setMessage({ text: 'Please enter a valid token string.', type: 'error' });
      return;
    }

    if (DISCOUNT_TOKENS[cleaned] !== undefined) {
      const newRate = DISCOUNT_TOKENS[cleaned];
      const discountPercent = Math.round((1 - newRate) * 100);

      // Update LocalStorage user record
      const saved = localStorage.getItem(`user_${user.username}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          parsed.discountRate = newRate;
          localStorage.setItem(`user_${user.username}`, JSON.stringify(parsed));
        } catch (e) {
          console.error(e);
        }
      }

      onApplyTokenSuccess(newRate, cleaned);
      setMessage({
        text: `Token "${cleaned}" successfully bound! Granted ${discountPercent}% library discount on all book issues.`,
        type: 'success',
      });
      setTokenInput('');
    } else {
      setMessage({
        text: 'Invalid or expired vault token. Solve Cryptograms to discover hidden tokens.',
        type: 'error',
      });
    }
  };

  return (
    <div className="max-w-xl mx-auto my-6 p-6 rounded-none bg-[#080808] border border-[#2a1a1a] shadow-xl gothic-glow-crimson space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 border border-[#8b0000] bg-black text-[#8b0000]">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-cinzel text-base uppercase tracking-[0.15em] font-light text-[#e5e5e5]">
              Premium Vault Token Submission
            </h3>
            <p className="font-garamond italic text-xs text-[#7a7a7a]">
              Inscribe secret token strings (e.g., 13082012, FREE100, RAVEN1845)
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmitToken} className="flex gap-2">
        <input
          type="text"
          value={tokenInput}
          onChange={(e) => setTokenInput(e.target.value)}
          placeholder="Enter Premium Token String..."
          className="flex-1 bg-[#050505] border border-[#2a1a1a] rounded-none px-4 py-2 text-xs text-[#e5e5e5] placeholder-[#4a4a4a] font-mono focus:outline-none focus:border-[#8b0000]"
        />
        <button
          type="submit"
          className="px-5 py-2 bg-[#8b0000] hover:bg-[#a00000] text-white font-mono text-xs uppercase tracking-[0.15em] transition shadow"
        >
          Submit Token
        </button>
      </form>

      {/* Coin Shop Quick Buy & RNG Roll Buttons */}
      <div className="pt-3 border-t border-[#2a1a1a] flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
        <button
          onClick={handleRollRngDiscount}
          className="flex-1 px-3 py-1.5 bg-gradient-to-r from-purple-950 to-indigo-950 border border-purple-500 text-purple-200 font-bold hover:from-purple-900 hover:to-indigo-900 transition flex items-center justify-center gap-1.5 shadow"
          title="Roll RNG Dice to pick a random book and grant up to 100% OFF!"
        >
          <Dices className="w-4 h-4 text-purple-300 animate-spin" />
          <span>🎲 Roll RNG Book Discount (🪙 50)</span>
        </button>

        <button
          onClick={handleBuyTokenWithCoins}
          className="px-4 py-1.5 bg-amber-950/80 border border-amber-500 text-amber-200 font-bold hover:bg-amber-900 transition flex items-center gap-1"
        >
          <span>Buy 50% Token (🪙 150)</span>
        </button>
      </div>

      {message && (
        <div
          className={`mt-3 p-3 text-xs font-mono flex items-start gap-2 border ${
            message.type === 'success'
              ? 'bg-[#0a0a0a] border-[#8b0000] text-[#e5e5e5]'
              : 'bg-[#0a0a0a] border-[#8b0000] text-[#8b0000]'
          }`}
        >
          {message.type === 'success' ? (
            <Check className="w-4 h-4 text-[#8b0000] shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#8b0000] shrink-0 mt-0.5" />
          )}
          <span>{message.text}</span>
        </div>
      )}
    </div>
  );
};
