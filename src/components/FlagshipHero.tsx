import React, { useCallback, useRef, useEffect } from 'react';
import { Search, Play, Moon, Sun, User, Trophy, Shield } from 'lucide-react';
import { Book } from '../types';
import { useTheme } from '../themes/ThemeContext';

interface FlagshipHeroProps {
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

export const FlagshipHero: React.FC<FlagshipHeroProps> = ({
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

  const mountainIdx = React.useMemo(() => 0, []);
  const heroMountain = HERO_MOUNTAIN_IMAGES[mountainIdx];

  const booksSectionRef = useRef<HTMLDivElement>(null);

  // Text decode (one hero headline, once per session) — 400ms character resolve
  const [revealIndex, setRevealIndex] = React.useState(0);
  const decodeDoneRef = useRef(false);
  const HERO_TEXT = 'The Archives';
  useEffect(() => {
    if (decodeDoneRef.current) return;
    const key = 'obsidian-hero-decoded';
    if (sessionStorage.getItem(key)) {
      setRevealIndex(HERO_TEXT.length);
      decodeDoneRef.current = true;
      return;
    }
    let i = 0;
    const timer = setInterval(() => {
      setRevealIndex((prev) => {
        if (prev >= HERO_TEXT.length) {
          clearInterval(timer);
          sessionStorage.setItem(key, '1');
          decodeDoneRef.current = true;
          return prev;
        }
        return prev + 1;
      });
    }, 60);
    return () => clearInterval(timer);
  }, []);

  const heroHeadline = HERO_TEXT.slice(0, revealIndex);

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
    <section className="relative min-h-[72vh] flex flex-col justify-between overflow-hidden surface-grain" style={{ backgroundColor: mode === 'dark' ? 'var(--hero-canvas)' : 'var(--hero-canvas)', color: mode === 'dark' ? 'var(--hero-text)' : 'var(--hero-text)' }}>
      {/* Atmospheric monochrome mountain backdrop */}
      <div className="absolute inset-0 z-0 pointer-events-none" style={{
        backgroundImage: mode === 'dark'
          ? `linear-gradient(to bottom, rgba(18, 21, 30, 0.55) 0%, rgba(18, 21, 30, 0.88) 70%, #12151E 100%), url("${heroMountain}")`
          : `linear-gradient(to bottom, rgba(244, 242, 237, 0.55) 0%, rgba(244, 242, 237, 0.88) 70%, #F4F2ED 100%), url("${heroMountain}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center 20%',
        backgroundRepeat: 'no-repeat',
      }} aria-hidden="true">
        <img
          src={heroMountain}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-15 grayscale"
          loading="lazy"
          decoding="async"
          onError={(e) => {
            const img = e.target as HTMLImageElement;
            img.style.opacity = '0';
          }}
          aria-hidden="true"
        />
        {/* Fallback CSS mountain-mist gradient when image fails to load */}
        <div className={`absolute inset-0 ${mode === 'dark' ? 'bg-[#12151E]' : 'bg-[#F4F2ED]'}`} />
      </div>

      {/* Vertical gradient scrim for text contrast */}
      <div className="absolute inset-0 z-1 pointer-events-none" style={{
        background: mode === 'dark'
          ? 'linear-gradient(to bottom, rgba(18, 21, 30, 0.55) 0%, rgba(18, 21, 30, 0.9) 70%, #12151E 100%)'
          : 'linear-gradient(to bottom, rgba(244, 242, 237, 0.55) 0%, rgba(244, 242, 237, 0.9) 70%, #F4F2ED 100%)',
      }} aria-hidden="true" />

      <div className="relative z-20">
        {/* Top Navigation Bar */}
        <nav className="relative z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-header)]/90 backdrop-blur-md sticky top-0" style={{
          borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : 'var(--border-hairline)',
          backgroundColor: mode === 'dark' ? 'rgba(18, 21, 30, 0.8)' : 'rgba(242, 236, 223, 0.9)',
          color: mode === 'dark' ? 'var(--text-primary)' : 'var(--text-primary)',
        }}>
          <div className="max-w-[1440px] mx-auto px-6 py-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              {/* Brand */}
              <div className="flex items-center gap-2 min-w-0 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} role="button" tabIndex={-1} aria-label="THE OBSIDIAN ATHENAEUM home">
                <div className="w-8 h-8 rounded-full bg-[var(--accent-primary)] flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-[var(--on-accent)]">Ω</span>
                </div>
                <div className="hidden sm:block min-w-0">
                  <h1 className="font-display text-xl font-bold tracking-tight leading-none truncate max-w-full text-[var(--text-primary)]">
                    {theme.brandTitle}
                  </h1>
                  <p className="text-[var(--text-meta-size)] text-[var(--text-secondary)] leading-none truncate max-w-full">
                    {theme.brandSubtitle}
                  </p>
                </div>
              </div>

              {/* Centered minimal working nav links */}
              <div className="hidden md:flex items-center gap-6 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors"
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
                  className="text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors"
                >
                  Catalog
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    if (booksSectionRef.current) booksSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors"
                >
                  Collections
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenFriends) onOpenFriends();
                  }}
                  className="text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors"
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
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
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
                    className="p-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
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
                  className="p-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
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
                    className="p-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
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
                    className="px-4 py-2 rounded-full bg-[var(--accent-primary)] text-xs font-bold text-[var(--on-accent)] hover:bg-[var(--accent-hover)] transition-colors shrink-0 whitespace-nowrap"
                  >
                    Enter Vault
                  </button>
                )}
                {user && onOpenProfile && (
                  <button
                    type="button"
                    onClick={onOpenProfile}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
                    aria-label="View profile"
                  >
                    <div className="w-6 h-6 rounded-full bg-[var(--accent-primary)] flex items-center justify-center shrink-0">
                      <span className="text-[10px] font-bold text-[var(--on-accent)]">{user.username.charAt(0).toUpperCase()}</span>
                    </div>
                    <span className="hidden sm:inline whitespace-nowrap text-[var(--text-primary)]">{user.username}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </nav>

        {/* Centered Hero Focal Point */}
        <div className="relative z-30 flex-1 flex flex-col items-center justify-center px-6 text-center min-h-[48vh] max-w-3xl mx-auto pt-20">
          <h2 className="text-4xl sm:text-6xl font-bold tracking-[-0.03em] text-[var(--text-primary)] max-w-3xl mx-auto leading-[1.05] mb-6 font-display">
            {heroHeadline || 'The Archives'}
          </h2>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-xl mx-auto mt-4 leading-relaxed">
            A curated sanctuary for timeless books and nocturnal reading.
          </p>

          {/* Integrated Hero Search Pill + Dual CTA Row */}
          <form onSubmit={onSearchSubmit} className="mt-10 w-full max-w-lg mx-auto flex flex-col sm:flex-row gap-3 items-center">
            <div className="relative flex-1 min-w-0">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)] shrink-0"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onSubmit={(e) => e.preventDefault()}
                placeholder="Search the catalog…"
                aria-label="Search catalog"
                className="w-full px-5 py-3.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors min-w-0 shadow-[var(--shadow-raised)]"
              />
            </div>
            <button
              type="button"
              onClick={handleExploreCatalog}
              className="flex-1 sm:flex-none px-6 py-3.5 rounded-full bg-[var(--accent-primary)] text-xs font-bold text-[var(--on-accent)] uppercase tracking-wider hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shadow-[var(--shadow-raised)]"
            >
              Explore Catalog
            </button>
            <button
              type="button"
              onClick={handleContinueReading}
              className="flex-1 sm:flex-none px-6 py-3.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-medium hover:bg-[var(--bg-elevated)] hover:text-[var(--accent-primary)] transition-colors whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
              Continue Reading
            </button>
          </form>
        </div>

        {/* Anchor section so Catalog/Collections links can scroll here */}
        <div ref={booksSectionRef} id="books-discovery" className="pb-24" />
      </div>
    </section>
  );
};
