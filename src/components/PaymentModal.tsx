import React, { useState } from 'react';
import { Book, UserAccount, BookRarity } from '../types';
import { CreditCard, CheckCircle2, ShieldCheck, X, Sparkles, QrCode, Lock, ArrowRight } from 'lucide-react';

interface PaymentModalProps {
  book: Book | null;
  user: UserAccount | null;
  onClose: () => void;
  onPaymentSuccess: (book: Book, amountPaid: number, paymentMethod: string) => void;
}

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

  const getRarityBadge = (rarity?: BookRarity) => {
    switch (rarity) {
      case 'Exotic':
        return { text: '🔴 EXOTIC', class: 'bg-red-950 border-red-500 text-red-300 villain-glow-red animate-pulse' };
      case 'Mythic':
        return { text: '🟡 MYTHIC', class: 'bg-amber-950 border-amber-400 text-amber-300 shadow-md' };
      case 'Epic':
        return { text: '💜 EPIC', class: 'bg-purple-950 border-purple-500 text-purple-300' };
      case 'Rare':
        return { text: '🔵 RARE', class: 'bg-blue-950 border-blue-500 text-blue-300' };
      default:
        return { text: '⚪ COMMON', class: 'bg-slate-900 border-slate-600 text-slate-300' };
    }
  };

  const badge = getRarityBadge(book.rarity);

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      setPaymentDone(true);
      setTimeout(() => {
        onPaymentSuccess(book, finalPrice, paymentMethod.toUpperCase());
      }, 1500);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border-2 border-[#8b0000] bg-gradient-to-b from-[#12080d] via-[#090407] to-black p-6 text-[#d1d1d1] shadow-2xl space-y-6 gothic-glow-crimson">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2a1a1a] pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-[#8b0000]" />
            <div>
              <h3 className="font-cinzel text-lg font-bold text-white tracking-wide">
                Gothic Vault Direct Checkout 💳
              </h3>
              <p className="text-xs text-[#7a7a7a]">Instant Real-Money Unlock & Permanent License</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-[#8b0000]/40 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Book Summary Card */}
        <div className="flex gap-4 p-3 bg-black/80 border border-[#2a1a1a] rounded-xl items-center">
          <img
            src={book.image}
            alt={book.title}
            className="w-16 h-20 object-cover rounded border border-[#2a1a1a] shrink-0"
          />
          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 text-[10px] font-mono font-bold border rounded ${badge.class}`}>
                {badge.text}
              </span>
              <span className="text-[10px] font-mono text-gray-400 uppercase">{book.category}</span>
            </div>
            <h4 className="font-cinzel text-sm font-bold text-white truncate">{book.title}</h4>
            <p className="font-garamond italic text-xs text-gray-400">by {book.author}</p>
            <div className="flex items-baseline gap-2 pt-1 font-mono">
              <span className="text-lg font-bold text-[#8b0000]">₹{finalPrice}</span>
              {discountRate < 1.0 && (
                <span className="text-xs text-gray-500 line-through">₹{book.price}</span>
              )}
            </div>
          </div>
        </div>

        {paymentDone ? (
          /* Payment Success View */
          <div className="p-6 text-center space-y-3 bg-emerald-950/40 border border-emerald-500/60 rounded-xl animate-in zoom-in-95">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
            <h4 className="font-cinzel text-lg font-bold text-white">Payment Verified & Authorized!</h4>
            <p className="text-xs font-mono text-emerald-300">
              Receipt ID: <code className="bg-black/60 px-2 py-0.5 border border-emerald-500">ATH-{Date.now()}</code>
            </p>
            <p className="text-xs text-gray-300">
              "${book.title}" is now permanently unlocked in your Vault. Opening PDF Reader...
            </p>
          </div>
        ) : (
          /* Payment Form */
          <form onSubmit={handleProcessPayment} className="space-y-5">
            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase tracking-wider text-gray-300 block">
                Select Payment Method:
              </label>
              <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-2.5 rounded-lg border text-center transition flex flex-col items-center gap-1 ${
                    paymentMethod === 'upi'
                      ? 'bg-[#8b0000]/40 border-[#8b0000] text-white font-bold'
                      : 'bg-black/60 border-[#2a1a1a] text-gray-400 hover:border-gray-600'
                  }`}
                >
                  <QrCode className="w-4 h-4 text-emerald-400" />
                  <span>UPI / QR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-2.5 rounded-lg border text-center transition flex flex-col items-center gap-1 ${
                    paymentMethod === 'card'
                      ? 'bg-[#8b0000]/40 border-[#8b0000] text-white font-bold'
                      : 'bg-black/60 border-[#2a1a1a] text-gray-400 hover:border-gray-600'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-blue-400" />
                  <span>Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('paypal')}
                  className={`p-2.5 rounded-lg border text-center transition flex flex-col items-center gap-1 ${
                    paymentMethod === 'paypal'
                      ? 'bg-[#8b0000]/40 border-[#8b0000] text-white font-bold'
                      : 'bg-black/60 border-[#2a1a1a] text-gray-400 hover:border-gray-600'
                  }`}
                >
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span>PayPal</span>
                </button>
              </div>
            </div>

            {/* Method Inputs */}
            {paymentMethod === 'upi' && (
              <div className="space-y-2 bg-black/60 p-3 border border-[#2a1a1a] rounded-xl font-mono text-xs">
                <label className="text-gray-400 block">VPA / UPI ID (Google Pay, PhonePe, Paytm):</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full bg-[#050505] border border-[#2a1a1a] p-2 text-white font-mono focus:border-[#8b0000] outline-none rounded"
                />
              </div>
            )}

            {paymentMethod === 'card' && (
              <div className="space-y-2 bg-black/60 p-3 border border-[#2a1a1a] rounded-xl font-mono text-xs">
                <label className="text-gray-400 block">Card Number:</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full bg-[#050505] border border-[#2a1a1a] p-2 text-white font-mono focus:border-[#8b0000] outline-none rounded"
                />
              </div>
            )}

            {paymentMethod === 'paypal' && (
              <div className="bg-black/60 p-3 border border-[#2a1a1a] rounded-xl font-mono text-xs text-amber-300 text-center">
                🌐 You will be redirected to PayPal's secure gateway to authorize ₹{finalPrice}.
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-3 bg-gradient-to-r from-[#8b0000] via-red-700 to-purple-800 hover:from-red-600 hover:to-purple-700 font-cinzel text-xs font-bold uppercase tracking-widest text-white rounded-xl shadow-xl transition flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>Processing Secure Checkout...</span>
                </>
              ) : (
                <>
                  <span>Pay ₹{finalPrice} & Unlock Now</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
