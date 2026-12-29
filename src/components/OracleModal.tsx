import React, { useState } from 'react';
import { Book } from '../types';
import { Sparkles, X, Brain, Wand2, Feather, HelpCircle, Loader2 } from 'lucide-react';
import { Modal } from './ui/Modal';
import { InlineNotice } from './ui/InlineNotice';
import { CheckDraw } from './ui/CheckDraw';

interface OracleModalProps {
  book: Book | null;
  onClose: () => void;
}

const QUERY_TYPES: { id: 'analytical_breakdown' | 'gothic_symbolism' | 'creative_sequel' | 'custom_question'; label: string; desc: string; glyph: React.ElementType }[] = [
  { id: 'analytical_breakdown', label: 'Analytical Breakdown', desc: 'Deconstruct psychology & themes', glyph: Brain },
  { id: 'gothic_symbolism', label: 'Gothic Symbolism', desc: 'Examine motifs & architectural cues', glyph: Wand2 },
  { id: 'creative_sequel', label: 'Gothic Sequel Micro-Fiction', desc: 'Generate alternate dark chapter', glyph: Feather },
  { id: 'custom_question', label: 'Custom Inquisitive Query', desc: 'Ask your own deep question', glyph: HelpCircle },
];

export const OracleModal: React.FC<OracleModalProps> = ({ book, onClose }) => {
  const [queryType, setQueryType] = useState<'analytical_breakdown' | 'gothic_symbolism' | 'creative_sequel' | 'custom_question'>('analytical_breakdown');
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
    <Modal
      isOpen={true}
      onClose={onClose}
      title="The Obsidian Oracle"
      subtitle={`AI Literary Companion • Analyzing “${book.title}”`}
      maxW="min(92vw, 42rem)"
      showClose
      aria-label="Oracle reading"
    >
      {/* Query Controls — primary plane */}
      <div className="flex-1 overflow-y-auto space-y-5 p-4">
        <div className="space-y-2">
          <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">
            Select Analytical Oracle Mode
          </label>
          <div className="grid grid-cols-2 gap-2">
            {QUERY_TYPES.map((item) => {
              const Glyph = item.glyph;
              const active = queryType === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => { setQueryType(item.id); setResult(null); }}
                  className={`p-3 rounded-[var(--radius-sm)] border text-left transition-colors transition-transform transition-opacity shadow-[var(--shadow-raised)] ${active
                    ? 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)] hover:border-[var(--border-hairline)]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Glyph className="w-4 h-4 text-[var(--text-secondary)]" aria-hidden="true" />
                    <div className="font-display text-title-sm text-[var(--text-primary)] leading-none">{item.label}</div>
                  </div>
                  <div className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] mt-1">{item.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Question Input */}
        {queryType === 'custom_question' && (
          <div className="space-y-2">
            <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap mb-1.5">
              Your Critical Question
            </label>
            <textarea
              rows={3}
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              placeholder="e.g., How does the unreliable narrator reflect Victorian anxieties?"
              className="input"
            />
          </div>
        )}

        <button
          type="button"
          onClick={() => handleQueryOracle()}
          disabled={loading}
          className="w-full btn-primary whitespace-nowrap"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Consulting the Shadows…</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Invoke Oracle Insights</span>
            </>
          )}
        </button>

        {error && (
          <InlineNotice type="error" message={error} className="mt-4" />
        )}

        {/* Result Area — reading well */}
        {result && (
          <div className="surface-recessed shadow-[var(--shadow-pressed)] p-5 rounded-[var(--radius-md)] border border-[var(--border-hairline)] space-y-3">
            <div className="flex items-center gap-2">
              <Feather className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h4 className="font-display text-title-sm text-[var(--text-primary)] leading-none">Oracle Response</h4>
              {result && <CheckDraw checked size={14} className="ml-auto" />}
            </div>
            <div className="font-display text-lead text-[var(--text-primary)] italic leading-relaxed whitespace-pre-line border-l-3 border-l-[var(--accent-secondary-strong)] pl-4 py-2 my-2 bg-[var(--bg-surface)]">
              {result}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

