import React from 'react';
import { useTheme } from '../themes/ThemeContext';
import { Search, Moon, Sun, User, Shield, Sparkles } from 'lucide-react';

interface DarkEditorialHeroProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  mode: 'light' | 'dark';
  toggleMode: () => void;
  user: { username: string; avatar: string } | null;
  onOpenProfile?: () => void;
  onOpenFriends?: () => void;
  onOpenOverseer?: () => void;
  onOpenAuth?: () => void;
}

export const DarkEditorialHero: React.FC<DarkEditorialHeroProps> = ({
  searchQuery,
  setSearchQuery,
  mode,
  toggleMode,
  user,
  onOpenProfile,
  onOpenFriends,
  onOpenOverseer,
  onOpenAuth,
}) => {
  const { theme } = useTheme();

  return (
    <section className="relative min-h-[72vh] flex flex-col justify-between overflow-hidden bg-[#070609] text-[#F8F9F4]">
      {/* Ambient radial spotlight behind headline */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 50% 40%, rgba(104, 82, 235, 0.14), transparent 65%)',
        }}
        aria-hidden="true"
      />

      {/* Top Navigation Bar */}
      <nav className="relative z-10 border-b border-white/10 bg-[#070609]/80 backdrop-blur-sm sticky top-0">
        <div className="max-w-[1440px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {/* Brand */}
            <div className="flex items-center gap-2 min-w-0 cursor-pointer">
              <div className="w-8 h-8 rounded-full bg-[#6852EB] flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-white">Ω</span>
              </div>
              <div className="hidden sm:block min-w-0">
                <h1 className="font-display text-xl font-bold tracking-tight leading-none truncate max-w-full">
                  THE OBSIDIAN ATHENAEUM
                </h1>
                <p className="text-[var(--text-meta-size)] text-[#9E9CAC] leading-none truncate max-w-full">
                  Curated sanctuary for timeless books & nocturnal reading
                </p>
              </div>
            </div>

            {/* Centered minimal links */}
            <div className="hidden md:flex items-center gap-6 text-xs font-medium uppercase tracking-wider text-[#9E9CAC]">
              <a href="#" className="text-[#F8F9F4] hover:text-[#6852EB] transition-colors">Home</a>
              <a href="#" className="text-[#F8F9F4] hover:text-[#6852EB] transition-colors">Library</a>
              <a href="#" className="text-[#F8F9F4] hover:text-[#6852EB] transition-colors">Collections</a>
              <a href="#" className="text-[#F8F9F4] hover:text-[#6852EB] transition-colors">Community</a>
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-3 shrink-0">
              {/* Theme toggle pill */}
              <button
                type="button"
                onClick={toggleMode}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#111015] border border-white/10 text-xs font-medium text-[#F8F9F4] hover:bg-[#1A1821] transition-colors shrink-0"
                aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
              >
                {mode === 'light' ? (
                  <Moon className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Sun className="w-4 h-4" aria-hidden="true" />
                )}
                <span className="whitespace-nowrap">{mode === 'light' ? 'Dark' : 'Light'}</span>
              </button>

              {/* Quick modal triggers */}
              {onOpenFriends && (
                <button
                  type="button"
                  onClick={onOpenFriends}
                  className="p-2 rounded-full bg-[#111015] border border-white/10 text-[#9E9CAC] hover:text-[#F8F9F4] hover:bg-[#1A1821] transition-colors shrink-0"
                  aria-label="Friends"
                  title="Friends"
                >
                  <User className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              {onOpenOverseer && (
                <button
                  type="button"
                  onClick={onOpenOverseer}
                  className="p-2 rounded-full bg-[#111015] border border-white/10 text-[#9E9CAC] hover:text-[#F8F9F4] hover:bg-[#1A1821] transition-colors shrink-0"
                  aria-label="Overseer / AI Tutor"
                  title="Overseer / AI Tutor"
                >
                  <Shield className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              {onOpenAuth && !user && (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-4 py-2 rounded-full bg-[#6852EB] text-xs font-bold text-white hover:bg-[#5B46D4] transition-colors shrink-0 whitespace-nowrap"
                >
                  Enter Vault
                </button>
              )}
              {user && onOpenProfile && (
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#111015] border border-white/10 text-xs font-medium text-[#F8F9F4] hover:bg-[#1A1821] transition-colors shrink-0"
                  aria-label="View profile"
                >
                  <div className="w-6 h-6 rounded-full bg-[#6852EB] flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-white">{user.username.charAt(0).toUpperCase()}</span>
                  </div>
                  <span className="hidden sm:inline whitespace-nowrap">{user.username}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Centered Hero Focal Point */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center min-h-[48vh] max-w-3xl mx-auto">
        <h2 className="text-4xl sm:text-6xl font-bold tracking-[-0.03em] text-[#F8F9F4] max-w-3xl mx-auto leading-[1.05] mb-6">
          A curated sanctuary for timeless books and nocturnal reading.
        </h2>
        <p className="text-base sm:text-lg text-[#9E9CAC] max-w-xl mx-auto mt-4 leading-relaxed">
          Discover, read, and collect the finest literary works across every genre. A library built for the
          analytical mind and the nocturnal reader.
        </p>

        {/* Integrated Hero Search Bar + Dual CTA Row */}
        <div className="mt-10 w-full max-w-lg mx-auto flex flex-col sm:flex-row gap-3 items-center">
          <div className="relative flex-1 min-w-0">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9E9CAC] shrink-0"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search the catalog…"
              aria-label="Search catalog"
              className="w-full px-5 py-3.5 rounded-full bg-[#111015] border border-white/10 text-[#F8F9F4] placeholder-[#9E9CAC] focus:outline-none focus:border-[#6852EB] transition-colors min-w-0"
            />
          </div>
          <button
            type="button"
            className="flex-1 sm:flex-none px-6 py-3.5 rounded-full bg-[#6852EB] text-xs font-bold text-white uppercase tracking-wider hover:bg-[#5B46D4] transition-colors whitespace-nowrap"
          >
            Explore Catalog
          </button>
          <button
            type="button"
            className="flex-1 sm:flex-none px-6 py-3.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-[#F8F9F4] hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            Continue Reading
          </button>
        </div>
      </div>
    </section>
  );
};
