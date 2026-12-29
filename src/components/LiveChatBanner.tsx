import React, { useState, useEffect } from 'react';
import { MessageSquare, Users, Link, Copy, Check, Wifi, X } from 'lucide-react';

interface LiveChatBannerProps {
  onOpenFriends: () => void;
  onlineCount?: number;
}

export const LiveChatBanner: React.FC<LiveChatBannerProps> = ({
  onOpenFriends,
  onlineCount = 0,
}) => {
  const [copied, setCopied] = useState(false);
  const [pulse, setPulse] = useState(true);

  // Pulsing dot animation (honors reduced motion via CSS)
  useEffect(() => {
    const interval = setInterval(() => setPulse((p) => !p), 1600);
    return () => clearInterval(interval);
  }, []);

  const handleCopyLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  return (
    <div
      onClick={onOpenFriends}
      className="cursor-pointer mx-4 sm:mx-8 my-4 group"
      title="Open Friends & Live Chat"
    >
      <div
        className="relative flex items-center gap-3 px-5 py-3 rounded-[var(--radius-lg)] border overflow-hidden transition-colors transition-transform duration-300 group-hover:scale-[1.01] group-hover:shadow-[var(--shadow-raised)]"
        style={{
          backgroundColor: 'var(--accent-primary-soft)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        {/* Live dot */}
        <div className="relative flex items-center justify-center w-8 h-8 rounded-full border shrink-0" style={{
          borderColor: 'var(--accent-primary)',
          backgroundColor: 'var(--accent-primary-soft)',
        }}>
          <span
            className="w-3 h-3 rounded-full shrink-0"
            style={{
              backgroundColor: 'var(--accent-primary)',
              boxShadow: pulse
                ? '0 0 0 4px rgba(47, 94, 64, 0.3)'
                : '0 0 0 2px rgba(47, 94, 64, 0.15)',
              transition: 'box-shadow 0.6s ease',
            }}
          />
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
            <span className="font-ui text-[var(--text-meta-size)] font-semibold text-[var(--text-primary)] whitespace-nowrap">
              Real-Time Friend Chat — Open Now!
            </span>
            <span className="hidden sm:flex items-center gap-1 text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)] bg-[var(--bg-recessed)] border border-[var(--border-hairline)] px-[var(--space-xs)] py-[0.05rem] rounded-[var(--radius-pill)]">
              <Wifi className="w-3 h-3 shrink-0" />
              Live
            </span>
          </div>
          <p className="text-[var(--text-meta-size)] text-[var(--text-muted)] mt-[var(--space-3xs)] hidden sm:block">
            Create a room &rarr; Copy the link &rarr; Share with friends &rarr; Chat instantly in real-time!
          </p>
        </div>

        {/* Right side buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleCopyLink}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] text-[var(--text-secondary)] bg-[var(--bg-surface)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
            title="Copy page link to share with friends"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                Copy Link
              </>
            )}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onOpenFriends(); }}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-[var(--radius-md)] text-[var(--text-meta-size)] font-medium bg-[var(--accent-primary)] text-[var(--on-accent)] shadow-[var(--shadow-raised)] hover:bg-[var(--accent-primary-hover)] transition-colors"
          >
            <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">Open Chat</span>
          </button>
        </div>
      </div>
    </div>
  );
};
