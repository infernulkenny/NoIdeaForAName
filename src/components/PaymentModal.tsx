import React, { useState } from 'react';
import { Book, UserAccount, BookRarity } from '../types';
import { CreditCard, CheckCircle2, ShieldCheck, X, QrCode, Lock, ArrowRight, Loader2 } from 'lucide-react';
import { Modal } from './ui/Modal';
import { CheckDraw } from './ui/CheckDraw';
import { Numeric } from './ui/Numeric';

interface PaymentModalProps {
  book: Book | null;
  user: UserAccount | null;
  onClose: () => void;
  onPaymentSuccess: (book: Book, amountPaid: number, paymentMethod: string) => void;
}

const RARITY_TOKEN: Record<string, { bg: string; border: string; text: string }> = {
  Common: { bg: 'var(--bg-recessed)', border: 'var(--border-hairline)', text: 'var(--text-secondary)' },
  Rare: { bg: 'var(--accent-primary-soft)', border: 'var(--border-hairline)', text: 'var(--accent-primary)' },
  Epic: { bg: 'var(--accent-secondary-soft)', border: 'var(--border-hairline)', text: 'var(--accent-secondary-strong)' },
  Mythic: { bg: 'var(--accent-secondary-soft)', border: 'var(--border-hairline)', text: 'var(--accent-secondary-strong)' },
  Exotic: { bg: 'var(--status-error-soft)', border: 'var(--border-hairline)', text: 'var(--status-error)' },
};

const PAYMENT_METHODS: Array<{ id: 'upi' | 'card' | 'paypal'; label: string; glyph: React.ElementType }> = [
  { id: 'upi', label: 'UPI / QR', glyph: QrCode },
  { id: 'card', label: 'Card', glyph: CreditCard },
  { id: 'paypal', label: 'PayPal', glyph: Lock },
];

export const PaymentModal: React.FC<PaymentModalProps> = ({
  book,
  user,
  onClose,
  onPaymentSuccess,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'paypal'>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);
  const [upiId, setUpiId] = useState('user@okaxis');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8921');

  if (!book) return null;

  const discountRate = user ? user.discountRate : 1.0;
  const finalPrice = Math.max(99, Math.round(book.price * discountRate));

  const rarity = book.rarity ?? 'Common';
  const token = RARITY_TOKEN[rarity] || RARITY_TOKEN.Common;

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      setPaymentDone(true);
      setTimeout(() => {
        onPaymentSuccess(book, finalPrice, paymentMethod.toUpperCase());
      }, 1200);
    }, 1600);
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Gothic Vault Direct Checkout"
      subtitle="Instant Real-Money Unlock & Permanent License"
      maxW="min(92vw, 34rem)"
      showClose
      aria-label="Payment checkout"
    >
      {paymentDone ? (
        /* Payment Success View */
        <div className="p-6 text-center space-y-4 surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--status-success)]">
          <CheckCircle2 className="w-12 h-12 text-[var(--status-success)] mx-auto" aria-hidden="true" />
          <CheckDraw checked size={32} className="mx-auto mb-2" />
          <h4 className="font-display text-title text-[var(--text-primary)] leading-none">Payment Verified &amp; Authorized!</h4>
          <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">
            Receipt ID: <code className="bg-[var(--bg-recessed)] px-2 py-0.5 border border-[var(--border-hairline)] rounded">ATH-{Date.now()}</code>
          </p>
          <p className="font-ui text-body text-[var(--text-secondary)]">
            “{book.title}” is now permanently unlocked in your Vault. Opening PDF Reader…
          </p>
        </div>
      ) : (
        /* Payment Form */
        <form onSubmit={handleProcessPayment} className="p-4 space-y-5">
          {/* Book Summary Card */}
          <div className="surface shadow-[var(--shadow-raised)] p-4 rounded-[var(--radius-md)] border border-[var(--border-hairline)] flex gap-4 items-center">
            <img
              src={book.image}
              alt={book.title}
              className="w-16 h-20 object-cover rounded-[var(--radius-xs)] border border-[var(--border-hairline)] shrink-0"
              loading="lazy"
            />
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-[var(--radius-pill)] border text-[var(--text-meta-size)] font-medium whitespace-nowrap shadow-[var(--shadow-pressed)]`} style={{ backgroundColor: token.bg, borderColor: token.border, color: token.text }}>
                  {rarity}
                </span>
                <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] uppercase whitespace-nowrap">{book.category}</span>
              </div>
              <h4 className="font-display text-title-sm text-[var(--text-primary)] leading-none truncate">{book.title}</h4>
              <p className="font-ui text-meta text-[var(--text-secondary)] italic">by {book.author}</p>
              <div className="flex items-baseline gap-2 pt-1 font-mono">
                <span className="numeric text-base font-semibold text-[var(--accent-primary)]">₹{finalPrice}</span>
                {discountRate < 1.0 && (
                  <span className="text-[var(--text-meta-size)] text-[var(--text-secondary)] line-through">₹{book.price}</span>
                )}
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-2">
            <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">Select Payment Method</label>
            <div className="grid grid-cols-3 gap-2">
              {PAYMENT_METHODS.map(({ id, label, glyph: Glyph }) => {
                const active = paymentMethod === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPaymentMethod(id)}
                    className={`p-2.5 rounded-[var(--radius-sm)] border text-center transition-colors transition-transform transition-opacity flex flex-col items-center gap-1.5 shadow-[var(--shadow-raised)] ${active
                      ? 'bg-[var(--accent-primary-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)] border-[var(--border-hairline)] hover:bg-[var(--bg-recessed)] hover:border-[var(--border-hairline)]'
                    }`}
                  >
                    <Glyph className="w-4 h-4 text-[var(--text-secondary)]" aria-hidden="true" />
                    <span className="font-mono text-[var(--text-meta-size)] whitespace-nowrap">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Method Inputs */}
          {paymentMethod === 'upi' && (
            <div className="space-y-2 surface-recessed shadow-[var(--shadow-pressed)] p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)]">
              <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">VPA / UPI ID</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="user@okaxis"
                className="input"
              />
            </div>
          )}

          {paymentMethod === 'card' && (
            <div className="space-y-2 surface-recessed shadow-[var(--shadow-pressed)] p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)]">
              <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">Card Number</label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="4532 •••• •••• 8921"
                className="input numeric"
              />
            </div>
          )}

          {paymentMethod === 'paypal' && (
            <div className="surface-recessed shadow-[var(--shadow-pressed)] p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)]">
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] text-center whitespace-pre-wrap">
                You will be redirected to PayPal's secure gateway to authorize ₹{finalPrice}.
              </p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isProcessing}
            className="w-full btn-primary whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span className="hidden sm:inline whitespace-nowrap">Processing Secure Checkout…</span>
              </>
            ) : (
              <>
                <span className="hidden sm:inline whitespace-nowrap">Pay ₹{finalPrice} &amp; Unlock Now</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      )}
    </Modal>
  );
};

