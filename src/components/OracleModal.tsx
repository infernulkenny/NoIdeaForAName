import React, { useState } from 'react';
import { Book } from '../types';
import { Sparkles, X, Brain, Wand2, Feather, HelpCircle, Loader2 } from 'lucide-react';

interface OracleModalProps {
  book: Book | null;
  onClose: () => void;
}

export const OracleModal: React.FC<OracleModalProps> = ({ book, onClose }) => {
  const [queryType, setQueryType] = useState<'analytical_breakdown' | 'creative_sequel' | 'gothic_symbolism' | 'custom_question'>('analytical_breakdown');
  const [userQuery, setUserQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!book) return null;

  const handleQueryOracle = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/oracle/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookTitle: book.title,
          author: book.author,
          queryType,
          userQuery: userQuery.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to communicate with the Oracle');
      }

      setResult(data.analysis || 'The Oracle remained silent in the mist.');
    } catch (err: any) {
      setError(err?.message || 'The connection to the Obsidian Oracle was severed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-[#080808] border border-[#2a1a1a] rounded-none flex flex-col overflow-hidden text-[#d1d1d1] shadow-2xl gothic-glow-crimson">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 bg-[#0a0a0a] border-b border-[#2a1a1a]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 border border-[#8b0000] bg-black flex items-center justify-center text-[#8b0000]">
              <Sparkles className="w-5 h-5 text-[#8b0000]" />
            </div>
            <div>
              <h2 className="font-cinzel text-base sm:text-lg uppercase tracking-[0.15em] font-light text-[#e5e5e5]">
                The Obsidian Oracle
              </h2>
              <p className="font-garamond italic text-xs text-[#7a7a7a]">
                AI Literary Companion • Analyzing "{book.title}"
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 bg-[#080808] border border-[#2a1a1a] text-[#7a7a7a] hover:text-[#8b0000] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Query Controls */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          <div className="space-y-2">
            <label className="block text-xs font-mono text-[#7a7a7a] uppercase tracking-wider">
              Select Analytical Oracle Mode:
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'analytical_breakdown', label: '🧠 Analytical Breakdown', desc: 'Deconstruct psychology & themes' },
                { id: 'gothic_symbolism', label: '🗝️ Gothic Symbolism', desc: 'Examine motifs & architectural cues' },
                { id: 'creative_sequel', label: '✒️ Gothic Sequel Micro-Fiction', desc: 'Generate alternate dark chapter' },
                { id: 'custom_question', label: '❓ Custom Inquisitive Query', desc: 'Ask your own deep question' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => { setQueryType(item.id as any); setResult(null); }}
                  className={`p-3 border text-left transition ${
                    queryType === item.id
                      ? 'bg-[#8b0000] border-[#8b0000] text-white shadow'
                      : 'bg-[#050505] border-[#2a1a1a] text-[#7a7a7a] hover:border-[#8b0000]'
                  }`}
                >
                  <div className="font-cinzel text-xs font-semibold">{item.label}</div>
                  <div className="text-[10px] font-mono text-[#a0a0a0] mt-0.5">{item.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Question Input */}
          {queryType === 'custom_question' && (
            <div>
              <label className="block text-xs font-mono text-[#7a7a7a] uppercase tracking-wider mb-1">
                Your Critical Question:
              </label>
              <textarea
                rows={3}
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                placeholder="e.g., How does the unreliable narrator in this book reflect Victorian anxieties?"
                className="w-full bg-[#050505] border border-[#2a1a1a] p-3 text-xs text-[#e5e5e5] placeholder-[#4a4a4a] font-mono focus:outline-none focus:border-[#8b0000] resize-none"
              />
            </div>
          )}

          <button
            onClick={() => handleQueryOracle()}
            disabled={loading}
            className="w-full py-2.5 bg-[#8b0000] hover:bg-[#a00000] border border-[#8b0000] text-white font-mono text-xs uppercase tracking-wider transition shadow-lg flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Consulting the Shadows...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-white" />
                <span>Invoke Oracle Insights</span>
              </>
            )}
          </button>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-[#050505] border border-[#8b0000] text-[#8b0000] text-xs font-mono">
              {error}
            </div>
          )}

          {/* Result Area */}
          {result && (
            <div className="p-5 bg-[#050505] border border-[#2a1a1a] space-y-3 shadow-inner">
              <h3 className="font-cinzel text-xs font-semibold text-[#8b0000] flex items-center gap-1.5 uppercase tracking-wider">
                <Feather className="w-3.5 h-3.5 text-[#8b0000]" /> Oracle Response
              </h3>
              <div className="text-xs font-garamond text-[#d1d1d1] leading-relaxed whitespace-pre-line text-sm border-l-2 border-[#8b0000] pl-4 py-1">
                {result}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
