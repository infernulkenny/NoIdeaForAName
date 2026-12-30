import React, { useCallback, useRef } from 'react';
import { useTheme } from '../themes/ThemeContext';
import { Search, Moon, Sun, User, Shield, Sparkles, BookOpen, Play, Trophy } from 'lucide-react';
import { Book } from '../types';
import { GlitchText, RevealOnScroll, Card3DTilt, MagneticButton } from './CrazyTransitions';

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
  onScrollToCatalog?: () => void;
  onContinueReading?: (book: Book | null) => void;
  featuredBook?: Book | null;
}

// Unsplash monochrome/grayscale mountain photography (subtle atmospheric backdrops)
const HERO_MOUNTAIN_IMAGES = [
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=2000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=2000&auto=format&fit=crop',
];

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
  onScrollToCatalog,
  onContinueReading,
  featuredBook = null,
}) => {
  const { theme } = useTheme();

  // Pick a stable mountain backdrop by index (no random re-renders)
  const mountainIdx = React.useMemo(() => 0, []);
  const heroMountain = HERO_MOUNTAIN_IMAGES[mountainIdx];

  const mountainStyle = React.useMemo(() => ({
    backgroundImage: mode === 'dark'
      ? `linear-gradient(to bottom, rgba(7,6,9,0.55) 0%, rgba(7,6,9,0.88) 70%, #070609 100%), url("${heroMountain}")`
      : `linear-gradient(to bottom, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.88) 70%, #F4F2ED 100%), url("${heroMountain}")`,
    backgroundSize: 'cover',
    backgroundPosition: 'center 20%',
    backgroundRepeat: 'no-repeat',
  }) as React.CSSProperties, [heroMountain, mode]);

  const booksSectionRef = useRef<HTMLDivElement>(null);

  const handleExploreCatalog = useCallback(() => {
    setSearchQuery('');
    if (onScrollToCatalog) {
      onScrollToCatalog();
    } else if (booksSectionRef.current) {
      booksSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [onScrollToCatalog, setSearchQuery]);

  const handleContinueReading = useCallback(() => {
    if (onContinueReading) {
      onContinueReading(featuredBook || null);
    }
  }, [onContinueReading, featuredBook]);

  const onSearchSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
  }, []);

  return (
    <section className="relative min-h-[72vh] flex flex-col justify-between overflow-hidden text-[#F8F9F4] bg-transparent">
      {/* Vertical soft scrim so text stays readable over the moving mountain range */}
      <div className="absolute inset-0 z-0 pointer-events-none" style={{
        background: mode === 'dark'
          ? 'linear-gradient(to bottom, rgba(7,6,9,0.35) 0%, rgba(7,6,9,0.75) 70%, rgba(7,6,9,0.92) 100%)'
          : 'linear-gradient(to bottom, rgba(244,242,237,0.35) 0%, rgba(244,242,237,0.75) 70%, rgba(244,242,237,0.92) 100%)',
      }} aria-hidden="true" />

      <div className="relative z-20">
        {/* Top Navigation Bar */}
        <nav className="relative z-30 border-b border-white/10 bg-[#070609]/80 backdrop-blur-sm sticky top-0" style={{ borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DDD9CE', backgroundColor: mode === 'dark' ? 'rgba(7,6,9,0.8)' : 'rgba(244,242,237,0.8)', color: mode === 'dark' ? '#F8F9F4' : '#141318' }}>
          <div className="max-w-[1440px] mx-auto px-6 py-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              {/* Brand */}
              <div className="flex items-center gap-2 min-w-0 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} role="button" tabIndex={-1} aria-label="THE OBSIDIAN ATHENAEUM home">
                <div className="w-8 h-8 rounded-full bg-[#6852EB] flex items-center justify-center shrink-0 float pulse-glow">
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

              {/* Centered minimal working nav links */}
              <div className="hidden md:flex items-center gap-6 text-xs font-medium uppercase tracking-wider text-[#9E9CAC]">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-[#F8F9F4] hover:text-[#6852EB] transition-colors"
                  aria-current="page"
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    if (booksSectionRef.current) booksSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="text-[#F8F9F4] hover:text-[#6852EB] transition-colors"
                >
                  Catalog
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    if (booksSectionRef.current) booksSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="text-[#F8F9F4] hover:text-[#6852EB] transition-colors"
                >
                  Collections
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenFriends) onOpenFriends();
                  }}
                  className="text-[#F8F9F4] hover:text-[#6852EB] transition-colors"
                >
                  Community
                </button>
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

                {/* Quick trigger: Friends Hub */}
                {onOpenFriends && (
                  <button
                    type="button"
                    onClick={onOpenFriends}
                    className="p-2 rounded-full bg-[#111015] border border-white/10 text-[#9E9CAC] hover:text-[#F8F9F4] hover:bg-[#1A1821] transition-colors shrink-0"
                    aria-label="Friends Hub"
                    title="Friends Hub"
                  >
                    <User className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}

                {/* Quick trigger: Achievements */}
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenOverseer) onOpenOverseer();
                  }}
                  className="p-2 rounded-full bg-[#111015] border border-white/10 text-[#9E9CAC] hover:text-[#F8F9F4] hover:bg-[#1A1821] transition-colors shrink-0"
                  aria-label="Achievements"
                  title="Achievements"
                >
                  <Trophy className="w-4 h-4" aria-hidden="true" />
                </button>

                {/* Quick trigger: AI Tutor / Overseer */}
                {onOpenOverseer && (
                  <button
                    type="button"
                    onClick={onOpenOverseer}
                    className="p-2 rounded-full bg-[#111015] border border-white/10 text-[#9E9CAC] hover:text-[#F8F9F4] hover:bg-[#1A1821] transition-colors shrink-0"
                    aria-label="AI Tutor / Overseer"
                    title="AI Tutor / Overseer"
                  >
                    <Shield className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}

                {/* User Profile / Enter Vault */}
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
        <RevealOnScroll delay={0} y={60}>
          <div className="relative z-30 flex-1 flex flex-col items-center justify-center px-6 text-center min-h-[48vh] max-w-3xl mx-auto pt-20">
            <h2 className="text-4xl sm:text-6xl font-bold tracking-[-0.03em] text-[#F8F9F4] max-w-3xl mx-auto leading-[1.05] mb-6 drop-shadow-lg">
              <GlitchText delay={200}>A curated sanctuary for timeless books</GlitchText>
              <span className="text-[#F8F9F4]"> and nocturnal reading.</span>
            </h2>
            <p className="text-base sm:text-lg text-[#9E9CAC] max-w-xl mx-auto mt-4 leading-relaxed">
              Discover, read, and collect the finest literary works across every genre. A library built for the analytical mind and the nocturnal reader.
            </p>

            {/* Integrated Hero Search Pill + Dual CTA Row */}
            <form onSubmit={onSearchSubmit} className="mt-10 w-full max-w-lg mx-auto flex flex-col sm:flex-row gap-3 items-center">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9E9CAC] shrink-0"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onSubmit={(e) => e.preventDefault()}
                  placeholder="Search the catalog…"
                  aria-label="Search catalog"
                  className="w-full px-5 py-3.5 rounded-full bg-[#111015]/90 backdrop-blur-md border border-white/15 text-[#F8F9F4] placeholder-[#9E9CAC] focus:outline-none focus:border-[#6852EB] transition-colors min-w-0 glitch-border"
                />
              </div>
              <MagneticButton strength={0.4} className="flex-1 sm:flex-none px-6 py-3.5 rounded-full bg-[#6852EB] text-xs font-bold text-white uppercase tracking-wider hover:bg-[#5B46D4] transition-colors whitespace-nowrap magnetic pulse-glow shadow-[var(--shadow-raised)]">
                <button
                  type="button"
                  onClick={handleExploreCatalog}
                  className="flex items-center gap-2"
                >
                  Explore Catalog <Sparkles className="w-4 h-4" aria-hidden="true" />
                </button>
              </MagneticButton>
              <MagneticButton strength={0.3} className="flex-1 sm:flex-none px-6 py-3.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-[#F8F9F4] hover:bg-white/10 transition-colors whitespace-nowrap magnetic">
                <button
                  type="button"
                  onClick={handleContinueReading}
                  className="flex items-center gap-2"
                >
                  <Play className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                  Continue Reading
                </button>
              </MagneticButton>
            </form>
          </div>
        </RevealOnScroll>

        {/* Anchor section so Catalog/Collections links can scroll here */}
        <div ref={booksSectionRef} id="books-discovery" className="pb-24" />
      </div>
    </section>
  );
};
