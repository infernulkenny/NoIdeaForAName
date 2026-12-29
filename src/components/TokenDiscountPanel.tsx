import React, { useState } from 'react';
import { Book, UserAccount } from '../types';
import { BOOKS_DATA } from '../data/books';
import { Dices, Key, Check, AlertCircle } from 'lucide-react';
import { InlineNotice } from './ui/InlineNotice';
import { AvatarGlyph } from './ui/AvatarGlyph';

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
        setMessage({ text: `Insufficient Obsidian Coins — you need ${COST} coins to roll an RNG Book Discount.`, type: 'error' });
        return;
      }
    }

    const books = allBooks.length > 0 ? allBooks : BOOKS_DATA;
    const randomBook = books[Math.floor(Math.random() * books.length)];
    const discountRates = [0.00, 0.05, 0.10, 0.15, 0.20, 0.25];
    const chosenRate = discountRates[Math.floor(Math.random() * discountRates.length)];
    const discountPercent = Math.round((1 - chosenRate) * 100);

    if (onApplyRngDiscountSuccess) {
      onApplyRngDiscountSuccess(randomBook, chosenRate, `RNG_ROLL_${randomBook.id.toUpperCase()}`);
    }

    setMessage({
      text: `RNG Dice Rolled! Target Tome: "${randomBook.title}" by ${randomBook.author}. Granted ${discountPercent}% off.`,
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
        setMessage({ text: `Insufficient Obsidian Coins — you need ${COST} coins to buy a 50% discount token.`, type: 'error' });
        return;
      }
    }
    onApplyTokenSuccess(0.5, 'COIN_SHOP_50OFF');
    setMessage({
      text: 'Successfully purchased 50% Vault Discount Token for 150 Obsidian Coins!',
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
        text: `Token "${cleaned}" bound! Granted ${discountPercent}% library discount on all book issues.`,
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
    <div className="max-w-xl mx-auto my-6 space-y-4">
      <div className="surface shadow-[var(--shadow-raised)] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="surface-recessed p-1.5 rounded-[var(--radius-sm)] flex items-center justify-center">
              <Key className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-title-sm text-[var(--text-primary)] leading-none">Premium Vault Token Desk</h3>
              <p className="font-ui text-meta text-[var(--text-secondary)] mt-0.5 leading-none">
                Inscribe secret token strings (e.g. 13082012, FREE100, RAVEN1845)
              </p>
            </div>
          </div>
          {user && (
            <AvatarGlyph kind={user.avatar} size={16} decorative className="text-[var(--text-secondary)]" />
          )}
        </div>

        <form onSubmit={handleSubmitToken} className="mt-4 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Enter Premium Token String…"
            className="input flex-1"
          />
          <button
            type="submit"
            className="btn-primary whitespace-nowrap"
          >
            Submit Token
          </button>
        </form>

        {/* Coin Shop Quick Buy & RNG Roll */}
        <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRollRngDiscount}
            className="btn-secondary flex-1 sm:flex-none items-center justify-center gap-1.5 whitespace-nowrap"
            title="Roll RNG dice to pick a random book and grant a discount"
          >
            <Dices className="w-4 h-4" aria-hidden="true" />
            <span>Roll RNG Book Discount (50 coins)</span>
          </button>
          <button
            type="button"
            onClick={handleBuyTokenWithCoins}
            className="btn-secondary flex-1 sm:flex-none items-center justify-center gap-1 whitespace-nowrap"
          >
            <Key className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Buy 50% Token (150 coins)</span>
          </button>
        </div>
      </div>

      {message && (
        <InlineNotice type={message.type} message={message.text} />
      )}
    </div>
  );
};
