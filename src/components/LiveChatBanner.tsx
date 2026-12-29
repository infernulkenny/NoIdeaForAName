import React, { useState, useEffect } from 'react';
import { MessageSquare, Users, Link, Copy, Check, Wifi } from 'lucide-react';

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

  // Pulsing dot animation
  useEffect(() => {
    const interval = setInterval(() => setPulse((p) => !p), 1200);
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
        className="relative flex items-center gap-3 px-5 py-3 rounded-2xl border overflow-hidden transition-all duration-300 group-hover:scale-[1.01] group-hover:shadow-2xl"
        style={{
          background: 'linear-gradient(90deg, rgba(6,95,70,0.3) 0%, rgba(5,150,105,0.15) 50%, rgba(6,95,70,0.3) 100%)',
          borderColor: 'rgba(16,185,129,0.4)',
          boxShadow: '0 0 20px rgba(16,185,129,0.1)',
        }}
      >
        {/* Animated shimmer */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(16,185,129,0.08) 50%, transparent 100%)',
          }}
        />

        {/* Live dot */}
        <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 shrink-0">
          <span
            className="w-3 h-3 rounded-full bg-emerald-400"
            style={{
              boxShadow: pulse
                ? '0 0 0 4px rgba(52,211,153,0.3)'
                : '0 0 0 2px rgba(52,211,153,0.15)',
              transition: 'box-shadow 0.6s ease',
            }}
          />
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-ui text-[var(--text-meta-size)] font-semibold text-[var(--text-primary)] whitespace-nowrap">
              Real-Time Friend Chat — Open Now!
            </span>
            <span className="hidden sm:flex items-center gap-1 text-xs font-mono text-emerald-400/70 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
              <Wifi className="w-3 h-3" />
              Live
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-0.5 hidden sm:block">
            Create a room → Copy the link → Share with friends → Chat instantly in real-time!
          </p>
        </div>

        {/* Right side buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleCopyLink}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-emerald-600/50 text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 transition-colors"
            title="Copy page link to share with friends"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Link
              </>
            )}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onOpenFriends(); }}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black transition-all shadow-lg hover:shadow-emerald-500/30"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Open Chat</span>
          </button>
        </div>
      </div>
    </div>
  );
};
